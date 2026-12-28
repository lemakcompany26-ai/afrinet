export type JoinReason =
  | "find_professional"
  | "buy_products"
  | "sell_products"
  | "offer_services"
  | "grow_business";

export type UserRole =
  | "customer"
  | "professional"
  | "business_owner"
  | "reseller"
  | "wholesaler"
  | "multiple_roles";

export interface PreRegistrationAnswers {
  join_reason: JoinReason;
  user_role: UserRole;
}

export interface OnboardingAnswers {
  full_name: string;
  state: string;
  city: string;
  main_goal: string;
  skills_services: string;
  buying_interests: string;
  products_to_sell: string;
  business_status: string;
  contact_preference: string;
  platform_expectations: string;
}

export interface OnboardingRecord {
  user_id: string;
  pre_registration: PreRegistrationAnswers;
  responses: OnboardingAnswers;
  completed: boolean;
  completed_at: string | null;
}
