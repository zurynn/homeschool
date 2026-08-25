import "server-only";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

// DigitalOcean Spaces is S3-compatible — same SDK, just a custom endpoint.
// All config comes from env vars per BUILD_PLAN.md's "never hardcode a
// provider" rule; there is no fallback default endpoint/bucket.
function getSpacesClient() {
  return new S3Client({
    endpoint: process.env.DO_SPACES_ENDPOINT,
    region: process.env.DO_SPACES_REGION ?? "us-east-1", // required by the SDK; DO Spaces ignores it
    credentials: {
      accessKeyId: process.env.DO_SPACES_KEY!,
      secretAccessKey: process.env.DO_SPACES_SECRET!,
    },
  });
}

export async function uploadCurriculumFile(
  buffer: Buffer,
  key: string,
  contentType: string,
): Promise<string> {
  const bucket = process.env.DO_SPACES_BUCKET;
  if (!bucket || !process.env.DO_SPACES_ENDPOINT) {
    throw new Error("DigitalOcean Spaces is not configured (DO_SPACES_* env vars missing).");
  }

  const client = getSpacesClient();
  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: buffer,
      ContentType: contentType,
      ACL: "private",
    }),
  );

  return `${process.env.DO_SPACES_ENDPOINT}/${bucket}/${key}`;
}
