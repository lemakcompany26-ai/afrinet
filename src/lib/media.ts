import { requireSupabase } from "./supabase";

const BUCKET = "afrinet-public-media";
const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export async function uploadAfrinetImage(
  file: File,
  folder: string
): Promise<string> {
  const db = requireSupabase();

  const {
    data: { user },
    error: authError,
  } = await db.auth.getUser();

  if (authError || !user) {
    throw new Error("Please sign in before uploading images.");
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error("Only JPG, PNG and WebP images are supported.");
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error("Each image must be 10MB or smaller.");
  }

  const safeFolder = folder.replace(/[^a-z0-9-_]/gi, "-");
  const extension = file.type === "image/jpeg"
    ? "jpg"
    : file.type.split("/")[1];

  const path =
    `${user.id}/${safeFolder}/${crypto.randomUUID()}.${extension}`;

  const { error } = await db.storage
    .from(BUCKET)
    .upload(path, file, {
      contentType: file.type,
      upsert: false,
    });

  if (error) throw error;

  const { data } = db.storage
    .from(BUCKET)
    .getPublicUrl(path);

  if (!data.publicUrl) {
    throw new Error("Could not create the image URL.");
  }

  return data.publicUrl;
}
