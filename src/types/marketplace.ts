export type FixAvailability =
  | "available"
  | "busy"
  | "offline";

export type FixBookingStatus =
  | "pending"
  | "accepted"
  | "rejected"
  | "cancelled"
  | "in_progress"
  | "awaiting_confirmation"
  | "completed";

export type FixPaymentStatus =
  | "unpaid"
  | "pending"
  | "paid"
  | "failed"
  | "refunded";

export type FixPriceType =
  | "fixed"
  | "hourly"
  | "quote";

export interface FixService {
  id: string;
  provider_id: string;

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
  price_type: FixPriceType;

  minimum_duration_hours?: number;
  maximum_duration_hours?: number;

  image_url: string | null;
  work_sample_urls?: string[];

  gps_latitude?: number | null;
  gps_longitude?: number | null;
  service_radius_km?: number | null;
  distance_km?: number | null;

  availability_status?: FixAvailability;
  verification_status?: string;
  is_active: boolean;

  verified_at?: string | null;
  published_at?: string | null;

  created_at: string;
  updated_at?: string;

  provider_name?: string;
  provider_avatar?: string | null;
  provider_username?: string | null;

  rating_average?: number;
  rating_count?: number;
}

export interface FixServiceCategory {
  id: string;
  name: string;
  description: string;
  icon_key: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface FixProfessionalHours {
  id?: string;
  provider_id?: string;
  weekday: number;
  opens_at: string;
  closes_at: string;
  is_available: boolean;
  updated_at?: string;
}

export interface FixBooking {
  id: string;

  customer_id: string;
  provider_id: string;
  service_id: string;

  scheduled_date: string;
  scheduled_time: string;
  scheduled_at?: string | null;
  scheduled_end_at?: string | null;

  duration_hours: number;

  location: string;
  description: string;

  agreed_price: number | null;

  status: FixBookingStatus;
  payment_status: FixPaymentStatus;

  escrow_id?: string | null;
  platform_fee_kobo?: number;
  professional_net_kobo?: number;

  conversation_id?: string | null;

  work_started_at?: string | null;
  completion_submitted_at?: string | null;
  customer_confirmed_at?: string | null;
  completed_at?: string | null;

  created_at: string;
  updated_at?: string;

  service?: FixService;

  customer_name?: string;
  customer_avatar?: string | null;

  provider_name?: string;
  provider_avatar?: string | null;
}

export interface FixReview {
  id: string;
  booking_id: string;
  reviewer_id: string;
  reviewee_id: string;
  rating: number;
  comment: string;
  created_at: string;

  reviewer_name?: string;
  reviewer_avatar?: string | null;
}

export interface FixQuote {
  id: string;
  booking_id: string;
  provider_id: string;
  customer_id: string;
  amount: number;
  message: string;
  status:
    | "pending"
    | "accepted"
    | "rejected"
    | "withdrawn"
    | "expired";
  expires_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface FixDispute {
  id: string;
  booking_id: string;
  opened_by: string;
  against_user_id: string;
  reason: string;
  details: string;
  status: string;
  resolution: string;
  assigned_to: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateBookingInput {
  service_id: string;
  provider_id: string;

  scheduled_date: string;
  scheduled_time: string;
  duration_hours: number;

  location: string;
  description: string;
}

export interface FixPaymentResult {
  escrow_id: string;
  status: string;
  gross_kobo: number;
  platform_fee_kobo: number;
  net_kobo: number;
  reused?: boolean;
}
