// Cria o bucket local (RustFS) e libera CORS para o navegador enviar e tocar arquivos.
// Uso: node scripts/setup-bucket.mjs  (lê .env.local)
import { CreateBucketCommand, HeadBucketCommand, PutBucketCorsCommand, S3Client } from "@aws-sdk/client-s3";

process.loadEnvFile(".env.local");
const s3 = new S3Client({
  region: "auto",
  endpoint: process.env.R2_ENDPOINT,
  forcePathStyle: true,
  credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY },
});
const Bucket = process.env.R2_BUCKET;

try {
  await s3.send(new HeadBucketCommand({ Bucket }));
} catch {
  await s3.send(new CreateBucketCommand({ Bucket }));
}
await s3.send(
  new PutBucketCorsCommand({
    Bucket,
    CORSConfiguration: {
      CORSRules: [
        {
          AllowedOrigins: [process.env.NEXT_PUBLIC_SITE_URL],
          AllowedMethods: ["PUT", "GET", "HEAD"],
          AllowedHeaders: ["content-type", "range"],
          ExposeHeaders: ["content-length", "content-range", "etag"],
          MaxAgeSeconds: 3600,
        },
      ],
    },
  }),
);
console.log(`Bucket ${Bucket} pronto, com CORS para ${process.env.NEXT_PUBLIC_SITE_URL}.`);
