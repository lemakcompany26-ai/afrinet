
import { requireSupabase } from "./supabase";

const BUCKET = "afrinet-media";
const MAX_IMAGE_SIZE = 8 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

function extensionFor(file: File) {
  const extensions: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/gif": "gif",
  };

  return extensions[file.type] || "jpg";
}

export async function uploadUserImage(
  file: File,
  folder: "avatars" | "professional-services" | "professional-portfolio" | "trade-products"
): Promise<string> {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error("Choose a JPG, PNG, WEBP, or GIF image.");
  }

  if (file.size > MAX_IMAGE_SIZE) {
    throw new Error("Each image must be 8 MB or smaller.");
  }

  const supabase = requireSupabase();
  const { data: authData, error: authError } = await supabase.auth.getUser();

  if (authError || !authData.user) {
    throw new Error("Please sign in before uploading images.");
  }

  const userId = authData.user.id;
  const extension = extensionFor(file);
  const fileName = `${crypto.randomUUID()}.${extension}`;
  const path = `${userId}/${folder}/${fileName}`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, {
      cacheControl: "3600",
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) throw uploadError;

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);

  if (!data.publicUrl) {
    throw new Error("The image uploaded, but its public URL could not be created.");
  }

  return data.publicUrl;
}

export async function uploadMultipleUserImages(
  files: File[],
  folder: "professional-portfolio"
): Promise<string[]> {
  if (files.length > 8) {
    throw new Error("You can upload up to 8 work-sample photos at a time.");
  }

  const uploaded: string[] = [];

  for (const file of files) {
    uploaded.push(await uploadUserImage(file, folder));
  }

  return uploaded;
}
