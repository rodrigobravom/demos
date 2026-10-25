import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import {
  CopyObjectCommand,
  DeleteObjectsCommand,
  GetObjectCommand,
  HeadObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

let client: S3Client | null = null;

function s3(): S3Client {
  client ??= new S3Client({
    region: "auto",
    endpoint: process.env.R2_ENDPOINT || `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    forcePathStyle: true,
    // Checksums automáticos do SDK entram na URL pré-assinada e o upload do navegador não os envia.
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID!,
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
    },
  });
  return client;
}

const bucket = () => process.env.R2_BUCKET!;

export const storageKeys = {
  // O navegador envia para cá; o servidor confere e copia para originals/.
  staging: (userId: string, trackId: string, ext: string) => `uploads/${userId}/${trackId}.${ext}`,
  original: (userId: string, trackId: string, ext: string) => `originals/${userId}/${trackId}.${ext}`,
  preview: (userId: string, trackId: string) => `previews/${userId}/${trackId}.mp3`,
};

export function presignPut(key: string, contentType: string, expiresIn: number): Promise<string> {
  return getSignedUrl(s3(), new PutObjectCommand({ Bucket: bucket(), Key: key, ContentType: contentType }), {
    expiresIn,
  });
}

export function presignGet(
  key: string,
  expiresIn: number,
  opts?: { contentDisposition?: string },
): Promise<string> {
  const command = new GetObjectCommand({
    Bucket: bucket(),
    Key: key,
    ResponseContentDisposition: opts?.contentDisposition,
  });
  return getSignedUrl(s3(), command, { expiresIn });
}

export async function headObject(key: string): Promise<{ size: number; etag: string } | null> {
  try {
    const res = await s3().send(new HeadObjectCommand({ Bucket: bucket(), Key: key }));
    return { size: res.ContentLength ?? 0, etag: res.ETag ?? "" };
  } catch (error) {
    const status = (error as { $metadata?: { httpStatusCode?: number } }).$metadata?.httpStatusCode;
    if (status === 404) return null;
    throw error;
  }
}

export async function putFile(key: string, filePath: string, contentType: string): Promise<void> {
  const { size } = await stat(filePath);
  await s3().send(
    new PutObjectCommand({
      Bucket: bucket(),
      Key: key,
      Body: createReadStream(filePath),
      ContentLength: size,
      ContentType: contentType,
    }),
  );
}

// Cópia dentro do bucket. Com ifMatch, só copia se o arquivo for exatamente o que foi conferido.
export async function copyObject(from: string, to: string, ifMatch?: string): Promise<void> {
  await s3().send(
    new CopyObjectCommand({
      Bucket: bucket(),
      CopySource: `${bucket()}/${from.split("/").map(encodeURIComponent).join("/")}`,
      Key: to,
      CopySourceIfMatch: ifMatch || undefined,
    }),
  );
}

export async function deleteObjects(keys: string[]): Promise<void> {
  // DeleteObjects aceita até 1000 chaves por chamada e ignora as que não existem.
  for (let i = 0; i < keys.length; i += 1000) {
    const batch = keys.slice(i, i + 1000);
    if (batch.length === 0) continue;
    await s3().send(
      new DeleteObjectsCommand({
        Bucket: bucket(),
        Delete: { Objects: batch.map((Key) => ({ Key })), Quiet: true },
      }),
    );
  }
}

export async function deletePrefix(prefix: string): Promise<void> {
  let ContinuationToken: string | undefined;
  do {
    const page = await s3().send(new ListObjectsV2Command({ Bucket: bucket(), Prefix: prefix, ContinuationToken }));
    await deleteObjects((page.Contents ?? []).map((o) => o.Key!).filter(Boolean));
    ContinuationToken = page.IsTruncated ? page.NextContinuationToken : undefined;
  } while (ContinuationToken);
}

export async function deleteOlderThan(prefix: string, cutoff: Date): Promise<number> {
  let removed = 0;
  let ContinuationToken: string | undefined;
  do {
    const page = await s3().send(new ListObjectsV2Command({ Bucket: bucket(), Prefix: prefix, ContinuationToken }));
    const old = (page.Contents ?? []).filter((o) => o.Key && o.LastModified && o.LastModified < cutoff);
    await deleteObjects(old.map((o) => o.Key!));
    removed += old.length;
    ContinuationToken = page.IsTruncated ? page.NextContinuationToken : undefined;
  } while (ContinuationToken);
  return removed;
}
