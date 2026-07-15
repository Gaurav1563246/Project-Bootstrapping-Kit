import { Injectable, OnModuleInit } from '@nestjs/common';
import * as Minio from 'minio';

@Injectable()
export class MinioService implements OnModuleInit {
  private minioClient: Minio.Client;

  constructor() {
    this.minioClient = new Minio.Client({
      endPoint: 'localhost',
      port: 9000,
      useSSL: false,
      accessKey: 'minioadmin',
      secretKey: 'minioadmin',
    });
  }

  async onModuleInit() {
    const bucketName = 'miniodata';
    const exists = await this.minioClient.bucketExists(bucketName);
    if (!exists) {
      await this.minioClient.makeBucket(bucketName, 'us-east-1');
      // Set bucket policy for public read access so the UI download link works
      const policy = {
        Version: '2012-10-17',
        Statement: [
          {
            Action: ['s3:GetObject'],
            Effect: 'Allow',
            Principal: '*',
            Resource: [`arn:aws:s3:::${bucketName}/*`],
          },
        ],
      };
      await this.minioClient.setBucketPolicy(bucketName, JSON.stringify(policy));
    }
  }

  async uploadZip(fileName: string, stream: any): Promise<string> {
    await this.minioClient.putObject('miniodata', fileName, stream);
    return `http://localhost:9000/miniodata/${fileName}`;
  }
}
