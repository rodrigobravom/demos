import { describe, expect, test } from "vitest";
import { GET as listTracks } from "@/app/api/tracks/route";
import { DELETE as deleteTrack, PATCH as patchTrack } from "@/app/api/tracks/[id]/route";
import { GET as play } from "@/app/api/tracks/[id]/play/route";
import { GET as download } from "@/app/api/tracks/[id]/download/route";
import { GET as listProjects, POST as createProject } from "@/app/api/projects/route";
import { DELETE as deleteProject, PATCH as patchProject } from "@/app/api/projects/[id]/route";
import { POST as reorder } from "@/app/api/projects/[id]/reorder/route";
import { headObject, presignPut, storageKeys } from "@/lib/storage/r2";
import { authed, ctx } from "../helpers/api";
import { seedProject, seedTrack } from "../helpers/seed";
import { createTestUser, type TestUser } from "../helpers/users";

const patch = (user: TestUser, id: string, data: unknown) =>
  patchTrack(authed(`/api/tracks/${id}`, user.accessToken, { method: "PATCH", body: JSON.stringify(data) }), ctx({ id }));

async function titles(user: TestUser, query = "") {
  const res = await listTracks(authed(`/api/tracks${query}`, user.accessToken));
  return ((await res.json()).tracks as { title: string }[]).map((t) => t.title);
}

describe("faixas", () => {
  test("busca por título", async () => {
    const u = await createTestUser();
    await seedTrack(u, { title: "beat" });
    await seedTrack(u, { title: "voz" });
    expect(await titles(u, "?q=bea")).toEqual(["beat"]);
  });

  test("mover para um projeto coloca a faixa no fim", async () => {
    const u = await createTestUser();
    const p = await seedProject(u);
    await seedTrack(u, { title: "a", projectId: p.id, position: 0 });
    await seedTrack(u, { title: "b", projectId: p.id, position: 1 });
    const beat = await seedTrack(u, { title: "beat" });
    const res = await patch(u, beat.id, { projectId: p.id });
    expect(res.status).toBe(200);
    expect((await res.json()).track).toMatchObject({ projectId: p.id, position: 2 });
  });

  test("título vazio dá 400 invalid_title", async () => {
    const u = await createTestUser();
    const t = await seedTrack(u);
    const res = await patch(u, t.id, { title: "   " });
    expect(res.status).toBe(400);
    expect((await res.json()).error.code).toBe("invalid_title");
  });

  test("renomear mantém acentos e emoji", async () => {
    const u = await createTestUser();
    const t = await seedTrack(u);
    const res = await patch(u, t.id, { title: "  Música nova 🎤 " });
    expect((await res.json()).track.title).toBe("Música nova 🎤");
  });

  test("excluir apaga original e versão leve", async () => {
    const u = await createTestUser();
    const t = await seedTrack(u);
    const res = await deleteTrack(authed(`/api/tracks/${t.id}`, u.accessToken, { method: "DELETE" }), ctx({ id: t.id }));
    expect(res.status).toBe(204);
    expect(await headObject(t.original_key)).toBeNull();
    expect(await headObject(t.preview_key!)).toBeNull();
    expect(await titles(u)).toEqual([]);
  });

  test("excluir durante a conversão também apaga o MP3 que acabou de ser gerado", async () => {
    const u = await createTestUser();
    const t = await seedTrack(u, { status: "processing" });
    const previewKey = storageKeys.preview(u.id, t.id);
    await fetch(await presignPut(previewKey, "audio/mpeg", 60), {
      method: "PUT",
      body: "mp3",
      headers: { "Content-Type": "audio/mpeg" },
    });
    const res = await deleteTrack(authed(`/api/tracks/${t.id}`, u.accessToken, { method: "DELETE" }), ctx({ id: t.id }));
    expect(res.status).toBe(204);
    expect(await headObject(previewKey)).toBeNull();
    expect(await headObject(t.original_key)).toBeNull();
  });

  test("tocar faixa em processamento usa o original", async () => {
    const u = await createTestUser();
    const t = await seedTrack(u, { status: "processing" });
    const res = await play(authed(`/api/tracks/${t.id}/play`, u.accessToken), ctx({ id: t.id }));
    expect(res.status).toBe(200);
    expect((await res.json()).url).toContain(t.original_key);
  });

  test("tocar faixa pronta usa a versão leve", async () => {
    const u = await createTestUser();
    const t = await seedTrack(u);
    const res = await play(authed(`/api/tracks/${t.id}/play`, u.accessToken), ctx({ id: t.id }));
    expect((await res.json()).url).toContain(t.preview_key);
  });

  test("baixar redireciona para o original com nome em UTF-8", async () => {
    const u = await createTestUser();
    const t = await seedTrack(u, { title: "Música" });
    const res = await download(authed(`/api/tracks/${t.id}/download`, u.accessToken), ctx({ id: t.id }));
    expect(res.status).toBe(302);
    const file = await fetch(res.headers.get("location")!);
    expect(file.headers.get("content-disposition")).toContain("filename*=UTF-8''M%C3%BAsica.wav");
  });

  test("B recebe 404 nas faixas de A", async () => {
    const a = await createTestUser();
    const b = await createTestUser();
    const t = await seedTrack(a);
    const c = ctx({ id: t.id });
    expect((await patch(b, t.id, { title: "x" })).status).toBe(404);
    expect((await deleteTrack(authed(`/api/tracks/${t.id}`, b.accessToken, { method: "DELETE" }), c)).status).toBe(404);
    expect((await play(authed(`/api/tracks/${t.id}/play`, b.accessToken), c)).status).toBe(404);
    expect((await download(authed(`/api/tracks/${t.id}/download`, b.accessToken), c)).status).toBe(404);
    expect(await headObject(t.original_key)).not.toBeNull();
  });
});

