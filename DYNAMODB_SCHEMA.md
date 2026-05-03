# DynamoDB Schema Reference

## Overview

DynamoDB tables for Civia with Global Secondary Indexes (GSI) for fast querying by status and urgency.

---

## Table: Reports

**Primary Key:** `id` (Partition Key)

**Use:** Store all incident reports

### Schema

| Attribute | Type | Required | Description |
|-----------|------|----------|-------------|
| `id` | String | ✓ | Unique report ID (format: `report_{timestamp}_{random}`) |
| `type` | String | ✓ | Report type (e.g., "Traffic Accident", "Public Safety") |
| `description` | String | ✓ | Detailed description of the issue |
| `location` | String | ✓ | Human-readable location |
| `urgency` | String | ✓ | `low`, `medium`, or `high` |
| `status` | String | ✓ | `open`, `in-progress`, or `resolved` |
| `timestamp` | Number | ✓ | Report creation time (epoch ms) |
| `userId` | String | ✓ | ID of the user who created the report |
| `coordinates` | Map | - | GPS coordinates: `{lat: number, lng: number}` |
| `images` | List | - | Array of S3 keys for images |
| `votes` | Number | - | Upvote count (default: 0) |
| `voters` | List (String) | - | Array of user IDs who voted |
| `createdAt` | Number | ✓ | Record creation timestamp (epoch ms) |
| `updatedAt` | Number | ✓ | Last update timestamp (epoch ms) |

### Global Secondary Indexes

#### StatusIndex

**Partition Key:** `status`

| GSI Property | Value |
|-------------|-------|
| Projection Type | ALL |
| Read Capacity | On-demand |
| Write Capacity | On-demand |

**Use:** Query reports by status (e.g., find all `open` reports).

```
Query: status = 'open'
Response: All open reports
```

#### UrgencyIndex

**Partition Key:** `urgency`

| GSI Property | Value |
|-------------|-------|
| Projection Type | ALL |
| Read Capacity | On-demand |
| Write Capacity | On-demand |

**Use:** Query reports by urgency (e.g., find all `high` urgency reports).

```
Query: urgency = 'high'
Response: All high-urgency reports
```

### Example Item

```json
{
  "id": "report_1704067200000_abc123xyz",
  "type": "Traffic Accident",
  "description": "Multi-vehicle collision at Main St intersection",
  "location": "Main St & 5th Ave, New York, NY",
  "urgency": "high",
  "status": "open",
  "timestamp": 1704067200000,
  "userId": "cognito_user_id_123",
  "coordinates": {
    "lat": 40.7128,
    "lng": -74.0060
  },
  "images": [
    "reports/report_1704067200000_abc123xyz/0_1704067234567_accident1.jpg",
    "reports/report_1704067200000_abc123xyz/1_1704067245678_accident2.jpg"
  ],
  "votes": 7,
  "voters": [
    "user_456",
    "user_789",
    "user_101112",
    "user_131415",
    "user_161718",
    "user_192021",
    "user_222324"
  ],
  "createdAt": 1704067200000,
  "updatedAt": 1704067234567
}
```

### Billing Mode

**Recommended:** `PAY_PER_REQUEST` (On-Demand)

- No need to predict capacity
- Auto-scales with usage
- Good for unpredictable traffic
- Cost: $1.25 per million read units, $6.25 per million write units

---

## Table: Users

**Primary Key:** `id` (Partition Key)

**Use:** Store user profiles and preferences

### Schema

| Attribute | Type | Required | Description |
|-----------|------|----------|-------------|
| `id` | String | ✓ | Cognito user ID (from `sub` claim in JWT) |
| `email` | String | ✓ | Email address |
| `name` | String | ✓ | User's full name |
| `phone` | String | - | Phone number |
| `address` | String | - | Home/work address |
| `role` | String | ✓ | `user` or `admin` |
| `notifications` | Map | ✓ | Notification preferences |
| `notifications.email` | Boolean | - | Email notifications enabled |
| `notifications.sms` | Boolean | - | SMS notifications enabled |
| `notifications.push` | Boolean | - | Push notifications enabled |
| `preferences` | Map | ✓ | User preferences |
| `preferences.urgencyLevels` | List (String) | - | Subscribed urgency levels |
| `preferences.categories` | List (String) | - | Report type preferences |
| `preferences.radius` | Number | - | Alert radius in km |
| `createdAt` | Number | ✓ | Account creation time (epoch ms) |
| `updatedAt` | Number | ✓ | Last profile update (epoch ms) |

### Example Item

