import "server-only";
import { randomUUID } from "crypto";
import { uploadResourceImage } from "@/lib/spaces";

const ALLOWED_IMAGE_TYPES = new Set(["image/png", "image/jpeg", "image/webp", "image/gif"]);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5MB

// Shared by addResource (curriculum-actions.ts) and addAdminResource
// (admin-actions.ts) — both need identical file validation + Spaces
// upload for an IMAGE-type Resource, just scoped under a different
// "owner" id (curriculumExpectationId or customSubjectId) for the key.
export async function uploadResourceImageFromFormData(
  formData: FormData,
  ownerId: string,
): Promise<{ url: string } | { error: string }> {
  const file = formData.get("image");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Choose an image file." };
  }
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return { error: "Only PNG, JPEG, WEBP, or GIF images are supported." };
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return { error: "Image must be smaller than 5MB." };
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const key = `resource-images/${ownerId}/${randomUUID()}-${file.name}`;

  try {
    const url = await uploadResourceImage(buffer, key, file.type);
    return { url };
  } catch (error) {
    console.error("Resource image upload to Spaces failed:", error);
    return { error: "Couldn't upload the image. Try again in a moment." };
  }
}
