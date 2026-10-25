import { ALLOWED_EXTENSIONS, MAX_FILE_BYTES } from "./config";

export type UploadValidation =
  | { ok: true; ext: string }
  | { ok: false; code: "unsupported_format" | "too_large" | "empty" };

// Decide pela extensão: navegadores mandam MIME vazio ou variado para o mesmo formato.
export function validateUpload(input: { filename: string; size: number }): UploadValidation {
  const dot = input.filename.lastIndexOf(".");
  const ext = dot >= 0 ? input.filename.slice(dot + 1).toLowerCase() : "";
  if (!(ALLOWED_EXTENSIONS as readonly string[]).includes(ext)) return { ok: false, code: "unsupported_format" };
  if (input.size <= 0) return { ok: false, code: "empty" };
  if (input.size > MAX_FILE_BYTES) return { ok: false, code: "too_large" };
  return { ok: true, ext };
}
