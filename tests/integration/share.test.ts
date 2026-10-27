import { describe, expect, test } from "vitest";
import { POST as createLink } from "@/app/api/share-links/route";
import { PATCH as patchLink } from "@/app/api/share-links/[id]/route";
import { GET as publicPlay } from "@/app/api/s/[token]/play/[trackId]/route";
import { GET as publicDownload } from "@/app/api/s/[token]/download/[trackId]/route";
import { DELETE as deleteTrack } from "@/app/api/tracks/[id]/route";
import { nameSeed } from "@/lib/cover";
import { getSharedItem } from "@/lib/share/server";
import { authed, ctx } from "../helpers/api";
import { seedProject, seedTrack } from "../helpers/seed";
import { adminClient, createTestUser, type TestUser } from "../helpers/users";

async function share(user: TestUser, target: { trackId: string } | { projectId: string }) {
  const res = await createLink(authed("/api/share-links", user.accessToken, { method: "POST", body: JSON.stringify(target) }));
  return { res, link: (await res.json()).link };
}

function update(user: TestUser, id: string, data: unknown) {
  return patchLink(authed(`/api/share-links/${id}`, user.accessToken, { method: "PATCH", body: JSON.stringify(data) }), ctx({ id }));
}

const anon = (path: string) => new Request(`http://localhost:3000${path}`);
const playPublic = (token: string, trackId: string) =>
  publicPlay(anon(`/api/s/${token}/play/${trackId}`), ctx({ token, trackId }));
const downloadPublic = (token: string, trackId: string) =>
  publicDownload(anon(`/api/s/${token}/download/${trackId}`), ctx({ token, trackId }));

describe("links de faixa", () => {
  test("compartilhar duas vezes devolve o mesmo link, sem download e ativo", async () => {
    const u = await createTestUser();
    const t = await seedTrack(u);
    const first = await share(u, { trackId: t.id });
    const second = await share(u, { trackId: t.id });
    expect(first.res.status).toBe(200);
    expect(second.link.token).toBe(first.link.token);
    expect(first.link).toMatchObject({ allowDownload: false, isActive: true, trackId: t.id });
    expect(first.link.url).toBe(`${process.env.NEXT_PUBLIC_SITE_URL}/s/${first.link.token}`);
  });

  test("toca sem login; download bloqueado até o dono liberar", async () => {
    const u = await createTestUser();
    const t = await seedTrack(u, { title: "Música" });
    const { link } = await share(u, { trackId: t.id });
    expect((await playPublic(link.token, t.id)).status).toBe(200);
    expect((await downloadPublic(link.token, t.id)).status).toBe(403);

    await update(u, link.id, { allowDownload: true });
    const res = await downloadPublic(link.token, t.id);
    expect(res.status).toBe(302);
    const file = await fetch(res.headers.get("location")!);
    expect(file.headers.get("content-disposition")).toContain("filename*=UTF-8''M%C3%BAsica.wav");
  });

  test("link desativado para tudo", async () => {
    const u = await createTestUser();
    const t = await seedTrack(u);
    const { link } = await share(u, { trackId: t.id });
    await update(u, link.id, { allowDownload: true });
    const res = await update(u, link.id, { isActive: false });
    expect((await res.json()).link.isActive).toBe(false);
    expect((await playPublic(link.token, t.id)).status).toBe(404);
    expect((await downloadPublic(link.token, t.id)).status).toBe(403);
    expect(await getSharedItem(link.token)).toBeNull();
  });
});

