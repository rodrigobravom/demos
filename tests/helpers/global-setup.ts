import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { CreateBucketCommand, HeadBucketCommand, S3Client } from "@aws-sdk/client-s3";

export default async function setup() {
  execFileSync("bash", ["tests/fixtures/make-fixtures.sh"], { stdio: "inherit" });
  if (!existsSync(".env.test")) {
    throw new Error("Rode scripts/dev-services.sh antes dos testes de integração.");
  }
  process.loadEnvFile(".env.test");
  const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/health`, {
    headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY! },
  }).catch(() => null);
  if (!res?.ok) throw new Error("Supabase local não está respondendo. Rode scripts/dev-services.sh.");

  const s3 = new S3Client({
    region: "auto",
    endpoint: process.env.R2_ENDPOINT,
    forcePathStyle: true,
    credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID!, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY! },
  });
  const Bucket = process.env.R2_BUCKET!;
  try {
    await s3.send(new HeadBucketCommand({ Bucket }));
  } catch {
    await s3.send(new CreateBucketCommand({ Bucket }));
  }
}
