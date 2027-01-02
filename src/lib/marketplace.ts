
import { supabase } from "./supabase";
import type {
  FixService,
  FixBooking,
  CreateBookingInput,
} from "../types/marketplace";

function client() {
  if (!supabase) {
    throw new Error("AFRINET is not connected to Supabase.");
  }
  return supabase;
}

type PublicProfessional = {
  id: string;
  display_name: string | null;
  username: string | null;
  avatar_url: string | null;
};

async function attachProfessionalProfiles(
  services: FixService[]
): Promise<FixService[]> {
  if (services.length === 0) return [];

  const providerIds = [
    ...new Set(services.map((service) => service.provider_id)),
  ];

  const { data, error } = await client()
    .from("public_profile_cards")
    .select("id,display_name,username,avatar_url")
    .in("id", providerIds);

  if (error) throw error;

  const profiles = new Map<string, PublicProfessional>(
    ((data ?? []) as PublicProfessional[]).map((profile) => [
      profile.id,
      profile,
    ])
  );

  return services.map((service) => {
    const profile = profiles.get(service.provider_id);

    return {
      ...service,
      provider_name:
        profile?.display_name || "AFRINET professional",
      provider_avatar: profile?.avatar_url ?? null,
      provider_username: profile?.username ?? null,
    };
  });
}

export async function getFixServices(
  search = "",
  category = "",
  state = "",
  lga = ""
): Promise<FixService[]> {
  let query = client()
    .from("fix_services")
    .select("*")
    .eq("is_active", true)
    .eq("verification_status", "approved")
    .order("created_at", { ascending: false });

  const term = search.trim().replace(/[,%()]/g, "");
  const selectedCategory = category.trim();

  if (term) {
    query = query.or(
      `title.ilike.%${term}%,category.ilike.%${term}%,location.ilike.%${term}%`
    );
  }

  if (
    selectedCategory &&
    selectedCategory.toLowerCase() !== "all services" &&
    selectedCategory.toLowerCase() !== "all"
  ) {
    query = query.ilike("category", selectedCategory);
  }

  if (state) {
    query = query.eq("location_state", state);
  }

  if (lga) {
    query = query.eq("location_lga", lga);
  }

  const { data, error } = await query.limit(60);

  if (error) throw error;

  return attachProfessionalProfiles(
    (data ?? []) as FixService[]
  );
}

export async function getFixService(
  id: string
): Promise<FixService | null> {
  const { data, error } = await client()
    .from("fix_services")
    .select("*")
    .eq("id", id)
    .eq("is_active", true)
    .eq("verification_status", "approved")
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  const results = await attachProfessionalProfiles([
    data as FixService,
  ]);

  return results[0] ?? null;
}

export async function createFixBooking(
  input: CreateBookingInput
): Promise<FixBooking> {
  const { data: authData, error: authError } =
    await client().auth.getUser();

  if (authError || !authData.user) {
    throw new Error("Please sign in before making a booking.");
  }

  const { data, error } = await client()
    .from("fix_bookings")
    .insert({
      ...input,
      customer_id: authData.user.id,
      status: "pending",
    })
    .select()
    .single();

  if (error) throw error;

  return data as FixBooking;
}

export async function getMyBookings(): Promise<FixBooking[]> {
  const { data: authData, error: authError } =
    await client().auth.getUser();

  if (authError || !authData.user) {
    throw new Error("Please sign in to view your bookings.");
  }

  const { data, error } = await client()
    .from("fix_bookings")
    .select("*, service:fix_services(*)")
    .eq("customer_id", authData.user.id)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data ?? []) as FixBooking[];
}

export async function getMyProfessionalServices(): Promise<FixService[]> {
  const { data: authData, error: authError } =
    await client().auth.getUser();

  if (authError || !authData.user) {
    throw new Error("Please sign in to manage your services.");
  }

  const { data, error } = await client()
    .from("fix_services")
    .select("*")
    .eq("provider_id", authData.user.id)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data ?? []) as FixService[];
}

export async function createFixService(
  service: Omit<
    FixService,
    | "id"
    | "provider_id"
    | "created_at"
    | "is_active"
    | "provider_name"
    | "provider_avatar"
    | "provider_username"
  >
): Promise<FixService> {
  const { data: authData, error: authError } =
    await client().auth.getUser();

  if (authError || !authData.user) {
    throw new Error("Please sign in to publish a service.");
  }

  const { data, error } = await client()
    .from("fix_services")
    .insert({
      ...service,
      provider_id: authData.user.id,
      is_active: false,
      verification_status: "pending",
    })
    .select()
    .single();

  if (error) throw error;

  return data as FixService;
}

export async function updateFixService(
  id: string,
  updates: Partial<FixService>
): Promise<FixService> {
  const db = client();

  const allowed = {
    title: updates.title,
    description: updates.description,
    category: updates.category,
    location: updates.location,
    price: updates.price,
    price_type: updates.price_type,
    image_url: updates.image_url,
    work_sample_urls: updates.work_sample_urls,
    gps_latitude: updates.gps_latitude,
    gps_longitude: updates.gps_longitude,
    service_radius_km: updates.service_radius_km,
    availability_status: updates.availability_status,
    location_state: updates.location_state,
    location_lga: updates.location_lga,
    location_area: updates.location_area,
    street_address: updates.street_address,
    location_sharing_enabled: updates.location_sharing_enabled,
    is_active: updates.is_active,
  };

  const clean = Object.fromEntries(
    Object.entries(allowed).filter(
      ([, value]) => value !== undefined
    )
  );

  if (Object.keys(clean).length === 0) {
    throw new Error("No valid service changes were provided.");
  }

  const { data, error } = await db
    .from("fix_services")
    .update(clean)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  if (!data) throw new Error("Service could not be updated.");

  return data as FixService;
}

export async function updateBookingStatus(
  id: string,
  status: FixBooking["status"]
): Promise<FixBooking> {
  const { data, error } = await client()
    .from("fix_bookings")
    .update({ status })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;

  return data as FixBooking;
}

export async function getProviderBookings(): Promise<FixBooking[]> {
  const { data: authData, error: authError } =
    await client().auth.getUser();

  if (authError || !authData.user) {
    throw new Error("Please sign in to view your job requests.");
  }

  const { data, error } = await client()
    .from("fix_bookings")
    .select("*, service:fix_services(*)")
    .eq("provider_id", authData.user.id)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data ?? []) as FixBooking[];
}
