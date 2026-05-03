# Civia Lambda Functions

AWS Lambda functions migrated from Firebase Functions. Deployed and managed with Serverless Framework.

## Functions

### HTTP API Handlers
- **helloWorld** (`GET /hello`) – Simple test endpoint
- **simpleEcho** (`POST /echo`) – Echo request body back

### WebSocket Handlers
- **onConnect** (`$connect`) – Store WebSocket connection metadata
- **onDisconnect** (`$disconnect`) – Cleanup connection records
- **onDefault** (`$default`) – Echo incoming messages (test)

### Event Processors
- **alertProcessor** (DynamoDB Streams) – Monitor report table, broadcast high-urgency alerts to connected clients

## Setup

### Prerequisites
```bash
npm install -g serverless
aws configure  # Set AWS credentials
```

### Install Dependencies
```bash
cd functions
npm install
```

### Environment Variables

Copy `.env.example` to `.env.dev` and `.env.prod`:
```bash
cp .env.example .env.dev
# Edit .env.dev with your AWS account ID, region, table ARNs, etc.
```

## Development

### Build TypeScript
```bash
npm run build
```

### Watch & Auto-build
```bash
npm run build:watch
```

### Local Testing (Offline)
```bash
npm run serverless:offline
```
Then test with:
```bash
# HTTP endpoints
curl http://localhost:3000/hello
curl -X POST http://localhost:3000/echo -d '{"msg":"test"}'

# WebSocket (use wscat or similar)
npm install -g wscat
wscat -c ws://localhost:3001
```

### Deploy to Dev
```bash
npm run serverless:deploy:dev
```

### Deploy to Production
```bash
npm run serverless:deploy:prod
```

### View Logs
```bash
npm run serverless:logs

# Or specific function
serverless logs -f alertProcessor --tail
```

### Remove Stack
```bash
npm run serverless:remove
```

## Architecture

### Real-Time Alerts Flow
1. **Report created/updated** in DynamoDB `reports` table
2. **DynamoDB Streams** emits NEW_IMAGE record
3. **alertProcessor Lambda** triggered (batch of 10 records)
4. **Filter** for high-urgency + open status
5. **Query** `ws_connections` table for active clients
6. **Push** alert JSON via API Gateway Management API to each connection
7. **Frontend** WebSocket client receives and updates state

### WebSocket Connection Registry
Table: `ws_connections` (auto-created by `serverless.yml`)
- **Partition Key:** `connectionId` (string)
- **Sort Key (GSI):** `userId` (for querying user's connections)
- **TTL:** `expiresAt` (cleanup after 24h inactivity)
- **Attributes:** `createdAt`, `userId`

## Integration with Frontend

Update `src/hooks/useRealTimeAlerts.ts`:
```typescript
// Replace polling with WebSocket
const ws = new WebSocket(`wss://api.example.com/dev?userId=${userId}`);

ws.onmessage = (event) => {
  const { type, payload } = JSON.parse(event.data);
  if (type === 'alert') {
    setAlerts(prev => [payload, ...prev]);
  }
};
```

## Monitoring & Cost Control

### CloudWatch
```bash
serverless logs -f <functionName> --tail
```

### Cost Optimization
- **Memory:** Set to `512 MB` (adjust as needed)
- **Architecture:** `arm64` for lower cost
- **Timeout:** `30s` (reduce for faster functions)
- **Concurrent executions:** Reserved if predictable traffic

### Alarms
Set up CloudWatch alarms for:
- Errors & DLQ messages
- Duration (timeout risk)
- Throttling events

## Troubleshooting

### WebSocket stale connections
The `alertProcessor` automatically cleans up 410 (Gone) errors from `postToConnection`. Check DynamoDB `ws_connections` table for orphaned records.

### Connection not registering
Verify `onConnect` Lambda has:
- Write permission to `ws_connections` table
- Correct `connectionId` from `event.requestContext`

### Alerts not being pushed
1. Check DynamoDB Streams `enabled` on `reports` table
2. Verify Stream ARN in `serverless.yml` is correct
3. Check alertProcessor IAM role has `DescribeStream`, `GetRecords`, etc.
4. Review CloudWatch logs for stream errors

### Local offline mode issues
Install `serverless-offline-dynamodb`:
```bash
npm install --save-dev serverless-offline-dynamodb
```

Update `serverless.yml`:
```yaml
plugins:
  - serverless-offline-dynamodb
  - serverless-offline
```

## Next Steps

- [ ] Implement user preference filtering (geofence, urgency levels)
- [ ] Add WebSocket message authentication
- [ ] Migrate more Firebase Functions (e.g., scheduled tasks, image processing)
- [ ] Set up CI/CD pipeline (GitHub Actions → Serverless Deploy)
- [ ] Add monitoring dashboards (CloudWatch / Datadog)
- [ ] Test end-to-end with production load
