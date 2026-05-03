# Civia AWS Migration - Complete Setup Guide

## Project Structure

```
civia/
├── backend/                       # Node/Express API (EC2-hosted)
│   ├── src/
│   │   ├── index.ts              # Main server + route handlers
│   │   ├── config.ts             # Configuration from env vars
│   │   ├── db.ts                 # DynamoDB client + operations
│   │   ├── s3Service.ts          # S3 pre-signed URLs
│   │   └── scripts/
│   │       └── migrateFirestoreToDynamo.ts  # Data migration script
│   ├── package.json
│   └── tsconfig.json
│
├── src/
│   ├── utils/
│   │   ├── firebase.ts           # (Original, can be kept as reference)
│   │   └── aws.ts                # 🆕 AWS shim - drop-in replacement
│   ├── components/               # (No changes - use aws.ts instead of firebase.ts)
│   ├── hooks/                    # (Update imports to use aws.ts)
│   ├── pages/                    # (Update imports to use aws.ts)
│   └── ...
│
├── .env.example.aws              # 🆕 AWS environment template
├── RUNBOOK_FIREBASE_TO_AWS.md    # 🆕 Detailed migration steps
└── AWS_SETUP.md                  # 🆕 This file
```

## Pre-Migration Checklist

- [ ] AWS account created with billing enabled
- [ ] AWS CLI installed and configured (`aws configure`)
- [ ] gcloud SDK installed (for Firestore export)
- [ ] Node.js 18+ installed
- [ ] EC2 instance provisioned and configured
- [ ] S3 bucket created (`my-civia-bucket`)
- [ ] DynamoDB selected as database choice

## Step 1: Create AWS Resources

### 1.1 Create S3 bucket

```bash
aws s3 mb s3://my-civia-bucket --region us-east-1
```

### 1.2 Create IAM role for EC2/backend

Create a file `ec2-trust-policy.json`:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Service": "ec2.amazonaws.com"
      },
      "Action": "sts:AssumeRole"
    }
  ]
}
```

```bash
aws iam create-role \
  --role-name CiviaBackendRole \
  --assume-role-policy-document file://ec2-trust-policy.json

# Attach inline policy for S3 and DynamoDB access
aws iam put-role-policy \
  --role-name CiviaBackendRole \
  --policy-name CiviaBackendPolicy \
  --policy-document file://iam-policy.json  # See below
```

Create `iam-policy.json`:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:GetObject",
        "s3:PutObject",
        "s3:ListBucket"
      ],
      "Resource": [
        "arn:aws:s3:::my-civia-bucket",
        "arn:aws:s3:::my-civia-bucket/*"
      ]
    },
    {
      "Effect": "Allow",
      "Action": [
        "dynamodb:GetItem",
        "dynamodb:PutItem",
        "dynamodb:UpdateItem",
        "dynamodb:Query",
        "dynamodb:Scan",
        "dynamodb:BatchWriteItem"
      ],
      "Resource": [
        "arn:aws:dynamodb:us-east-1:ACCOUNT_ID:table/Reports",
        "arn:aws:dynamodb:us-east-1:ACCOUNT_ID:table/Users",
        "arn:aws:dynamodb:us-east-1:ACCOUNT_ID:table/Reports/index/*",
        "arn:aws:dynamodb:us-east-1:ACCOUNT_ID:table/Users/index/*"
      ]
    }
  ]
}
```

## Step 2: Export Firebase Data

### 2.1 Export Firestore

```bash
gcloud auth login
gcloud config set project YOUR_FIREBASE_PROJECT_ID

# Create GCS bucket
gsutil mb -l us-central1 gs://my-firebase-export-bucket

# Export Firestore
gcloud firestore export gs://my-firebase-export-bucket/firestore-export
```

### 2.2 Convert Firestore export to JSON

Firestore exports are in a special format. Create a script to convert them:

```bash
# Download export from GCS
gsutil -m cp -r gs://my-firebase-export-bucket/firestore-export ./firestore-export

# The export contains metadata and collection files
# You'll need to parse them and convert to simple JSON
```

### 2.3 Transfer to S3

```bash
aws s3 cp firestore-export s3://my-civia-bucket/exports/ --recursive
```

### 2.4 Export Firebase Storage images

```bash
# Sync GCS bucket to local
gsutil -m rsync -r gs://your-firebase-storage-bucket ./storage-export

# Upload to S3
aws s3 sync ./storage-export s3://my-civia-bucket/reports/ --recursive
```

## Step 3: Setup Backend on EC2

### 3.1 Connect to EC2 instance

```bash
ssh -i your-key.pem ec2-user@YOUR_EC2_IP
```

### 3.2 Install dependencies

```bash
# Update system
sudo yum update -y

# Install Node.js
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo yum install -y nodejs

# Install Git
sudo yum install -y git
```

### 3.3 Clone and setup backend

```bash
cd /opt
sudo git clone https://github.com/YOUR_REPO/civia.git
cd civia/backend

# Install node deps
npm install

# Create .env file
sudo nano .env
```

Fill in `.env` with:

