import { supabase } from "./supabase";

import type {
  CreateBookingInput,
  FixBooking,
  FixBookingStatus,
  FixDispute,
  FixPaymentResult,
  FixProfessionalHours,
  FixQuote,
  FixReview,
  FixService,
  FixServiceCategory,
} from "../types/marketplace";

function client() {
  if (!supabase) {
    throw new Error("AFRINET is not connected to Supabase.");
  }

  return supabase;
}

async function currentUserId(): Promise<string> {
  const { data, error } = await client().auth.getUser();

  if (error) throw error;
  if (!data.user) throw new Error("Please sign in.");

  return data.user.id;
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
  if (!services.length) return [];

  const providerIds = [
    ...new Set(services.map((service) => service.provider_id)),
  ];

  const [profileResult, reviewResult] = await Promise.all([
    client()
      .from("public_profile_cards")
      .select("id,display_name,username,avatar_url")
      .in("id", providerIds),

    client()
      .from("fix_reviews")
      .select("reviewee_id,rating")
      .in("reviewee_id", providerIds),
  ]);

  if (profileResult.error) throw profileResult.error;
  if (reviewResult.error) throw reviewResult.error;

  const profiles = new Map<string, PublicProfessional>(
    ((profileResult.data ?? []) as PublicProfessional[]).map((profile) => [
      profile.id,
      profile,
    ])
  );

  const ratingTotals = new Map<
    string,
    { total: number; count: number }
  >();

  for (const review of reviewResult.data ?? []) {
    const current = ratingTotals.get(review.reviewee_id) ?? {
      total: 0,
      count: 0,
    };

    current.total += Number(review.rating);
    current.count += 1;

    ratingTotals.set(review.reviewee_id, current);
  }

  return services.map((service) => {
    const profile = profiles.get(service.provider_id);
    const rating = ratingTotals.get(service.provider_id);

    return {
      ...service,
      provider_name: profile?.display_name || "AFRINET professional",
      provider_avatar: profile?.avatar_url ?? null,
      provider_username: profile?.username ?? null,
      rating_average: rating?.count
        ? Number((rating.total / rating.count).toFixed(1))
        : 0,
      rating_count: rating?.count ?? 0,
    };
  });
}

/* -------------------------------------------------------------------------- */
/* Categories and public service discovery                                   */
/* -------------------------------------------------------------------------- */

export async function getFixCategories(): Promise<FixServiceCategory[]> {
  const { data, error } = await client()
    .from("fix_service_categories")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  if (error) throw error;

  return (data ?? []) as FixServiceCategory[];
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
      `title.ilike.%${term}%,description.ilike.%${term}%,category.ilike.%${term}%,location.ilike.%${term}%`
    );
  }

  if (
    selectedCategory &&
    selectedCategory.toLowerCase() !== "all services" &&
    selectedCategory.toLowerCase() !== "all"
  ) {
    query = query.ilike("category", selectedCategory);
  }

  if (state) query = query.eq("location_state", state);
  if (lga) query = query.eq("location_lga", lga);

  const { data, error } = await query.limit(100);

  if (error) throw error;

  return attachProfessionalProfiles((data ?? []) as FixService[]);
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

  const attached = await attachProfessionalProfiles([
    data as FixService,
  ]);

  return attached[0] ?? null;
}

/* -------------------------------------------------------------------------- */
/* Professional service management                                            */
/* -------------------------------------------------------------------------- */

