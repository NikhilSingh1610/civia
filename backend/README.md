# Civia Backend - AWS Version

Node.js/Express API server hosted on EC2 for Civia incident reporting system.

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Create `.env`:

```bash
cp .env.example .env
```

Fill in your AWS credentials and Cognito details:

```
PORT=3000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173

AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=YOUR_KEY
AWS_SECRET_ACCESS_KEY=YOUR_SECRET

S3_BUCKET=my-civia-bucket
DYNAMODB_REPORTS_TABLE=Reports
DYNAMODB_USERS_TABLE=Users

COGNITO_REGION=us-east-1
COGNITO_USER_POOL_ID=us-east-1_xxxxxxxxx
```

### 3. Create DynamoDB tables

```bash
npm run migrate:dynamodb
```

### 4. Run locally

**Development:**

```bash
npm run dev
```

**Production:**

```bash
npm run build
npm start
```

## Project Structure

```
src/
├── index.ts              # Express app + route handlers
├── config.ts             # Environment configuration
├── db.ts                 # DynamoDB client + operations
├── auth.ts               # Cognito JWT middleware
├── s3Service.ts          # S3 pre-signed URLs
└── scripts/
    └── migrateFirestoreToDynamo.ts  # Data migration
```

## API Endpoints

### Reports

- `GET /api/reports` - List all reports
- `POST /api/reports` - Create report
- `GET /api/reports/:id` - Get single report
- `POST /api/reports/:id/vote` - Vote on report

### Admin

- `PUT /admin/reports/:id/status` - Update status
- `POST /admin/reports/:id/accept` - Accept issue
- `POST /admin/reports/:id/reject` - Reject issue

### S3 Upload

- `POST /presign-upload` - Get pre-signed URL for image upload

### User

- `GET /users/profile` - Get user profile
- `PUT /users/profile` - Update profile

See [API_REFERENCE.md](../API_REFERENCE.md) for detailed docs.

## Authentication

All endpoints require a valid Cognito JWT token:

```bash
curl -X GET http://localhost:3000/api/reports \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

Token is verified against your Cognito User Pool's public JWKS.

## Deployment

### EC2 Deployment

```bash
# SSH into EC2
ssh -i key.pem ec2-user@YOUR_IP

# Clone repo
git clone https://github.com/YOUR_REPO/civia.git
cd civia/backend

# Install and build
npm install
npm run build

# Run with PM2
npm install -g pm2
pm2 start dist/index.js --name civia-backend
pm2 startup
pm2 save
```

### Setup nginx reverse proxy

```bash
sudo nano /etc/nginx/conf.d/civia.conf
```

```nginx
upstream backend {
  server 127.0.0.1:3000;
}

server {
  listen 80;
  server_name api.civia.com;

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
sudo systemctl restart nginx
```

## Development

### Build

```bash
npm run build
```

### Run tests

```bash
npm test
```

### Check logs

```bash
pm2 logs civia-backend
```

## Troubleshooting

### Port already in use

```bash
lsof -i :3000
kill -9 PID
```

### DynamoDB connection fails

- Check AWS credentials in `.env`
- Verify IAM role has DynamoDB permissions
- Ensure tables exist: `npm run migrate:dynamodb`

### S3 upload fails

- Check S3 bucket name
- Verify IAM permissions for S3
- Enable CORS on S3 bucket

### JWT verification fails

- Check `COGNITO_USER_POOL_ID` is correct
- Verify token is not expired
- Ensure token is from the correct User Pool

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `PORT` | - | Server port (default: 3000) |
| `NODE_ENV` | - | Environment (development/production) |
| `CORS_ORIGIN` | - | Frontend URL for CORS |
| `AWS_REGION` | ✓ | AWS region |
| `AWS_ACCESS_KEY_ID` | ✓ | AWS credentials |
| `AWS_SECRET_ACCESS_KEY` | ✓ | AWS credentials |
| `S3_BUCKET` | ✓ | S3 bucket name |
| `DYNAMODB_REPORTS_TABLE` | ✓ | Reports table name |
| `DYNAMODB_USERS_TABLE` | ✓ | Users table name |
| `COGNITO_REGION` | ✓ | Cognito region |
| `COGNITO_USER_POOL_ID` | ✓ | Cognito pool ID |

## License

MIT
