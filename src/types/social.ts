
export type AccountType =
  | "customer"
  | "professional"
  | "seller"
  | "business"
  | "both";

export interface UserProfile {
  id: string;
  display_name: string;
  username: string | null;
  avatar_url: string | null;
  bio: string;
  location: string;
  account_type: AccountType;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
  location_state?: string | null;
location_lga?: string | null;
location_area?: string | null;
street_address?: string | null;
gps_latitude?: number | null;
gps_longitude?: number | null;
}

export interface Conversation {
  id: string;
  participant_a: string;
  participant_b: string;
  context_type: string;
  context_id: string | null;
  created_at: string;
  updated_at: string;
}

export type MessageType =
  | "text"
  | "image"
  | "video"
  | "audio"
  | "voice";

export interface ChatMessage {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  created_at: string;
  read_at: string | null;

  message_type?: MessageType;
  media_url?: string | null;
  media_name?: string | null;
  media_mime_type?: string | null;
  media_size_bytes?: number | null;
  duration_seconds?: number | null;
}

export interface AppNotification {
  id: string;
  user_id: string;
  type: string;
  title: string;
  body: string;
  data: Record<string, unknown>;
  read_at: string | null;
  created_at: string;
}