export async function getMyProfessionalServices(): Promise<FixService[]> {
  const userId = await currentUserId();

  const { data, error } = await client()
    .from("fix_services")
    .select("*")
    .eq("provider_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data ?? []) as FixService[];
}

export type CreateFixServiceInput = {
  title: string;
  description: string;
  category: string;
  location: string;

  location_state?: string | null;
  location_lga?: string | null;
  location_area?: string | null;
  street_address?: string | null;
  location_sharing_enabled?: boolean;

  price: number | null;
  price_type: "fixed" | "hourly" | "quote";

  minimum_duration_hours?: number;
  maximum_duration_hours?: number;

  image_url?: string | null;
  work_sample_urls?: string[];

  gps_latitude?: number | null;
  gps_longitude?: number | null;
  service_radius_km?: number | null;
};

export async function createFixService(
  service: CreateFixServiceInput
): Promise<FixService> {
  const userId = await currentUserId();

  if (service.title.trim().length < 3) {
    throw new Error("Enter a service title with at least 3 characters.");
  }

  if (service.description.trim().length < 10) {
    throw new Error("Add more detail to your service description.");
  }

  if (!service.category.trim()) {
    throw new Error("Choose a service category.");
  }

  if (
    service.price_type !== "quote" &&
    (service.price == null ||
      !Number.isFinite(service.price) ||
      service.price <= 0)
  ) {
    throw new Error("Enter a valid service price.");
  }

  const minimum = Number(service.minimum_duration_hours ?? 1);
  const maximum = Number(service.maximum_duration_hours ?? 24);

  if (
    !Number.isFinite(minimum) ||
    !Number.isFinite(maximum) ||
    minimum < 0.5 ||
    maximum > 24 ||
    maximum < minimum
  ) {
    throw new Error("Choose a valid minimum and maximum work duration.");
  }

  const { data, error } = await client()
    .from("fix_services")
    .insert({
      ...service,
      title: service.title.trim(),
      description: service.description.trim(),
      category: service.category.trim(),
      location: service.location.trim(),
      minimum_duration_hours: minimum,
      maximum_duration_hours: maximum,
      provider_id: userId,
      is_active: false,
      verification_status: "pending",
    })
    .select()
    .single();

  if (error) throw error;
  if (!data) throw new Error("Could not submit your service listing.");

  return data as FixService;
}

export async function updateFixService(
  id: string,
  updates: Partial<FixService>
): Promise<FixService> {
  const allowed = {
    title: updates.title,
    description: updates.description,
    category: updates.category,
    location: updates.location,
    price: updates.price,
    price_type: updates.price_type,

    minimum_duration_hours: updates.minimum_duration_hours,
    maximum_duration_hours: updates.maximum_duration_hours,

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
    Object.entries(allowed).filter(([, value]) => value !== undefined)
  );

  if (!Object.keys(clean).length) {
    throw new Error("No valid service changes were provided.");
  }

  const { data, error } = await client()
    .from("fix_services")
    .update(clean)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  if (!data) throw new Error("Service could not be updated.");

  return data as FixService;
}

/* -------------------------------------------------------------------------- */
/* Professional weekly availability                                           */
/* -------------------------------------------------------------------------- */

export async function getProfessionalHours(
  providerId: string
): Promise<FixProfessionalHours[]> {
  const { data, error } = await client()
    .from("fix_professional_hours")
    .select("*")
    .eq("provider_id", providerId)
    .order("weekday", { ascending: true });

  if (error) throw error;

  return (data ?? []) as FixProfessionalHours[];
}

export async function getMyProfessionalHours(): Promise<
  FixProfessionalHours[]
> {
  const userId = await currentUserId();
  return getProfessionalHours(userId);
}

export async function saveMyProfessionalHours(
  hours: FixProfessionalHours[]
): Promise<FixProfessionalHours[]> {
  const userId = await currentUserId();

  if (hours.length > 7) {
    throw new Error("Availability can contain at most seven weekdays.");
  }

  const seenDays = new Set<number>();

  const rows = hours.map((item) => {
    if (
      !Number.isInteger(item.weekday) ||
      item.weekday < 0 ||
      item.weekday > 6
    ) {
      throw new Error("Invalid weekday selected.");
    }

    if (seenDays.has(item.weekday)) {
      throw new Error("A weekday can only be configured once.");
    }

    seenDays.add(item.weekday);

    if (
      !/^\d{2}:\d{2}(:\d{2})?$/.test(item.opens_at) ||
      !/^\d{2}:\d{2}(:\d{2})?$/.test(item.closes_at)
    ) {
      throw new Error("Enter valid opening and closing times.");
    }

    if (item.closes_at <= item.opens_at) {
      throw new Error("Closing time must be later than opening time.");
    }

    return {
      provider_id: userId,
      weekday: item.weekday,
      opens_at: item.opens_at,
      closes_at: item.closes_at,
      is_available: item.is_available,
      updated_at: new Date().toISOString(),
    };
  });

  const { data, error } = await client()
    .from("fix_professional_hours")
    .upsert(rows, { onConflict: "provider_id,weekday" })
    .select()
    .order("weekday", { ascending: true });

  if (error) throw error;

  return (data ?? []) as FixProfessionalHours[];
}

/* -------------------------------------------------------------------------- */
/* Customer booking creation and retrieval                                    */
/* -------------------------------------------------------------------------- */

export async function createFixBooking(
  input: CreateBookingInput
): Promise<FixBooking> {
  const userId = await currentUserId();

  if (input.provider_id === userId) {
    throw new Error("You cannot book your own service.");
  }

  if (!input.service_id || !input.provider_id) {
    throw new Error("Select a valid service and professional.");
  }

  if (
    !Number.isFinite(input.duration_hours) ||
    input.duration_hours < 0.5 ||
    input.duration_hours > 24
  ) {
    throw new Error("Choose a work duration between 30 minutes and 24 hours.");
  }

  if (!input.location.trim()) {
    throw new Error("Enter the service address.");
  }

  if (input.description.trim().length < 5) {
    throw new Error("Describe the work you need.");
  }

  const { data, error } = await client()
    .from("fix_bookings")
    .insert({
      service_id: input.service_id,
      provider_id: input.provider_id,
      customer_id: userId,
      scheduled_date: input.scheduled_date,
      scheduled_time: input.scheduled_time,
      duration_hours: input.duration_hours,
      location: input.location.trim(),
      description: input.description.trim(),
      status: "pending",
      payment_status: "unpaid",
    })
    .select("*, service:fix_services(*)")
    .single();

  if (error) throw error;
  if (!data) throw new Error("Booking request could not be created.");

  return data as FixBooking;
}

export async function getMyBookings(): Promise<FixBooking[]> {
  const userId = await currentUserId();

  const { data, error } = await client()
    .from("fix_bookings")
    .select("*, service:fix_services(*)")
    .eq("customer_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data ?? []) as FixBooking[];
}

export async function getProviderBookings(): Promise<FixBooking[]> {
  const userId = await currentUserId();

  const { data, error } = await client()
    .from("fix_bookings")
    .select("*, service:fix_services(*)")
    .eq("provider_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data ?? []) as FixBooking[];
}

export async function getFixBooking(
  bookingId: string
): Promise<FixBooking> {
  const { data, error } = await client()
    .from("fix_bookings")
    .select("*, service:fix_services(*)")
    .eq("id", bookingId)
    .single();

  if (error) throw error;
  if (!data) throw new Error("Booking not found.");

  return data as FixBooking;
}

/* -------------------------------------------------------------------------- */
/* Booking actions and AFRINET Wallet payment                                 */
/* -------------------------------------------------------------------------- */

export async function updateBookingStatus(
  id: string,
  status: FixBookingStatus
): Promise<FixBooking> {
  const { data, error } = await client()
    .from("fix_bookings")
    .update({ status })
    .eq("id", id)
    .select("*, service:fix_services(*)")
    .single();

  if (error) throw error;
  if (!data) throw new Error("Booking status could not be updated.");

  return data as FixBooking;
}

export async function payFixBooking(
  bookingId: string
): Promise<FixPaymentResult> {
  await currentUserId();

  const idempotencyKey =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random()
          .toString(36)
          .slice(2)}`;

  const { data, error } = await client().rpc(
    "afrinet_pay_fix_booking",
    {
      p_booking_id: bookingId,
      p_idempotency_key: idempotencyKey,
    }
  );

  if (error) throw error;
  if (!data) throw new Error("Wallet payment could not be completed.");

  return data as FixPaymentResult;
}

/* -------------------------------------------------------------------------- */
/* Quotes                                                                      */
/* -------------------------------------------------------------------------- */

export async function getFixQuotes(
  bookingId: string
): Promise<FixQuote[]> {
  const { data, error } = await client()
    .from("fix_quotes")
    .select("*")
    .eq("booking_id", bookingId)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data ?? []) as FixQuote[];
}

export async function createFixQuote(input: {
  booking_id: string;
  customer_id: string;
  amount: number;
  message: string;
  expires_at?: string | null;
}): Promise<FixQuote> {
  const providerId = await currentUserId();

  if (!Number.isFinite(input.amount) || input.amount <= 0) {
    throw new Error("Enter a valid quote amount.");
  }

  if (input.message.trim().length > 2000) {
    throw new Error("Quote message is too long.");
  }

  const { data, error } = await client()
    .from("fix_quotes")
    .insert({
      booking_id: input.booking_id,
      provider_id: providerId,
      customer_id: input.customer_id,
      amount: input.amount,
      message: input.message.trim(),
      expires_at: input.expires_at ?? null,
      status: "pending",
    })
    .select()
    .single();

  if (error) throw error;
  if (!data) throw new Error("Quote could not be submitted.");

  return data as FixQuote;
}

export async function respondToFixQuote(
  quoteId: string,
  response: "accepted" | "rejected"
): Promise<FixQuote> {
  await currentUserId();

  const { data, error } = await client()
    .from("fix_quotes")
    .update({ status: response })
    .eq("id", quoteId)
    .select()
    .single();

  if (error) throw error;
  if (!data) throw new Error("Quote response could not be saved.");

  return data as FixQuote;
}

/* -------------------------------------------------------------------------- */
/* Reviews and ratings                                                         */
/* -------------------------------------------------------------------------- */

export async function getFixReviews(
  professionalId: string
): Promise<FixReview[]> {
  const { data, error } = await client()
    .from("fix_reviews")
    .select("*")
    .eq("reviewee_id", professionalId)
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) throw error;

  const reviews = (data ?? []) as FixReview[];
  if (!reviews.length) return [];

  const reviewerIds = [
    ...new Set(reviews.map((review) => review.reviewer_id)),
  ];

  const { data: profiles, error: profileError } = await client()
    .from("public_profile_cards")
    .select("id,display_name,avatar_url")
    .in("id", reviewerIds);

  if (profileError) throw profileError;

  const profileMap = new Map(
    (profiles ?? []).map((profile) => [profile.id, profile])
  );

  return reviews.map((review) => {
    const profile = profileMap.get(review.reviewer_id);

    return {
      ...review,
      reviewer_name: profile?.display_name || "AFRINET customer",
      reviewer_avatar: profile?.avatar_url ?? null,
    };
  });
}

export async function createFixReview(input: {
  booking_id: string;
  rating: number;
  comment: string;
}): Promise<FixReview> {
  const reviewerId = await currentUserId();

  if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) {
    throw new Error("Choose a rating between one and five stars.");
  }

  const booking = await getFixBooking(input.booking_id);

  if (booking.status !== "completed") {
    throw new Error("Ratings are available after the booking is completed.");
  }

  let revieweeId = "";

  if (booking.customer_id === reviewerId) {
    revieweeId = booking.provider_id;
  } else if (booking.provider_id === reviewerId) {
    revieweeId = booking.customer_id;
  } else {
    throw new Error("You are not a participant in this booking.");
  }

  const { data, error } = await client()
    .from("fix_reviews")
    .insert({
      booking_id: input.booking_id,
      reviewer_id: reviewerId,
      reviewee_id: revieweeId,
      rating: input.rating,
      comment: input.comment.trim(),
    })
    .select()
    .single();

  if (error) throw error;
  if (!data) throw new Error("Your review could not be submitted.");

  return data as FixReview;
}

/* -------------------------------------------------------------------------- */
/* Disputes                                                                     */
/* -------------------------------------------------------------------------- */

export async function createFixDispute(input: {
  booking_id: string;
  against_user_id: string;
  reason: string;
  details: string;
}): Promise<FixDispute> {
  const userId = await currentUserId();

  if (input.reason.trim().length < 3) {
    throw new Error("Choose or enter a dispute reason.");
  }

  if (input.details.trim().length < 10) {
    throw new Error("Explain the issue in more detail.");
  }

  const { data, error } = await client()
    .from("fix_disputes")
    .insert({
      booking_id: input.booking_id,
      opened_by: userId,
      against_user_id: input.against_user_id,
      reason: input.reason.trim(),
      details: input.details.trim(),
      status: "open",
    })
    .select()
    .single();

  if (error) throw error;
  if (!data) throw new Error("Dispute could not be submitted.");

  return data as FixDispute;
}
