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

export async function getFixServices(search = "") {
  let query = client()
    .from("fix_services")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (search.trim()) {
    const term = search.trim().replace(/[,%()]/g, "");
    query = query.or(
      `title.ilike.%${term}%,category.ilike.%${term}%,location.ilike.%${term}%`
    );
  }

  const { data, error } = await query.limit(60);
  if (error) throw error;
  return (data ?? []) as FixService[];
}

export async function getFixService(id: string) {
  const { data, error } = await client()
    .from("fix_services")
    .select("*")
    .eq("id", id)
    .eq("is_active", true)
    .maybeSingle();

  if (error) throw error;
  return data as FixService | null;
}

export async function createFixBooking(input: CreateBookingInput) {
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

export async function getMyBookings() {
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

export async function getMyProfessionalServices() {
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
    "id" | "provider_id" | "created_at" | "is_active"
  >
) {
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
      is_active: true,
    })
    .select()
    .single();

  if (error) throw error;
  return data as FixService;
}

export async function updateFixService(
  id: string,
  updates: Partial<FixService>
) {
  const allowed = {
    title: updates.title,
    description: updates.description,
    category: updates.category,
    location: updates.location,
    price: updates.price,
    price_type: updates.price_type,
    image_url: updates.image_url,
    is_active: updates.is_active,
  };

  const clean = Object.fromEntries(
    Object.entries(allowed).filter(([, value]) => value !== undefined)
  );

  const { data, error } = await client()
    .from("fix_services")
    .update(clean)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data as FixService;
}

export async function updateBookingStatus(
  id: string,
  status: FixBooking["status"]
) {
  const { data, error } = await client()
    .from("fix_bookings")
    .update({ status })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data as FixBooking;
}

export async function getProviderBookings() {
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
