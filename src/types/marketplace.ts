export interface FixService {
  id: string;
  provider_id: string;
  title: string;
  description: string;
  category: string;
  location: string;
  price: number | null;
  price_type: "fixed" | "hourly" | "quote";
  image_url: string | null;
  is_active: boolean;
  created_at: string;
  provider_name?: string;
  provider_avatar?: string | null;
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
  status: "pending" | "accepted" | "rejected" | "completed" | "cancelled";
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