describe("projetos", () => {
  test("criar, listar com contagem e renomear", async () => {
    const u = await createTestUser();
    const created = await createProject(
      authed("/api/projects", u.accessToken, { method: "POST", body: JSON.stringify({ name: " Álbum 1 " }) }),
    );
    expect(created.status).toBe(201);
    const { project } = await created.json();
    expect(project).toMatchObject({ name: "Álbum 1", trackCount: 0 });
    await seedTrack(u, { projectId: project.id });
    const list = await (await listProjects(authed("/api/projects", u.accessToken))).json();
    expect(list.projects).toEqual([expect.objectContaining({ id: project.id, trackCount: 1 })]);
    const renamed = await patchProject(
      authed(`/api/projects/${project.id}`, u.accessToken, { method: "PATCH", body: JSON.stringify({ name: "EP" }) }),
      ctx({ id: project.id }),
    );
    expect((await renamed.json()).project.name).toBe("EP");
  });

  test("nome vazio dá 400 invalid_name", async () => {
    const u = await createTestUser();
    const res = await createProject(
      authed("/api/projects", u.accessToken, { method: "POST", body: JSON.stringify({ name: "" }) }),
    );
    expect(res.status).toBe(400);
    expect((await res.json()).error.code).toBe("invalid_name");
  });

  test("reordenar inverte a ordem; conjunto diferente dá 400", async () => {
    const u = await createTestUser();
    const p = await seedProject(u);
    const t1 = await seedTrack(u, { title: "um", projectId: p.id, position: 0 });
    const t2 = await seedTrack(u, { title: "dois", projectId: p.id, position: 1 });
    const send = (ids: string[]) =>
      reorder(
        authed(`/api/projects/${p.id}/reorder`, u.accessToken, { method: "POST", body: JSON.stringify({ trackIds: ids }) }),
        ctx({ id: p.id }),
      );
    expect((await send([t2.id, t1.id])).status).toBe(204);
    expect(await titles(u, `?projectId=${p.id}`)).toEqual(["dois", "um"]);
    const bad = await send([t2.id]);
    expect(bad.status).toBe(400);
    expect((await bad.json()).error.code).toBe("invalid_order");
  });

  test("excluir projeto mantém as faixas, sem projeto", async () => {
    const u = await createTestUser();
    const p = await seedProject(u);
    await seedTrack(u, { title: "fica", projectId: p.id });
    const res = await deleteProject(authed(`/api/projects/${p.id}`, u.accessToken, { method: "DELETE" }), ctx({ id: p.id }));
    expect(res.status).toBe(204);
    expect(await titles(u, "?projectId=none")).toEqual(["fica"]);
  });

  test("B recebe 404 nos projetos de A", async () => {
    const a = await createTestUser();
    const b = await createTestUser();
    const p = await seedProject(a);
    const c = ctx({ id: p.id });
    expect((await deleteProject(authed(`/api/projects/${p.id}`, b.accessToken, { method: "DELETE" }), c)).status).toBe(404);
    expect(
      (await patchProject(authed(`/api/projects/${p.id}`, b.accessToken, { method: "PATCH", body: JSON.stringify({ name: "x" }) }), c)).status,
    ).toBe(404);
  });
});