describe("links de projeto", () => {
  test("faixa fora do projeto não toca pelo link do projeto", async () => {
    const u = await createTestUser();
    const p = await seedProject(u);
    await seedTrack(u, { projectId: p.id });
    const outside = await seedTrack(u);
    const { link } = await share(u, { projectId: p.id });
    expect((await playPublic(link.token, outside.id)).status).toBe(404);
  });

  test("só faixas prontas, na ordem do projeto", async () => {
    const u = await createTestUser();
    const p = await seedProject(u, "EP");
    await seedTrack(u, { title: "dois", projectId: p.id, position: 1 });
    await seedTrack(u, { title: "um", projectId: p.id, position: 0 });
    await seedTrack(u, { title: "processando", projectId: p.id, position: 2, status: "processing" });
    const { link } = await share(u, { projectId: p.id });
    const item = await getSharedItem(link.token);
    expect(item).toMatchObject({ kind: "project", title: "EP" });
    expect(item!.tracks.map((t) => t.title)).toEqual(["um", "dois"]);
  });

  test("faixa excluída depois de compartilhada: 404/403 nela, as outras continuam tocando", async () => {
    const u = await createTestUser();
    const p = await seedProject(u);
    const f1 = await seedTrack(u, { title: "f1", projectId: p.id, position: 0 });
    const f2 = await seedTrack(u, { title: "f2", projectId: p.id, position: 1 });
    const { link } = await share(u, { projectId: p.id });
    await update(u, link.id, { allowDownload: true });
    await deleteTrack(authed(`/api/tracks/${f1.id}`, u.accessToken, { method: "DELETE" }), ctx({ id: f1.id }));
    expect((await playPublic(link.token, f1.id)).status).toBe(404);
    expect((await downloadPublic(link.token, f1.id)).status).toBe(403);
    expect((await playPublic(link.token, f2.id)).status).toBe(200);
  });
});

describe("isolamento", () => {
  test("B não cria link para a faixa de A nem altera o link de A", async () => {
    const a = await createTestUser();
    const b = await createTestUser();
    const t = await seedTrack(a);
    expect((await share(b, { trackId: t.id })).res.status).toBe(404);
    const { link } = await share(a, { trackId: t.id });
    expect((await update(b, link.id, { allowDownload: true })).status).toBe(404);
    expect((await downloadPublic(link.token, t.id)).status).toBe(403);
  });

  test("token inexistente dá 404 para tocar", async () => {
    const u = await createTestUser();
    const t = await seedTrack(u);
    expect((await playPublic("x".repeat(22), t.id)).status).toBe(404);
  });
});

describe("arte no link compartilhado", () => {
  const setSeed = async (projectId: string, seed: number) => {
    const { error } = await adminClient().from("projects").update({ cover_seed: seed }).eq("id", projectId);
    if (error) throw error;
  };

  test("link de projeto traz a arte do projeto", async () => {
    const u = await createTestUser();
    const p = await seedProject(u, "Verão 2026");
    await setSeed(p.id, 77);
    const { link } = await share(u, { projectId: p.id });
    expect((await getSharedItem(link.token))!.cover).toEqual({ name: "Verão 2026", seed: 77 });
  });

  // A arte é a do álbum, mas o nome escrito é o da faixa: o nome do projeto nunca sai num link de faixa.
  test("link de faixa usa a arte do projeto da faixa, sem mostrar o nome do projeto", async () => {
    const u = await createTestUser();
    const p = await seedProject(u, "Álbum p/ gravadora X");
    await setSeed(p.id, 5);
    const t = await seedTrack(u, { title: "Voz guia", projectId: p.id });
    const item = await getSharedItem((await share(u, { trackId: t.id })).link.token);
    expect(item!.cover).toEqual({ name: "Voz guia", seed: 5 });
    expect(JSON.stringify(item)).not.toContain("gravadora");

    // Projeto sem arte escolhida: a semente é a do nome do projeto, então a arte é a mesma da capa dele.
    const q = await seedProject(u, "Rejeitadas");
    const r = await seedTrack(u, { title: "Ponte v3", projectId: q.id });
    const other = await getSharedItem((await share(u, { trackId: r.id })).link.token);
    expect(other!.cover).toEqual({ name: "Ponte v3", seed: nameSeed("Rejeitadas") });
    expect(JSON.stringify(other)).not.toContain("Rejeitadas");
  });

  test("faixa sem projeto usa a arte do título", async () => {
    const u = await createTestUser();
    const solta = await seedTrack(u, { title: "Solta" });
    expect((await getSharedItem((await share(u, { trackId: solta.id })).link.token))!.cover).toEqual({ name: "Solta", seed: null });

    // Projeto apagado depois: a faixa fica sem projeto e o link passa para a arte do título.
    const p = await seedProject(u, "Apagado");
    await setSeed(p.id, 3);
    const t = await seedTrack(u, { title: "Órfã", projectId: p.id });
    const { link } = await share(u, { trackId: t.id });
    await adminClient().from("projects").delete().eq("id", p.id);
    expect((await getSharedItem(link.token))!.cover).toEqual({ name: "Órfã", seed: null });
  });
});