```json
{
  "id": "us-east-1_xxxxxxxxx:user-abc123xyz",
  "email": "john.doe@example.com",
  "name": "John Doe",
  "phone": "+1 (555) 123-4567",
  "address": "123 Main St, New York, NY 10001",
  "role": "user",
  "notifications": {
    "email": true,
    "sms": false,
    "push": true
  },
  "preferences": {
    "urgencyLevels": [
      "high",
      "medium"
    ],
    "categories": [
      "Traffic Accident",
      "Public Safety",
      "Infrastructure Issue"
    ],
    "radius": 5
  },
  "createdAt": 1704067200000,
  "updatedAt": 1704067234567
}
```

### Billing Mode

**Recommended:** `PAY_PER_REQUEST` (On-Demand)

Same as Reports table.

---

## Sample Queries

### Reports

#### Get all open reports

```
Table: Reports
Index: StatusIndex
Query: status = 'open'
```

#### Get all high-urgency open reports

```
Table: Reports
Filter Chain:
  - Query: urgency = 'high'
  - Filter: status = 'open'
```

#### Get reports created in last 24 hours

```
Table: Reports
Scan with Filter:
  - timestamp >= (Date.now() - 86400000)
  - status = 'open'
```

#### Get top voted reports

```
Table: Reports
Scan with Sort:
  - Sort by: votes DESC
  - Limit: 10
```

### Users

#### Get user profile

```
Table: Users
Query: id = '{cognito_user_id}'
```

#### Get all users who opted into email notifications

```
Table: Users
Scan with Filter:
  - notifications.email = true
```

---

## Data Migration from Firestore

### Export Firestore

```bash
gcloud firestore export gs://my-bucket/firestore-export
```

### Transform Firestore JSON to DynamoDB format

Create `transform-firestore.js`:

```javascript
const fs = require('fs');

// Read exported Firestore documents
const firestoreData = JSON.parse(fs.readFileSync('./firestore-export/reports.json', 'utf8'));

// Transform to DynamoDB format
const dynamoItems = firestoreData.map(doc => ({
  id: doc.id,
  type: doc.type,
  description: doc.description,
  location: doc.location,
  urgency: doc.urgency || 'medium',
  status: doc.status || 'open',
  timestamp: doc.timestamp?.toMillis?.() || Date.now(),
  userId: doc.userId,
  coordinates: doc.coordinates,
  images: doc.images || [],
  votes: doc.votes || 0,
  voters: doc.voters || [],
  createdAt: doc.createdAt?.toMillis?.() || Date.now(),
  updatedAt: doc.updatedAt?.toMillis?.() || Date.now()
}));

// Write to JSON for import
fs.writeFileSync('./reports-for-dynamo.json', JSON.stringify(dynamoItems, null, 2));
console.log(`Transformed ${dynamoItems.length} reports`);
```

Run:

```bash
node transform-firestore.js
npm run migrate:dynamodb ./reports-for-dynamo.json
```

---

## Cost Estimation

### Read/Write Units

| Operation | Units |
|-----------|-------|
| `GetItem` | 1 RU (if < 4 KB) |
| `PutItem` | 1 WU (if < 1 KB) |
| `Query` | Varies by items returned |
| `Scan` | All items read |

### Monthly Cost (On-Demand)

**Assumptions:**
- 10,000 writes/day (reports + profile updates)
- 100,000 reads/day (queries + refreshes)
- Average item size: 2 KB

**Estimate:**

```
Writes: 300,000/month = $1.88
Reads: 3,000,000/month = $1.50
Storage: ~500 MB = $0.25/month
---
Total: ~$3.63/month
```

---

## Best Practices

1. **Use On-Demand billing** for unpredictable traffic
2. **Add GSIs early** if you know query patterns (status, urgency)
3. **Denormalize data** if you frequently query related info together
4. **Use batch operations** for bulk writes (BatchWriteItem)
5. **Enable TTL** for temporary data
6. **Monitor CloudWatch metrics** for throttling
7. **Use DynamoDB Streams** to trigger Lambda for real-time updates
8. **Backup regularly** using AWS Backup or point-in-time recovery

---

## Troubleshooting

### Query returns no results

- Verify GSI exists and is actively indexing
- Check query condition syntax
- Ensure data actually exists in the table

### Throttling/ProvisionedThroughputExceededException

- Switch to On-Demand billing if using Provisioned
- Add more read/write capacity
- Optimize query patterns (avoid full scans)

### Items not appearing in GSI

- Wait for index to be in `ACTIVE` state (can take minutes)
- Verify item has the GSI partition key attribute
- Check item was written after GSI was created
