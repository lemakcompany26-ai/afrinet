import { requireSupabase } from "./supabase";
import type {
  OnboardingAnswers,
  PreRegistrationAnswers,
} from "../types/onboarding";

type StoredOnboarding = {
  completed?: boolean;
  completed_at?: string | null;
  pre_registration?: PreRegistrationAnswers;
  responses?: OnboardingAnswers;
};

export async function hasCompletedOnboarding(
  userId: string
): Promise<boolean> {
  const db = requireSupabase();

  const {
    data: { user },
    error,
  } = await db.auth.getUser();

  if (error) throw error;

  if (!user || user.id !== userId) {
    return false;
  }

  const metadata = user.user_metadata as Record<string, unknown>;

  const onboarding = metadata.afrinet_onboarding as
    | StoredOnboarding
    | undefined;

  return onboarding?.completed === true;
}

export async function saveOnboarding(
  userId: string,
  preRegistration: PreRegistrationAnswers,
  responses: OnboardingAnswers
): Promise<void> {
  const db = requireSupabase();

  const {
    data: { user },
    error: authError,
  } = await db.auth.getUser();

  if (authError) throw authError;

  if (!user || user.id !== userId) {
    throw new Error("Your session has expired. Please sign in again.");
  }

  const currentMetadata =
    (user.user_metadata ?? {}) as Record<string, unknown>;

  const onboarding: StoredOnboarding = {
    completed: true,
    completed_at: new Date().toISOString(),
    pre_registration: preRegistration,
    responses,
  };

  const { error } = await db.auth.updateUser({
    data: {
      ...currentMetadata,
      afrinet_onboarding: onboarding,
    },
  });

  if (error) throw error;
}
