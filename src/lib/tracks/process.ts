import { rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { redactUrls, transcodeToMp3 } from "../audio/transcode";
import { deleteObjects, presignGet, putFile, storageKeys } from "../storage/r2";
import { adminClient } from "../supabase/admin";
import type { FailureReason } from "../types";
import type { TrackRow } from "./dto";

const ORIGINAL_READ_TTL = 900;

async function markFailed(trackId: string, reason: FailureReason): Promise<void> {
  await adminClient()
    .from("tracks")
    .update({ status: "failed", failure_reason: reason })
    .eq("id", trackId)
    .eq("status", "processing");
}

// Gera a versão leve (MP3) de uma faixa em "processing".
export async function processTrack(trackId: string): Promise<void> {
  const admin = adminClient();
  const { data } = await admin.from("tracks").select("*").eq("id", trackId).maybeSingle();
  const track = data as TrackRow | null;
  if (!track || track.status !== "processing") return;

  const output = path.join(tmpdir(), `${track.id}.mp3`);
  try {
    const input = await presignGet(track.original_key, ORIGINAL_READ_TTL);
    const result = await transcodeToMp3(input, output);
    if (!result.ok) {
      if (result.reason === "invalid_audio") await deleteObjects([track.original_key]);
      else console.error(`Falha ao converter ${track.id}:`, redactUrls(result.stderr.slice(-2000)));
      await markFailed(track.id, result.reason);
      return;
    }

    const previewKey = storageKeys.preview(track.user_id, track.id);
    await putFile(previewKey, output, "audio/mpeg");
    const { size } = await stat(output);
    const { data: updated } = await admin
      .from("tracks")
      .update({
        status: "ready",
        failure_reason: null,
        preview_key: previewKey,
        preview_size_bytes: size,
        duration_seconds: result.durationSeconds,
      })
      .eq("id", track.id)
      .eq("status", "processing")
      .select("id");

    // A faixa foi apagada (ou mudou de estado) durante a conversão: não deixa o MP3 órfão.
    if (!updated?.length) await deleteObjects([previewKey]);
  } catch (error) {
    console.error(`Falha ao processar ${track.id}:`, error);
    await markFailed(track.id, "processing_error");
  } finally {
    await rm(output, { force: true });
  }
}
