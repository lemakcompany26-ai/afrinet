
export type TradeCondition = "new" | "used" | "refurbished";

export type TradeOrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface TradeStore {
  id: string;
  owner_id: string;
  store_name: string;
  description: string;
  location: string;
  location_state?: string | null;
  location_lga?: string | null;
  location_area?: string | null;
  street_address?: string | null;
  location_sharing_enabled?: boolean;
  logo_url: string | null;
  phone?: string | null;
  gps_latitude?: number | null;
  gps_longitude?: number | null;
  verification_status?: string;
  is_active: boolean;
  created_at: string;
  seller_profile?: {
    display_name: string;
    username: string | null;
    avatar_url: string | null;
    bio?: string | null;
    location?: string | null;
    availability_status?: string | null;
  } | null;
  products?: TradeProduct[];
}

export interface TradeProduct {
  id: string;
  store_id: string;
  seller_id: string;
  title: string;
  description: string;
  category: string;
  price: number;
  minimum_price?: number | null;
  maximum_price?: number | null;
  stock_quantity: number;
  image_url: string | null;
  image_urls?: string[];
  condition: TradeCondition;
  delivery_duration_days?: number | null;
  is_active: boolean;
  created_at: string;
  location_state?: string | null;
  location_lga?: string | null;
  location_area?: string | null;
  street_address?: string | null;
  gps_latitude?: number | null;
  gps_longitude?: number | null;
  distance_km?: number | null;
  verification_status?: string;
  trade_stores?: {
    store_name: string;
    location: string;
    location_state?: string | null;
    location_lga?: string | null;
    location_area?: string | null;
    street_address?: string | null;
    location_sharing_enabled?: boolean;
    logo_url?: string | null;
    gps_latitude?: number | null;
    gps_longitude?: number | null;
  } | null;
  seller_profile?: {
    display_name: string;
    username: string | null;
    avatar_url: string | null;
    bio?: string | null;
  } | null;
}

export interface TradeOrderItem {
  id: string;
  order_id: string;
  product_id: string;
  seller_id: string;
  product_title: string;
  unit_price: number;
  quantity: number;
  line_total: number;
}

export interface TradeOrder {
  id: string;
  buyer_id: string;
  total_amount: number;
  status: TradeOrderStatus;
  payment_status?: string | null;
  seller_ids?: string[] | null;
  escrow_id?: string | null;
  delivery_deadline_at?: string | null;
  delivery_name: string;
  delivery_phone: string;
  delivery_address: string;
  buyer_note: string;
  created_at: string;
  trade_order_items?: TradeOrderItem[];
}

export interface DeliveryDetails {
  delivery_name: string;
  delivery_phone: string;
  delivery_address: string;
  buyer_note?: string;
}
