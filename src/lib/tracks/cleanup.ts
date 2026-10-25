import { STALE_PROCESSING_MS, STALE_UPLOAD_MS } from "../config";
import { deleteObjects, deleteOlderThan } from "../storage/r2";
import { adminClient } from "../supabase/admin";

const BATCH = 500;

// Limpeza diária: envios abandonados somem (com o arquivo, se chegou a existir),
// conversões travadas viram falha, para a pessoa poder tentar de novo, e arquivos
// temporários de envio (uploads/) com mais de 24 h são apagados.
export async function cleanup(
  now: Date,
): Promise<{ removedUploads: number; failedProcessing: number; removedStaging: number }> {
  const admin = adminClient();

  const uploadCutoff = new Date(now.getTime() - STALE_UPLOAD_MS).toISOString();
  const { data: stale, error } = await admin
    .from("tracks")
    .select("id, original_key")
    .eq("status", "uploading")
    .lt("created_at", uploadCutoff);
  if (error) throw error;

  for (let i = 0; i < stale.length; i += BATCH) {
    const batch = stale.slice(i, i + BATCH);
    await deleteObjects(batch.map((t) => t.original_key));
    await admin
      .from("tracks")
      .delete()
      .in(
        "id",
        batch.map((t) => t.id),
      )
      .eq("status", "uploading");
  }

  const processingCutoff = new Date(now.getTime() - STALE_PROCESSING_MS).toISOString();
  const { data: failed, error: updateError } = await admin
    .from("tracks")
    .update({ status: "failed", failure_reason: "processing_error" })
    .eq("status", "processing")
    .lt("updated_at", processingCutoff)
    .select("id");
  if (updateError) throw updateError;

  const removedStaging = await deleteOlderThan("uploads/", new Date(uploadCutoff));

  return { removedUploads: stale.length, failedProcessing: failed.length, removedStaging };
}
