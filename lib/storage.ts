import "server-only";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

const endpoint = process.env.AWS_ENDPOINT_URL_S3;
const bucket = process.env.S3_BUCKET ?? "store-pub";

let client: S3Client | null = null;

function getClient() {
  if (!endpoint || !process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY) {
    throw new Error("Kredensial penyimpanan (AWS_*) belum diatur.");
  }
  client ??= new S3Client({
    region: process.env.AWS_REGION ?? "ap-southeast-1",
    endpoint,
    forcePathStyle: true,
    // Neon Object Storage rejects SDK-computed checksums on some requests.
    requestChecksumCalculation: "WHEN_REQUIRED",
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    },
  });
  return client;
}

export function publicUrl(key: string) {
  return `${endpoint}/${bucket}/${key}`;
}

export async function putPublicObject(key: string, body: Uint8Array, contentType: string) {
  await getClient().send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: body,
      ContentType: contentType,
      CacheControl: "public, max-age=31536000, immutable",
    }),
  );
  return publicUrl(key);
}
