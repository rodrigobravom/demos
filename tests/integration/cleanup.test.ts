import { expect, test } from "vitest";
import { GET as cron } from "@/app/api/cron/cleanup/route";
import { headObject, presignPut } from "@/lib/storage/r2";
import { cleanup } from "@/lib/tracks/cleanup";
import { seedTrack } from "../helpers/seed";
import { adminClient, createTestUser } from "../helpers/users";

const HOUR = 3600 * 1000;
const MINUTE = 60 * 1000;

test("remove envios abandonados há mais de 24 h e marca conversões travadas como falha", async () => {
  const u = await createTestUser();
  const now = new Date();
  const ago = (ms: number) => new Date(now.getTime() - ms);
  const oldUpload = await seedTrack(u, { status: "uploading", createdAt: ago(25 * HOUR) });
  const recentUpload = await seedTrack(u, { status: "uploading", createdAt: ago(1 * HOUR) });
  const stuck = await seedTrack(u, { status: "processing", updatedAt: ago(20 * MINUTE) });
  const recentProcessing = await seedTrack(u, { status: "processing", updatedAt: ago(5 * MINUTE) });

  const result = await cleanup(now);
  expect(result.removedUploads).toBeGreaterThanOrEqual(1);
  expect(result.failedProcessing).toBeGreaterThanOrEqual(1);

  const admin = adminClient();
  const status = async (id: string) =>
    (await admin.from("tracks").select("status, failure_reason").eq("id", id).maybeSingle()).data;
  expect(await status(oldUpload.id)).toBeNull();
  expect(await headObject(oldUpload.original_key)).toBeNull();
  expect((await status(recentUpload.id))?.status).toBe("uploading");
  expect(await status(stuck.id)).toEqual({ status: "failed", failure_reason: "processing_error" });
  expect((await status(recentProcessing.id))?.status).toBe("processing");
});

test("apaga envios temporários (uploads/) com mais de 24 h", async () => {
  const key = `uploads/${crypto.randomUUID()}/x.wav`;
  await fetch(await presignPut(key, "audio/wav", 60), { method: "PUT", body: "x", headers: { "Content-Type": "audio/wav" } });
  await cleanup(new Date());
  expect(await headObject(key)).not.toBeNull();
  const result = await cleanup(new Date(Date.now() + 25 * HOUR));
  expect(result.removedStaging).toBeGreaterThanOrEqual(1);
  expect(await headObject(key)).toBeNull();
});

test("rota do cron exige o segredo", async () => {
  expect((await cron(new Request("http://localhost:3000/api/cron/cleanup"))).status).toBe(401);
  const ok = await cron(
    new Request("http://localhost:3000/api/cron/cleanup", {
      headers: { Authorization: `Bearer ${process.env.CRON_SECRET}` },
    }),
  );
  expect(ok.status).toBe(200);
  expect(await ok.json()).toMatchObject({ removedUploads: expect.any(Number), failedProcessing: expect.any(Number) });
});