```
PORT=3000
NODE_ENV=production
CORS_ORIGIN=https://your-frontend-domain.com

AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=xxxxx
AWS_SECRET_ACCESS_KEY=xxxxx

S3_BUCKET=my-civia-bucket
DYNAMODB_REPORTS_TABLE=Reports
DYNAMODB_USERS_TABLE=Users
```

### 3.4 Build and run backend

```bash
npm run build

# Run with PM2 (recommended for production)
sudo npm install -g pm2
pm2 start dist/index.js --name civia-backend
pm2 startup
pm2 save
```

### 3.5 Setup reverse proxy (nginx)

```bash
sudo yum install -y nginx

# Create nginx config
sudo nano /etc/nginx/conf.d/civia.conf
```

```nginx
upstream backend {
  server 127.0.0.1:3000;
}

server {
  listen 80;
  server_name YOUR_DOMAIN;

  location / {
    proxy_pass http://backend;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
```

```bash
sudo systemctl start nginx
sudo systemctl enable nginx
```

## Step 4: Setup DynamoDB

### 4.1 Create tables

```bash
npm run migrate:dynamodb
```

This will create `Reports` and `Users` tables with proper indexes.

### 4.2 Import data

First, convert your Firestore export to JSON array format:

```bash
npm run migrate:dynamodb ./reports.json
```

## Step 5: Update Frontend

### 5.1 Update imports

Find all files importing from `firebase.ts`:

```bash
# Find all imports
grep -r "from.*firebase" src/
```

Update them to import from `aws.ts` instead:

```typescript
// Before
import { reportService } from '../utils/firebase';

// After
import { reportService } from '../utils/aws';
```

Or update the import in each file:

```bash
# src/hooks/useRealTimeAlerts.ts
# src/hooks/useReports.ts
# src/components/AlertCard.tsx
# src/pages/Alerts.tsx
# src/pages/Report.tsx
# src/utils/sampleZoneData.ts
```

### 5.2 Install AWS SDK and axios

```bash
cd civia/
npm install @aws-sdk/client-s3 axios
```

### 5.3 Configure environment

Create `.env`:

```
VITE_API_URL=http://YOUR_DOMAIN/api
VITE_AWS_REGION=us-east-1
VITE_S3_BUCKET=my-civia-bucket
```

### 5.4 Build and deploy frontend

```bash
npm run build

# Deploy to S3 + CloudFront (optional)
aws s3 sync dist/ s3://my-civia-frontend-bucket/ --delete
```

## Step 6: Testing

### 6.1 Test backend endpoints

```bash
# Health check
curl http://YOUR_DOMAIN/health

# Create report (needs auth token)
curl -X POST http://YOUR_DOMAIN/api/reports \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "Traffic",
    "description": "Test report",
    "location": "Main St",
    "urgency": "high",
    "coordinates": { "lat": 40.7128, "lng": -74.0060 }
  }'
```

### 6.2 Test S3 upload

```bash
# Get presigned URL
curl -X POST http://YOUR_DOMAIN/api/presign-upload \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "reportId": "test123",
    "filename": "test.jpg",
    "contentType": "image/jpeg"
  }'

# Upload using presigned URL
curl -X PUT PRESIGNED_URL \
  -H "Content-Type: image/jpeg" \
  --data-binary @test.jpg
```

## Troubleshooting

### Backend won't start

Check logs:

```bash
pm2 logs civia-backend
```

Common issues:
- Missing env variables → check `.env`
- Wrong IAM permissions → verify EC2 role policy
- DynamoDB tables not created → run `npm run migrate:dynamodb`

### S3 upload fails

- Check S3 bucket name in env
- Verify IAM role has S3 permissions
- Check CORS settings on S3 bucket:

```bash
aws s3api put-bucket-cors --bucket my-civia-bucket --cors-configuration file://cors.json
```

Where `cors.json`:

```json
{
  "CORSRules": [
    {
      "AllowedOrigins": ["https://your-frontend-domain.com"],
      "AllowedMethods": ["GET", "PUT", "POST"],
      "AllowedHeaders": ["*"],
      "MaxAgeSeconds": 3000
    }
  ]
}
```

## Production Checklist

- [ ] Use HTTPS/TLS certificates (ACM)
- [ ] Enable CloudFront CDN for frontend
- [ ] Setup CloudWatch monitoring
- [ ] Configure RDS for backups (if using DynamoDB on-demand billing)
- [ ] Setup Route53 for DNS
- [ ] Enable VPC security groups with restricted access
- [ ] Configure auto-scaling for Lambda (if used)
- [ ] Setup automated backups for DynamoDB
- [ ] Use Secrets Manager for credentials instead of .env
- [ ] Setup CloudTrail for audit logging

## Next Steps

1. Follow the steps above in order
2. Test each component before moving to the next
3. Run E2E tests
4. Monitor logs for errors
5. Gradually migrate users
6. Keep Firebase project as fallback until confident
7. Archive and remove Firebase when fully migrated

For detailed data migration, see `RUNBOOK_FIREBASE_TO_AWS.md`.
