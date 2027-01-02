import { requireSupabase } from "./supabase";
import { normalizeEmail } from "./validators";

export type VerificationPurpose = "signup" | "recovery";

export function normalizeOtp(value: string) {
  return value.replace(/\D/g, "").slice(0, 6);
}

export function isValidOtp(value: string) {
  return /^\d{6}$/.test(normalizeOtp(value));
}

export async function verifyEmailOtp(
  email: string,
  code: string,
  purpose: VerificationPurpose
) {
  const db = requireSupabase();

  if (!isValidOtp(code)) {
    throw new Error("Enter the complete six-digit code.");
  }

  const { data, error } = await db.auth.verifyOtp({
    email: normalizeEmail(email),
    token: normalizeOtp(code),
    type: purpose,
  });

  if (error) throw error;
  return data;
}

export async function resendEmailOtp(email: string) {
  const db = requireSupabase();

  const { error } = await db.auth.resend({
    type: "signup",
    email: normalizeEmail(email),
  });

  if (error) throw error;
}

export async function sendIdentityEmailOtp(email: string) {
  const db = requireSupabase();

  const { error } = await db.auth.signInWithOtp({
    email: normalizeEmail(email),
    options: {
      shouldCreateUser: false,
    },
  });

  if (error) throw error;
}

export async function verifyIdentityEmailOtp(
  email: string,
  code: string
) {
  const db = requireSupabase();

  if (!isValidOtp(code)) {
    throw new Error("Enter the complete six-digit code.");
  }

  const { data, error } = await db.auth.verifyOtp({
    email: normalizeEmail(email),
    token: normalizeOtp(code),
    type: "email",
  });

  if (error) throw error;
  return data;
}
