import dotenv from 'dotenv';
dotenv.config();

const defaultCorsOrigins = ['http://localhost:5173', 'http://localhost:3000'];
const corsOrigins = (process.env.CORS_ORIGIN || defaultCorsOrigins.join(','))
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

export const config = {
  PORT: process.env.PORT || 3000,
  AWS_REGION: process.env.AWS_REGION || 'us-east-1',
  S3_BUCKET: process.env.S3_BUCKET || '',
  DYNAMODB_REPORTS_TABLE: process.env.DYNAMODB_REPORTS_TABLE || 'Reports',
  DYNAMODB_USERS_TABLE: process.env.DYNAMODB_USERS_TABLE || 'Users',
  NODE_ENV: process.env.NODE_ENV || 'development',
  CORS_ORIGIN: corsOrigins,
  CORS_ORIGINS: corsOrigins
};

// Validate required env vars
const required = ['S3_BUCKET', 'AWS_REGION'];
for (const key of required) {
  if (!process.env[key]) {
    console.warn(`⚠️  Missing env var: ${key}`);
  }
}
