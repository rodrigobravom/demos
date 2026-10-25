import { describe, expect, test } from "vitest";
import { GET } from "@/app/api/me/route";
import { createTestUser } from "../helpers/users";

const url = "http://localhost:3000/api/me";

describe("GET /api/me", () => {
  test("sem login responde 401 'unauthorized'", async () => {
    const res = await GET(new Request(url));
    expect(res.status).toBe(401);
    expect((await res.json()).error.code).toBe("unauthorized");
  });

  test("com Bearer de um usuário devolve perfil, espaço usado e limite", async () => {
    const u = await createTestUser();
    const res = await GET(new Request(url, { headers: { Authorization: `Bearer ${u.accessToken}` } }));
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({
      id: u.id,
      email: u.email,
      storageUsedBytes: 0,
      storageLimitBytes: 2147483648,
    });
  });

  test("com Bearer inválido responde 401", async () => {
    const res = await GET(new Request(url, { headers: { Authorization: "Bearer lixo" } }));
    expect(res.status).toBe(401);
  });
});
