import { describe, expect, test } from "vitest";
import { POST as createProject } from "@/app/api/projects/route";
import { POST as createUpload } from "@/app/api/uploads/route";
import { getDictionary } from "@/lib/i18n/dictionary";
import { authed } from "../helpers/api";
import { createTestUser, setStorageLimit } from "../helpers/users";

const fromUS = { "x-vercel-ip-country": "US" };

describe("mensagens do servidor na língua de quem pediu", () => {
  test("erro em inglês para quem pede dos Estados Unidos", async () => {
    const u = await createTestUser();
    const res = await createProject(
      authed("/api/projects", u.accessToken, { method: "POST", body: JSON.stringify({ name: "" }), headers: fromUS }),
    );
    expect((await res.json()).error).toEqual({ code: "invalid_name", message: getDictionary("en").api.invalidName });
  });

  test("sem cabeçalho, a mensagem é a de hoje, em português", async () => {
    const u = await createTestUser();
    const res = await createProject(
      authed("/api/projects", u.accessToken, { method: "POST", body: JSON.stringify({ name: "" }) }),
    );
    expect((await res.json()).error.message).toBe("O nome precisa ter de 1 a 100 caracteres.");
  });

  test("a escolha guardada vence o país também no servidor", async () => {
    const u = await createTestUser();
    const res = await createProject(
      authed("/api/projects", u.accessToken, {
        method: "POST",
        body: JSON.stringify({ name: "" }),
        headers: { ...fromUS, cookie: "lang=pt" },
      }),
    );
    expect((await res.json()).error.message).toBe("O nome precisa ter de 1 a 100 caracteres.");
  });

  test("arquivo sem nome: o título padrão sai na língua de quem envia", async () => {
    const u = await createTestUser();
    const upload = (headers: Record<string, string>) =>
      createUpload(
        authed("/api/uploads", u.accessToken, {
          method: "POST",
          body: JSON.stringify({ filename: ".wav", size: 1024, mimeType: "audio/wav" }),
          headers,
        }),
      ).then((r) => r.json());
    expect((await upload(fromUS)).track.title).toBe("Untitled");
    expect((await upload({})).track.title).toBe("Sem título");
  });

  test("cookie de língua malformado não derruba a API", async () => {
    const u = await createTestUser();
    const res = await createProject(
      authed("/api/projects", u.accessToken, {
        method: "POST",
        body: JSON.stringify({ name: "" }),
        headers: { ...fromUS, cookie: "lang=%E0%A4%A" },
      }),
    );
    expect(res.status).toBe(400);
    expect((await res.json()).error.message).toBe(getDictionary("en").api.invalidName);
  });

  test("cota esgotada: o limite aparece formatado na língua", async () => {
    const u = await createTestUser();
    await setStorageLimit(u.id, 1.5 * 1024 ** 2);
    const body = JSON.stringify({ filename: "grande.wav", size: 2 * 1024 ** 2, mimeType: "audio/wav" });
    const res = await createUpload(authed("/api/uploads", u.accessToken, { method: "POST", body, headers: fromUS }));
    const { error } = await res.json();
    expect(error.code).toBe("quota_exceeded");
    expect(error.message).toContain("1.5 MB");
    expect(error.message.startsWith("You're out of space")).toBe(true);
  });
});
