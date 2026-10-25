import { expect, test } from "vitest";
import { classifyFfmpegFailure, parseDurationSeconds, redactUrls } from "@/lib/audio/transcode";

test("lê a duração do stderr do ffmpeg e arredonda", () => {
  expect(parseDurationSeconds("  Duration: 00:03:07.48, start: 0.000000, bitrate: 1411 kb/s")).toBe(187);
});

test("sem linha Duration devolve null", () => {
  expect(parseDurationSeconds("Input #0, wav, from 'x':")).toBeNull();
});

test("arquivo que não é áudio é classificado como invalid_audio", () => {
  expect(classifyFfmpegFailure("x.wav: Invalid data found when processing input")).toBe("invalid_audio");
  expect(classifyFfmpegFailure("Stream map '0:a:0' matches no streams.")).toBe("invalid_audio");
});

test("URLs assinadas somem do log", () => {
  expect(redactUrls("Opening 'https://r2.example/originals/a.wav?X-Amz-Signature=abc' for reading")).toBe(
    "Opening '[url]' for reading",
  );
});

test("erro de rede é processing_error", () => {
  expect(classifyFfmpegFailure("Server returned 403 Forbidden (access denied)")).toBe("processing_error");
});
