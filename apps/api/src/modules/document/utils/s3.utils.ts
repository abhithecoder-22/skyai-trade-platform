import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { config } from "../../../config";

let client: S3Client | null = null;

function getClient(): S3Client {
  if (!config.aws.s3Bucket || !config.aws.accessKeyId || !config.aws.secretAccessKey) {
    throw new Error("AWS S3 is not configured (AWS_S3_BUCKET / AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY missing)");
  }
  if (!client) {
    client = new S3Client({
      region: config.aws.region,
      credentials: { accessKeyId: config.aws.accessKeyId, secretAccessKey: config.aws.secretAccessKey },
    });
  }
  return client;
}

export class S3Utils {
  /** Uploads a buffer to S3 under a private "documents/" prefix and returns a stable object key
   *  (not a public URL — documents are sensitive; fetch them via a signed URL or the API, not directly). */
  static async uploadPrivate(key: string, body: Buffer, contentType: string): Promise<string> {
    const s3 = getClient();
    await s3.send(
      new PutObjectCommand({
        Bucket: config.aws.s3Bucket,
        Key: key,
        Body: body,
        ContentType: contentType,
      })
    );
    return key;
  }

  /** Short-lived (10 min) signed URL so a private document can be downloaded without making the bucket public. */
  static async getSignedDownloadUrl(key: string, expiresInSeconds = 600): Promise<string> {
    const s3 = getClient();
    const command = new GetObjectCommand({ Bucket: config.aws.s3Bucket, Key: key });
    return getSignedUrl(s3, command, { expiresIn: expiresInSeconds });
  }

  /** Signed PUT URL so the browser can upload a file (e.g. a product image)
   *  directly to S3 without the file ever passing through our API server —
   *  the bucket has ACLs disabled (bucket-owner-enforced) and no public-read
   *  policy, so objects stay private; reads go back through
   *  getSignedDownloadUrl, resolved fresh whenever a product is fetched. */
  static async getSignedUploadUrl(key: string, contentType: string, expiresInSeconds = 300): Promise<string> {
    const s3 = getClient();
    const command = new PutObjectCommand({ Bucket: config.aws.s3Bucket, Key: key, ContentType: contentType });
    return getSignedUrl(s3, command, { expiresIn: expiresInSeconds });
  }
}
