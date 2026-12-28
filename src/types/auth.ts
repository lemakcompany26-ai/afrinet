
import type { User, Session } from "@supabase/supabase-js";
import type { PreRegistrationAnswers } from "./onboarding";

export type AccountType =
  | "customer"
  | "professional"
  | "business"
  | "both";

export interface AfrinetProfile {
  id: string;
  full_name: string | null;
  username: string | null;
  avatar_url: string | null;
  bio: string | null;
  phone: string | null;
  location: string | null;
  account_type: AccountType;
  profile_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface AuthContextValue {
  user: User | null;
  session: Session | null;
  profile: AfrinetProfile | null;
  loading: boolean;

  signIn: (
    email: string,
    password: string
  ) => Promise<void>;

  signUp: (
    email: string,
    password: string,
    fullName: string,
    username: string,
    preRegistration: PreRegistrationAnswers
  ) => Promise<{ needsEmailConfirmation: boolean }>;

  signOut: () => Promise<void>;

  refreshProfile: () => Promise<void>;

  updateProfile: (
    updates: Partial<
      Pick<
        AfrinetProfile,
        | "full_name"
        | "username"
        | "avatar_url"
        | "bio"
        | "phone"
        | "location"
        | "account_type"
        | "profile_completed"
      >
    >
  ) => Promise<void>;
}
