import { beforeEach, describe, expect, test, vi } from "vitest";

vi.mock("@/lib/tracks/schedule", () => ({ scheduleProcessing: vi.fn() }));
vi.mock("@/lib/storage/r2", async (importActual) => {
  const actual = await importActual<typeof import("@/lib/storage/r2")>();
  return { ...actual, headObject: vi.fn(actual.headObject) };
});

import { POST as requestUpload } from "@/app/api/uploads/route";
import { POST as complete } from "@/app/api/tracks/[id]/complete/route";
import { POST as retry } from "@/app/api/tracks/[id]/retry/route";
import { headObject, presignGet, storageKeys } from "@/lib/storage/r2";
import { scheduleProcessing } from "@/lib/tracks/schedule";
import { authed, body, ctx } from "../helpers/api";
import { adminClient, createTestUser, setStorageLimit, type TestUser } from "../helpers/users";

async function ask(user: TestUser, data: Record<string, unknown>) {
  const res = await requestUpload(authed("/api/uploads", user.accessToken, body(data)));
  return { res, json: await res.json() };
}

async function put(uploadUrl: string, contentType: string, bytes: number) {
  return fetch(uploadUrl, { method: "PUT", body: "x".repeat(bytes), headers: { "Content-Type": contentType } });
}

function completeReq(user: TestUser, id: string) {
  return complete(authed(`/api/tracks/${id}/complete`, user.accessToken, { method: "POST" }), ctx({ id }));
}

beforeEach(() => vi.mocked(scheduleProcessing).mockClear());

describe("POST /api/uploads", () => {
  test("pedido válido cria a faixa e devolve URL de upload que funciona", async () => {
    const u = await createTestUser();
    const { res, json } = await ask(u, { filename: "beat.wav", size: 1000, mimeType: "audio/wav" });
    expect(res.status).toBe(201);
    expect(json.track.title).toBe("beat");
    expect(json.track.status).toBe("uploading");
    expect((await put(json.uploadUrl, json.contentType, 1000)).status).toBe(200);
  });

  test("formato não aceito dá 400 unsupported_format", async () => {
    const u = await createTestUser();
    const { res, json } = await ask(u, { filename: "doc.pdf", size: 1000, mimeType: "application/pdf" });
    expect(res.status).toBe(400);
    expect(json.error.code).toBe("unsupported_format");
  });

  test("sem espaço dá 413 com a mensagem de espaço", async () => {
    const u = await createTestUser();
    await setStorageLimit(u.id, 500);
    const { res, json } = await ask(u, { filename: "beat.wav", size: 1000, mimeType: "audio/wav" });
    expect(res.status).toBe(413);
    expect(json.error.code).toBe("quota_exceeded");
    expect(json.error.message).toContain("Seu espaço acabou");
  });

  test("projeto de outro usuário dá 404", async () => {
    const a = await createTestUser();
    const b = await createTestUser();
    const { data: project } = await adminClient().from("projects").insert({ user_id: a.id, name: "A" }).select().single();
    const { res, json } = await ask(b, { filename: "beat.wav", size: 10, mimeType: "audio/wav", projectId: project.id });
    expect(res.status).toBe(404);
    expect(json.error.code).toBe("project_not_found");
  });
});

describe("POST /api/tracks/:id/complete", () => {
  test("depois do PUT, vira 'processing' e agenda o processamento", async () => {
    const u = await createTestUser();
    const { json } = await ask(u, { filename: "beat.wav", size: 1000, mimeType: "audio/wav" });
    await put(json.uploadUrl, json.contentType, 1000);
    const res = await completeReq(u, json.track.id);
    expect(res.status).toBe(200);
    expect((await res.json()).track.status).toBe("processing");
    expect(scheduleProcessing).toHaveBeenCalledWith(json.track.id);
  });

  test("sem o PUT dá 409 upload_missing", async () => {
    const u = await createTestUser();
    const { json } = await ask(u, { filename: "beat.wav", size: 1000, mimeType: "audio/wav" });
    const res = await completeReq(u, json.track.id);
    expect(res.status).toBe(409);
    expect((await res.json()).error.code).toBe("upload_missing");
  });

  test("tamanho real acima do limite apaga o arquivo e dá 413", async () => {
    const u = await createTestUser();
    await setStorageLimit(u.id, 500);
    const { json } = await ask(u, { filename: "beat.wav", size: 100, mimeType: "audio/wav" });
    await put(json.uploadUrl, json.contentType, 1000);
    const res = await completeReq(u, json.track.id);
    expect(res.status).toBe(413);
    const { data: track } = await adminClient().from("tracks").select().eq("id", json.track.id).single();
    expect(await headObject(track.original_key)).toBeNull();
    expect(await headObject(storageKeys.staging(u.id, track.id, "wav"))).toBeNull();
    expect(track.status).toBe("failed");
  });

  test("arquivo real acima de 200 MB é recusado mesmo declarando menos", async () => {
    const u = await createTestUser();
    const { json } = await ask(u, { filename: "beat.wav", size: 100, mimeType: "audio/wav" });
    await put(json.uploadUrl, json.contentType, 100);
    vi.mocked(headObject).mockResolvedValueOnce({ size: 209715201, etag: "\"x\"" });
    const res = await completeReq(u, json.track.id);
    expect(res.status).toBe(413);
    expect((await res.json()).error.code).toBe("too_large");
    const { data: track } = await adminClient().from("tracks").select().eq("id", json.track.id).single();
    expect(track.status).toBe("failed");
    expect(await headObject(storageKeys.staging(u.id, track.id, "wav"))).toBeNull();
  });

  test("reenviar pela mesma URL depois de concluir não troca o original guardado", async () => {
    const u = await createTestUser();
    const { json } = await ask(u, { filename: "beat.wav", size: 1000, mimeType: "audio/wav" });
    await put(json.uploadUrl, json.contentType, 1000);
    expect((await completeReq(u, json.track.id)).status).toBe(200);
    await fetch(json.uploadUrl, { method: "PUT", body: "z".repeat(5000), headers: { "Content-Type": json.contentType } });
    const { data: track } = await adminClient().from("tracks").select().eq("id", json.track.id).single();
    expect(await headObject(track.original_key)).toMatchObject({ size: 1000 });
    expect(await (await fetch(await presignGet(track.original_key, 60))).text()).toBe("x".repeat(1000));
    expect(track.original_size_bytes).toBe(1000);
  });

  test("faixa de outro usuário dá 404", async () => {
    const a = await createTestUser();
    const b = await createTestUser();
    const { json } = await ask(a, { filename: "beat.wav", size: 10, mimeType: "audio/wav" });
    expect((await completeReq(b, json.track.id)).status).toBe(404);
  });
});

describe("POST /api/tracks/:id/retry", () => {
  test("faixa ainda 'uploading' recebe nova URL de upload", async () => {
    const u = await createTestUser();
    const { json } = await ask(u, { filename: "beat.wav", size: 10, mimeType: "audio/wav" });
    const res = await retry(authed(`/api/tracks/${json.track.id}/retry`, u.accessToken, { method: "POST" }), ctx({ id: json.track.id }));
    expect(res.status).toBe(200);
    const retried = await res.json();
    expect(retried.uploadUrl).toBeTruthy();
    expect((await put(retried.uploadUrl, retried.contentType, 10)).status).toBe(200);
  });
});
