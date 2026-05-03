import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { config } from './config';

const s3 = new S3Client({ region: config.AWS_REGION });

export const s3Service = {
  async getPresignedUploadUrl(reportId: string, filename: string, contentType: string): Promise<{ url: string; key: string }> {
    const key = `reports/${reportId}/${Date.now()}_${filename}`;
    const command = new PutObjectCommand({
      Bucket: config.S3_BUCKET,
      Key: key,
      ContentType: contentType
    });
    const url = await getSignedUrl(s3, command, { expiresIn: 60 * 5 }); // 5 min expiry
    return { url, key };
  },

  async getPresignedDownloadUrl(key: string): Promise<string> {
    const command = new GetObjectCommand({
      Bucket: config.S3_BUCKET,
      Key: key
    });
    return await getSignedUrl(s3, command, { expiresIn: 60 * 60 * 24 }); // 24 hours
  }
};
