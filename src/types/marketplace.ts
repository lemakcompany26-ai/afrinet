
export type FixAvailability =
  | "available"
  | "busy"
  | "offline";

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
  price_type: "fixed" | "hourly" | "quote";
  image_url: string | null;
  work_sample_urls?: string[];

  gps_latitude?: number | null;
  gps_longitude?: number | null;
  service_radius_km?: number | null;
  distance_km?: number | null;

  availability_status?: FixAvailability;
  verification_status?: string;
  is_active: boolean;
  created_at: string;

  provider_name?: string;
  provider_avatar?: string | null;
  provider_username?: string | null;
}

export interface FixBooking {
  id: string;
  customer_id: string;
  provider_id: string;
  service_id: string;
  scheduled_date: string;
  scheduled_time: string;
  location: string;
  description: string;
  agreed_price: number | null;
  status:
    | "pending"
    | "accepted"
    | "rejected"
    | "completed"
    | "cancelled";
  created_at: string;
  service?: FixService;
}

export interface CreateBookingInput {
  service_id: string;
  provider_id: string;
  scheduled_date: string;
  scheduled_time: string;
  location: string;
  description: string;
}
