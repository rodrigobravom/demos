import { spawn } from "node:child_process";
import ffmpegStatic from "ffmpeg-static";
import { PREVIEW } from "../config";
import type { FailureReason } from "../types";

export type TranscodeResult =
  | { ok: true; durationSeconds: number | null }
  | { ok: false; reason: FailureReason; stderr: string };

function ffmpegPath(): string {
  const path = process.env.FFMPEG_PATH || (ffmpegStatic as unknown as string | null);
  if (!path) throw new Error("ffmpeg não encontrado");
  return path;
}

export function parseDurationSeconds(stderr: string): number | null {
  const match = stderr.match(/Duration:\s*(\d+):(\d{2}):(\d{2}(?:\.\d+)?)/);
  if (!match) return null;
  const [, h, m, s] = match;
  return Math.round(Number(h) * 3600 + Number(m) * 60 + Number(s));
}

const INVALID_AUDIO =
  /Invalid data found|matches no streams|could not find codec parameters|does not contain any stream|moov atom not found/i;

// URLs pré-assinadas dão acesso ao arquivo; não podem ir para os logs.
export function redactUrls(text: string): string {
  return text.replace(/\bhttps?:\/\/[^\s'"]+/g, "[url]");
}

export function classifyFfmpegFailure(stderr: string): FailureReason {
  return INVALID_AUDIO.test(stderr) ? "invalid_audio" : "processing_error";
}

// Converte qualquer áudio (arquivo local ou URL) para o MP3 leve de reprodução.
// Exigir uma faixa de áudio (-map 0:a:0) também barra arquivos que não são áudio.
export function transcodeToMp3(input: string, outputPath: string): Promise<TranscodeResult> {
  const args = [
    "-hide_banner", "-nostdin", "-y",
    "-i", input,
    "-map", "0:a:0", "-vn",
    "-ac", String(PREVIEW.channels),
    "-ar", String(PREVIEW.sampleRate),
    "-codec:a", "libmp3lame",
    "-b:a", PREVIEW.bitrate,
    outputPath,
  ];
  return new Promise((resolve, reject) => {
    const child = spawn(ffmpegPath(), args, { stdio: ["ignore", "ignore", "pipe"] });
    let stderr = "";
    child.stderr.on("data", (chunk: Buffer) => {
      stderr += chunk.toString();
      if (stderr.length > 200_000) stderr = stderr.slice(-100_000);
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) resolve({ ok: true, durationSeconds: parseDurationSeconds(stderr) });
      else resolve({ ok: false, reason: classifyFfmpegFailure(stderr), stderr });
    });
  });
}
