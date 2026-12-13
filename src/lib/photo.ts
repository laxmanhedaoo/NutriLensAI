import imageCompression from "browser-image-compression";
import { PHOTO_RULES } from "@/domain/schemas";

export class PhotoError extends Error {}

/** Checks the file's real type from its first bytes, not its name or extension. */
async function sniffImageType(file: File): Promise<string | null> {
  const b = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  if (
    b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 &&
    b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50
  )
    return "image/webp";
  return null;
}

/** Validates the photo, then compresses it in the browser before it is analysed or stored. */
export async function preparePhoto(file: File): Promise<string> {
  if (file.size > PHOTO_RULES.maxBytes) throw new PhotoError("That photo is too large. Please use one under 10 MB.");
  const realType = await sniffImageType(file);
  const allowed: readonly string[] = PHOTO_RULES.mimeTypes;
  if (!realType || !allowed.includes(realType) || !allowed.includes(file.type)) {
    throw new PhotoError("Please choose a JPG, PNG or WebP photo.");
  }
  try {
    const compressed = await imageCompression(file, {
      maxSizeMB: 0.25,
      maxWidthOrHeight: 1024,
      useWebWorker: true,
      fileType: "image/jpeg",
    });
    return await imageCompression.getDataUrlFromFile(compressed);
  } catch {
    throw new PhotoError("We couldn't read that photo. Please try another one.");
  }
}
