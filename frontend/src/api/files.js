import { api } from "@/lib/session.js";
import { fileUrl } from "@/api/mappers.js";

export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
export const MAX_PHOTO_BYTES = 10 * 1024 * 1024;

export async function uploadPhoto(file) {
  if (!PHOTO_TYPES.includes(file.type)) throw new Error("Solo se pueden subir fotos JPEG, PNG, WebP o GIF");
  if (file.size > MAX_PHOTO_BYTES) throw new Error("La foto no puede pasar de 10 MB");
  const form = new FormData();
  form.append("file", file);
  const saved = await api("POST", "/files", form);
  return { id: saved.id, url: fileUrl(saved.id) };
}
