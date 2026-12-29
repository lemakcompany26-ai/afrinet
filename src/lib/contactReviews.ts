import { requireSupabase } from "./supabase";

export interface ContactReviewInput {
  contact_name: string;
  phone?: string;
  email?: string;
  relationship?: string;
  note?: string;
}

export interface ContactReview {
  id: string;
  contact_name: string;
  phone: string | null;
  email: string | null;
  relationship: string | null;
  note: string | null;
  review_status: "pending" | "approved" | "rejected";
  review_note: string | null;
  created_at: string;
}

export async function submitContactForReview(
  input: ContactReviewInput
): Promise<ContactReview> {
  const db = requireSupabase();

  const {
    data: { user },
    error: authError,
  } = await db.auth.getUser();

  if (authError || !user) {
    throw new Error("Sign in to submit a contact.");
  }

  const name = input.contact_name.trim();
  const phone = input.phone?.trim() || null;
  const email = input.email?.trim().toLowerCase() || null;

  if (name.length < 2) {
    throw new Error("Enter the contact's name.");
  }

  if (!phone && !email) {
    throw new Error("Enter a phone number or email address.");
  }

  const { data, error } = await db
    .from("contact_review_submissions")
    .insert({
      submitted_by: user.id,
      contact_name: name,
      phone,
      email,
      relationship: input.relationship?.trim() || null,
      note: input.note?.trim() || null,
      consent_confirmed: true,
      review_status: "pending",
    })
    .select(
      "id,contact_name,phone,email,relationship,note,review_status,review_note,created_at"
    )
    .single();

  if (error) throw error;

  return data as ContactReview;
}

export async function getMyContactSubmissions(): Promise<ContactReview[]> {
  const db = requireSupabase();

  const { data, error } = await db
    .from("contact_review_submissions")
    .select(
      "id,contact_name,phone,email,relationship,note,review_status,review_note,created_at"
    )
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data || []) as ContactReview[];
}
