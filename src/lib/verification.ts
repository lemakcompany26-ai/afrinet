import { supabase } from "./supabase";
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
  if (!supabase) throw new Error("AFRINET authentication is not configured.");
  if (!isValidOtp(code)) throw new Error("Enter the complete six-digit code.");

  const { data, error } = await supabase.auth.verifyOtp({
    email: normalizeEmail(email),
    token: normalizeOtp(code),
    type: purpose,
  });

  if (error) throw error;
  return data;
}

export async function resendEmailOtp(email: string) {
  if (!supabase) throw new Error("AFRINET authentication is not configured.");
  const { error } = await supabase.auth.resend({
    type: "signup",
    email: normalizeEmail(email),
  });
  if (error) throw error;
}
