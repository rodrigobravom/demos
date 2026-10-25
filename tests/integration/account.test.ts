import { expect, test } from "vitest";
import { DELETE as deleteMe } from "@/app/api/me/route";
import { headObject } from "@/lib/storage/r2";
import { authed } from "../helpers/api";
import { seedTrack } from "../helpers/seed";
import { adminClient, createTestUser } from "../helpers/users";

test("excluir a conta apaga os arquivos e os dados só desse usuário", async () => {
  const a = await createTestUser();
  const b = await createTestUser();
  const a1 = await seedTrack(a);
  const a2 = await seedTrack(a, { status: "processing" });
  const b1 = await seedTrack(b);

  const res = await deleteMe(authed("/api/me", a.accessToken, { method: "DELETE" }));
  expect(res.status).toBe(204);

  for (const key of [a1.original_key, a1.preview_key!, a2.original_key]) expect(await headObject(key)).toBeNull();
  expect(await headObject(b1.original_key)).not.toBeNull();

  const admin = adminClient();
  expect((await admin.from("tracks").select("id").eq("user_id", a.id)).data).toEqual([]);
  expect((await admin.from("profiles").select("id").eq("id", a.id)).data).toEqual([]);
  expect((await admin.auth.admin.getUserById(a.id)).data.user).toBeNull();
  expect((await admin.from("tracks").select("id").eq("id", b1.id)).data).toHaveLength(1);
});

test("excluir conta sem login dá 401", async () => {
  const res = await deleteMe(new Request("http://localhost:3000/api/me", { method: "DELETE" }));
  expect(res.status).toBe(401);
});
