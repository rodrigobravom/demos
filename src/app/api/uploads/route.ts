import { formatBytes } from "@/lib/format";
import { fill } from "@/lib/i18n/fill";
import { requestText } from "@/lib/i18n/request";
import { apiError, json } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { UPLOAD_URL_TTL } from "@/lib/config";
import { titleFromFilename } from "@/lib/filename";
import { presignPut, storageKeys } from "@/lib/storage/r2";
import { toTrackDTO, type TrackRow } from "@/lib/tracks/dto";
import { uploadContentType } from "@/lib/tracks/store";
import { validateUpload } from "@/lib/validation";

type UploadRequest = { filename?: unknown; size?: unknown; mimeType?: unknown; projectId?: unknown };

// O código da recusa (o mesmo do aparelho) e a chave da mensagem no dicionário.
const VALIDATION_TEXT = { unsupported_format: "unsupportedFormat", too_large: "tooLarge", empty: "emptyFile" } as const;

export async function POST(req: Request) {
  const { t, locale } = requestText(req);
  const auth = await requireUser(req);
  if (auth instanceof Response) return auth;
  const { supabase } = auth;

  const input = (await req.json().catch(() => null)) as UploadRequest | null;
  if (!input || typeof input.filename !== "string" || typeof input.size !== "number") {
    return apiError(400, "invalid_body", t.invalidRequest);
  }
  const validation = validateUpload({ filename: input.filename, size: input.size });
  if (!validation.ok) return apiError(400, validation.code, t[VALIDATION_TEXT[validation.code]]);

  const mime = typeof input.mimeType === "string" ? input.mimeType : "";
  const projectId = typeof input.projectId === "string" ? input.projectId : null;
  const { data, error } = await supabase.rpc("create_upload", {
    p_title: titleFromFilename(input.filename, t.untitled),
    p_ext: validation.ext,
    p_mime: mime,
    p_size: input.size,
    p_project_id: projectId,
  });

  if (error) {
    if (error.message.includes("quota_exceeded")) {
      const { data: profile } = await supabase.from("profiles").select("storage_limit_bytes").single();
      return apiError(413, "quota_exceeded", fill(t.quotaExceeded, { limit: formatBytes(Number(profile?.storage_limit_bytes ?? 0), locale) }));
    }
    if (error.message.includes("project_not_found")) {
      return apiError(404, "project_not_found", t.projectNotFound);
    }
    console.error("Falha ao iniciar o envio:", error);
    return apiError(500, "internal_error", t.uploadStartFailed);
  }

  const track = data as TrackRow;
  const contentType = uploadContentType(mime);
  const stagingKey = storageKeys.staging(track.user_id, track.id, track.original_ext);
  const uploadUrl = await presignPut(stagingKey, contentType, UPLOAD_URL_TTL);
  return json({ track: toTrackDTO(track), uploadUrl, contentType }, 201);
}
