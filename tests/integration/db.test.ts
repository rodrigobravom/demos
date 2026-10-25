import { beforeAll, describe, expect, test } from "vitest";
import { generateShareToken } from "@/lib/tokens";
import { adminClient, createTestUser, setStorageLimit, userClient, type TestUser } from "../helpers/users";

async function createUpload(user: TestUser, size: number, projectId?: string) {
  return userClient(user.accessToken).rpc("create_upload", {
    p_title: "beat",
    p_ext: "wav",
    p_mime: "audio/wav",
    p_size: size,
    p_project_id: projectId ?? null,
  });
}

async function createProject(user: TestUser, name = "Álbum") {
  const { data, error } = await userClient(user.accessToken).from("projects").insert({ name }).select().single();
  if (error) throw error;
  return data as { id: string };
}

describe("perfil e cota", () => {
  test("usuário novo tem limite de 2 GB e nada usado", async () => {
    const u = await createTestUser();
    const db = userClient(u.accessToken);
    const { data: profile } = await db.from("profiles").select("storage_limit_bytes").single();
    expect(profile?.storage_limit_bytes).toBe(2147483648);
    const { data: used } = await db.rpc("storage_used");
    expect(used).toBe(0);
  });

  test("create_upload cria faixa 'uploading' com chave em originals/{uid}/{id}.wav e conta o espaço", async () => {
    const u = await createTestUser();
    const { data: track, error } = await createUpload(u, 100);
    expect(error).toBeNull();
    expect(track.status).toBe("uploading");
    expect(track.original_key).toBe(`originals/${u.id}/${track.id}.wav`);
    const { data: used } = await userClient(u.accessToken).rpc("storage_used");
    expect(used).toBe(100);
  });

  test("recusa upload que passaria do limite", async () => {
    const u = await createTestUser();
    await setStorageLimit(u.id, 150);
    expect((await createUpload(u, 100)).error).toBeNull();
    const { error } = await createUpload(u, 100);
    expect(error?.message).toContain("quota_exceeded");
  });

  test("dois uploads em paralelo não furam o limite", async () => {
    const u = await createTestUser();
    await setStorageLimit(u.id, 150);
    const results = await Promise.all([createUpload(u, 100), createUpload(u, 100)]);
    expect(results.filter((r) => r.error === null)).toHaveLength(1);
    expect(results.filter((r) => r.error?.message.includes("quota_exceeded"))).toHaveLength(1);
  });

  test("recusa projeto de outro usuário no create_upload", async () => {
    const a = await createTestUser();
    const b = await createTestUser();
    const projectA = await createProject(a);
    const { error } = await createUpload(b, 100, projectA.id);
    expect(error?.message).toContain("project_not_found");
  });
});

describe("isolamento entre usuários (RLS)", () => {
  let a: TestUser;
  let b: TestUser;
  let trackA: { id: string };
  let projectA: { id: string };

  beforeAll(async () => {
    a = await createTestUser();
    b = await createTestUser();
    projectA = await createProject(a);
    trackA = (await createUpload(a, 100, projectA.id)).data;
  });

  test("B não vê as faixas nem os projetos de A", async () => {
    const db = userClient(b.accessToken);
    expect((await db.from("tracks").select().eq("id", trackA.id)).data).toEqual([]);
    expect((await db.from("projects").select().eq("id", projectA.id)).data).toEqual([]);
  });

  test("B não altera nem apaga as faixas e projetos de A", async () => {
    const db = userClient(b.accessToken);
    expect((await db.from("tracks").update({ title: "hack" }).eq("id", trackA.id).select()).data).toEqual([]);
    expect((await db.from("tracks").delete().eq("id", trackA.id).select()).error).not.toBeNull();
    expect((await db.from("projects").delete().eq("id", projectA.id).select()).data).toEqual([]);
    const { data } = await adminClient().from("tracks").select("title").eq("id", trackA.id).single();
    expect(data?.title).toBe("beat");
  });

  test("B não coloca a própria faixa dentro do projeto de A", async () => {
    const trackB = (await createUpload(b, 10)).data;
    const { error } = await userClient(b.accessToken)
      .from("tracks")
      .update({ project_id: projectA.id })
      .eq("id", trackB.id)
      .select();
    expect(error).not.toBeNull();
  });

  test("A não altera status, limite de espaço nem insere faixas direto", async () => {
    const db = userClient(a.accessToken);
    expect((await db.from("tracks").update({ status: "ready" }).eq("id", trackA.id)).error?.code).toBe("42501");
    expect((await db.from("profiles").update({ storage_limit_bytes: 1e12 }).eq("id", a.id)).error?.code).toBe("42501");
    const insert = await db.from("tracks").insert({
      user_id: a.id,
      title: "x",
      original_key: "k",
      original_ext: "wav",
      original_size_bytes: 1,
    });
    expect(insert.error?.code).toBe("42501");
  });

  test("A não apaga faixa direto pelo banco (a exclusão passa pela API, que apaga os arquivos)", async () => {
    const track = (await createUpload(a, 10)).data;
    const { error } = await userClient(a.accessToken).from("tracks").delete().eq("id", track.id);
    expect(error?.code).toBe("42501");
    const { data } = await adminClient().from("tracks").select("id").eq("id", track.id);
    expect(data).toHaveLength(1);
  });

  test("finalize_upload recusa tamanho real acima do limite e aceita dentro dele", async () => {
    const u = await createTestUser();
    await setStorageLimit(u.id, 150);
    const track = (await createUpload(u, 100)).data;
    const db = userClient(u.accessToken);
    const over = await db.rpc("finalize_upload", { p_track_id: track.id, p_real_size: 200 });
    expect(over.error?.message).toContain("quota_exceeded");
    const ok = await db.rpc("finalize_upload", { p_track_id: track.id, p_real_size: 120 });
    expect(ok.error).toBeNull();
    expect(ok.data).toMatchObject({ status: "processing", original_size_bytes: 120 });
    const again = await db.rpc("finalize_upload", { p_track_id: track.id, p_real_size: 120 });
    expect(again.error?.message).toContain("invalid_state");
  });

  test("finalize_upload não mexe na faixa de outro usuário", async () => {
    const track = (await createUpload(a, 10)).data;
    const { error } = await userClient(b.accessToken).rpc("finalize_upload", { p_track_id: track.id, p_real_size: 10 });
    expect(error?.message).toContain("invalid_state");
  });

  test("A não cria link para faixa de B", async () => {
    const trackB = (await createUpload(b, 10)).data;
    const { error } = await userClient(a.accessToken)
      .from("share_links")
      .insert({ token: generateShareToken(), track_id: trackB.id });
    expect(error).not.toBeNull();
  });

  test("um link por faixa", async () => {
    const db = userClient(a.accessToken);
    expect((await db.from("share_links").insert({ token: generateShareToken(), track_id: trackA.id })).error).toBeNull();
    const second = await db.from("share_links").insert({ token: generateShareToken(), track_id: trackA.id });
    expect(second.error?.code).toBe("23505");
  });

  test("apagar projeto deixa as faixas sem projeto", async () => {
    const db = userClient(a.accessToken);
    const project = await createProject(a, "Temporário");
    const track = (await createUpload(a, 10, project.id)).data;
    expect((await db.from("projects").delete().eq("id", project.id)).error).toBeNull();
    const { data } = await db.from("tracks").select("project_id").eq("id", track.id).single();
    expect(data?.project_id).toBeNull();
  });
});
