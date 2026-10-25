import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { beforeEach, describe, expect, test, vi } from "vitest";

vi.mock("@/lib/tracks/schedule", () => ({ scheduleProcessing: vi.fn() }));
vi.mock("@/lib/storage/r2", async (importActual) => {
  const actual = await importActual<typeof import("@/lib/storage/r2")>();
  return { ...actual, putFile: vi.fn(actual.putFile) };
});

import { POST as requestUpload } from "@/app/api/uploads/route";
import { POST as complete } from "@/app/api/tracks/[id]/complete/route";
import { POST as retry } from "@/app/api/tracks/[id]/retry/route";
import { headObject, presignGet, putFile } from "@/lib/storage/r2";
import { processTrack } from "@/lib/tracks/process";
import { scheduleProcessing } from "@/lib/tracks/schedule";
import { authed, body, ctx } from "../helpers/api";
import { adminClient, createTestUser, type TestUser } from "../helpers/users";

async function uploadFixture(user: TestUser, fixture: string, filename: string) {
  return uploadBytes(user, await readFile(`tests/fixtures/${fixture}`), filename);
}

async function uploadBytes(user: TestUser, bytes: Buffer, filename: string) {
  const res = await requestUpload(
    authed("/api/uploads", user.accessToken, body({ filename, size: bytes.length, mimeType: "audio/wav" })),
  );
  const json = await res.json();
  await fetch(json.uploadUrl, { method: "PUT", body: Uint8Array.from(bytes), headers: { "Content-Type": json.contentType } });
  const id: string = json.track.id;
  await complete(authed(`/api/tracks/${id}/complete`, user.accessToken, { method: "POST" }), ctx({ id }));
  return id;
}

async function row(id: string) {
  const { data } = await adminClient().from("tracks").select().eq("id", id).maybeSingle();
  return data;
}

beforeEach(() => vi.mocked(scheduleProcessing).mockClear());

describe("processTrack", () => {
  test("WAV vira MP3 pronto, com a duração certa", async () => {
    const u = await createTestUser();
    const id = await uploadFixture(u, "tone.wav", "tone.wav");
    await processTrack(id);
    const track = await row(id);
    expect(track.status).toBe("ready");
    expect(track.duration_seconds).toBe(3);
    expect(await headObject(track.preview_key)).not.toBeNull();
    const head = new Uint8Array(await (await fetch(await presignGet(track.preview_key, 60))).arrayBuffer()).slice(0, 3);
    const isId3 = String.fromCharCode(...head) === "ID3";
    const isFrameSync = head[0] === 0xff && (head[1] === 0xfb || head[1] === 0xf3);
    expect(isId3 || isFrameSync).toBe(true);
  });

  test("PDF disfarçado de .wav termina em invalid_audio e o original é apagado", async () => {
    const u = await createTestUser();
    const id = await uploadFixture(u, "fake.wav", "fake.wav");
    await processTrack(id);
    const track = await row(id);
    expect(track.status).toBe("failed");
    expect(track.failure_reason).toBe("invalid_audio");
    expect(await headObject(track.original_key)).toBeNull();
  });

  test("lista de reprodução disfarçada de áudio é recusada sem o ffmpeg buscar os links dela", async () => {
    let hits = 0;
    const server = createServer((_req, res) => {
      hits++;
      res.end("x");
    });
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    const port = (server.address() as AddressInfo).port;
    const playlist = `#EXTM3U\n#EXT-X-TARGETDURATION:1\n#EXTINF:1,\nhttp://127.0.0.1:${port}/x.ts\n#EXT-X-ENDLIST\n`;
    const errors = vi.spyOn(console, "error");
    try {
      const u = await createTestUser();
      const id = await uploadBytes(u, Buffer.from(playlist), "playlist.m4a");
      await processTrack(id);
      const track = await row(id);
      expect(hits).toBe(0);
      expect(track.failure_reason).toBe("invalid_audio");
      expect(await headObject(track.original_key)).toBeNull();
      expect(errors.mock.calls.flat().join(" ")).not.toMatch(/X-Amz-Signature/i);
    } finally {
      errors.mockRestore();
      server.close();
    }
  });

  test("faixa apagada no meio do processamento não deixa MP3 órfão", async () => {
    const u = await createTestUser();
    const id = await uploadFixture(u, "tone.wav", "tone.wav");
    const actual = await vi.importActual<typeof import("@/lib/storage/r2")>("@/lib/storage/r2");
    let uploadedKey = "";
    vi.mocked(putFile).mockImplementationOnce(async (key, file, contentType) => {
      uploadedKey = key;
      await adminClient().from("tracks").delete().eq("id", id);
      await actual.putFile(key, file, contentType);
    });
    await expect(processTrack(id)).resolves.toBeUndefined();
    expect(uploadedKey).not.toBe("");
    expect(await headObject(uploadedKey)).toBeNull();
  });

  test("faixa já pronta não é reprocessada", async () => {
    const u = await createTestUser();
    const id = await uploadFixture(u, "tone.wav", "tone.wav");
    await processTrack(id);
    vi.mocked(putFile).mockClear();
    await processTrack(id);
    expect(putFile).not.toHaveBeenCalled();
  });

  test("retry de falha na conversão volta para 'processing' e agenda de novo", async () => {
    const u = await createTestUser();
    const id = await uploadFixture(u, "tone.wav", "tone.wav");
    await adminClient().from("tracks").update({ status: "failed", failure_reason: "processing_error" }).eq("id", id);
    vi.mocked(scheduleProcessing).mockClear();
    const res = await retry(authed(`/api/tracks/${id}/retry`, u.accessToken, { method: "POST" }), ctx({ id }));
    expect(res.status).toBe(200);
    expect((await res.json()).track.status).toBe("processing");
    expect(scheduleProcessing).toHaveBeenCalledWith(id);
  });
});
