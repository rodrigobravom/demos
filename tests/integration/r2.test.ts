import { randomUUID } from "node:crypto";
import { describe, expect, test } from "vitest";
import {
  deleteObjects,
  deletePrefix,
  headObject,
  presignGet,
  presignPut,
  putFile,
  storageKeys,
} from "@/lib/storage/r2";
import { writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

async function upload(key: string, body: string, contentType = "audio/wav") {
  const url = await presignPut(key, contentType, 900);
  return fetch(url, { method: "PUT", body, headers: { "Content-Type": contentType } });
}

describe("storageKeys", () => {
  test("monta as chaves do original e da versão leve", () => {
    expect(storageKeys.original("u", "t", "wav")).toBe("originals/u/t.wav");
    expect(storageKeys.preview("u", "t")).toBe("previews/u/t.mp3");
  });
});

describe("armazenamento S3", () => {
  test("upload por URL pré-assinada e HEAD com o tamanho", async () => {
    const key = `originals/${randomUUID()}/a.wav`;
    const body = "x".repeat(1234);
    const res = await upload(key, body);
    expect(res.status).toBe(200);
    expect(await headObject(key)).toMatchObject({ size: 1234 });
  });

  test("HEAD de chave inexistente devolve null", async () => {
    expect(await headObject(`nao/existe/${randomUUID()}`)).toBeNull();
  });

  test("GET pré-assinado responde com o Content-Disposition pedido", async () => {
    const key = `originals/${randomUUID()}/b.wav`;
    await upload(key, "abc");
    const disposition = `attachment; filename="M_sica.wav"; filename*=UTF-8''M%C3%BAsica.wav`;
    const url = await presignGet(key, 300, { contentDisposition: disposition });
    const res = await fetch(url);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-disposition")).toBe(disposition);
    expect(await res.text()).toBe("abc");
  });

  test("putFile envia um arquivo local", async () => {
    const key = `previews/${randomUUID()}/c.mp3`;
    const file = path.join(tmpdir(), `${randomUUID()}.mp3`);
    await writeFile(file, "mp3data");
    await putFile(key, file, "audio/mpeg");
    expect(await headObject(key)).toMatchObject({ size: 7 });
  });

  test("deleteObjects ignora chaves inexistentes", async () => {
    const key = `originals/${randomUUID()}/d.wav`;
    await upload(key, "x");
    await deleteObjects([key, `nao/existe/${randomUUID()}`]);
    expect(await headObject(key)).toBeNull();
  });

  test("deletePrefix apaga só o que está sob o prefixo", async () => {
    const u1 = randomUUID();
    const u2 = randomUUID();
    for (const name of ["1.wav", "2.wav", "3.wav"]) await upload(`originals/${u1}/${name}`, "x");
    await upload(`originals/${u2}/x.wav`, "x");
    await deletePrefix(`originals/${u1}/`);
    for (const name of ["1.wav", "2.wav", "3.wav"]) expect(await headObject(`originals/${u1}/${name}`)).toBeNull();
    expect(await headObject(`originals/${u2}/x.wav`)).toMatchObject({ size: 1 });
  });
});
