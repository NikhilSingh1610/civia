# Backend API Reference

## Overview

The backend provides REST endpoints for:
- Report CRUD operations
- S3 image upload via pre-signed URLs
- Admin issue management (accept/reject)
- User profile management
- Cognito JWT authentication

**Base URL:** `http://YOUR_DOMAIN/api`

**Authentication:** All endpoints require a valid Cognito JWT token in the `Authorization: Bearer TOKEN` header.

---

## Reports API

### GET /reports

Retrieve all reports with optional filtering.

**Query Parameters:**
- `limit` (number, default 50): Max reports to return
- `status` (string): Filter by status (`open`, `in-progress`, `resolved`)
- `urgency` (string): Filter by urgency (`low`, `medium`, `high`)

**Request:**

```bash
curl -X GET http://localhost:3000/api/reports \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Response:**

```json
[
  {
    "id": "report_1234567890_abc123",
    "type": "Traffic Accident",
    "description": "Car collision at intersection",
    "location": "Main St & 5th Ave",
    "urgency": "high",
    "status": "open",
    "timestamp": 1704067200000,
    "userId": "user_123",
    "coordinates": {
      "lat": 40.7128,
      "lng": -74.0060
    },
    "images": ["reports/report_1234567890_abc123/0_crash.jpg"],
    "votes": 5,
    "voters": ["user_456", "user_789"],
    "createdAt": 1704067200000,
    "updatedAt": 1704067200000
  }
]
```

---

### POST /reports

Create a new report.

**Request Body:**

```json
{
  "type": "Traffic Accident",
  "description": "Car collision at intersection",
  "location": "Main St & 5th Ave",
  "urgency": "high",
  "coordinates": {
    "lat": 40.7128,
    "lng": -74.0060
  },
  "images": []
}
```

**Request:**

```bash
curl -X POST http://localhost:3000/api/reports \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "Traffic Accident",
    "description": "Car collision",
    "location": "Main St",
    "urgency": "high"
  }'
```

**Response:**

```json
{
  "id": "report_1704067200000_abc123",
  "type": "Traffic Accident",
  "description": "Car collision",
  "location": "Main St",
  "urgency": "high",
  "status": "open",
  "timestamp": 1704067200000,
  "userId": "user_123",
  "images": [],
  "votes": 0,
  "voters": [],
  "createdAt": 1704067200000,
  "updatedAt": 1704067200000
}
```

---

### GET /reports/:id

Retrieve a specific report.

**Request:**

```bash
curl -X GET http://localhost:3000/api/reports/report_1704067200000_abc123 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Response:** Single report object (see POST /reports response)

---

### POST /reports/:id/vote

Vote on (upvote) a report.

**Request:**

```bash
curl -X POST http://localhost:3000/api/reports/report_1704067200000_abc123/vote \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Response:**

```json
{
  "alreadyVoted": false
}
```

---

## S3 Upload API

### POST /presign-upload

Get a pre-signed URL for direct S3 upload.

**Request Body:**

```json
{
  "reportId": "report_1704067200000_abc123",
  "filename": "accident.jpg",
  "contentType": "image/jpeg"
}
```

**Request:**

```bash
curl -X POST http://localhost:3000/api/presign-upload \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "reportId": "report_1704067200000_abc123",
    "filename": "accident.jpg",
    "contentType": "image/jpeg"
  }'
```

**Response:**

```json
{
  "url": "https://my-civia-bucket.s3.amazonaws.com/reports/report_1704067200000_abc123/1704067200000_accident.jpg?X-Amz-Algorithm=AWS4-HMAC-SHA256&...",
  "key": "reports/report_1704067200000_abc123/1704067200000_accident.jpg"
}
```

**Upload to S3:**

```bash
curl -X PUT "PRESIGNED_URL" \
  -H "Content-Type: image/jpeg" \
  --data-binary @accident.jpg
```

---

## Admin APIs

### PUT /admin/reports/:id/status

Update report status (admin only).

**Request Body:**

```json
{
  "status": "in-progress"
}
```

Valid statuses: `open`, `in-progress`, `resolved`

**Request:**

```bash
curl -X PUT http://localhost:3000/api/admin/reports/report_1704067200000_abc123/status \
  -H "Authorization: Bearer ADMIN_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status": "in-progress"}'
```

**Response:**

```json
{
  "success": true,
  "status": "in-progress"
}
```

---

### POST /admin/reports/:id/accept

Accept/resolve an issue (mark as resolved).

**Request:**

```bash
curl -X POST http://localhost:3000/api/admin/reports/report_1704067200000_abc123/accept \
  -H "Authorization: Bearer ADMIN_JWT_TOKEN"
```

**Response:**

```json
{
  "success": true,
  "action": "accepted"
}
```

---

### POST /admin/reports/:id/reject

Reject an issue.

**Request Body:**

```json
{
  "reason": "Duplicate report"
}
```

**Request:**

```bash
curl -X POST http://localhost:3000/api/admin/reports/report_1704067200000_abc123/reject \
  -H "Authorization: Bearer ADMIN_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"reason": "Duplicate report"}'
```

**Response:**

```json
{
  "success": true,
  "action": "rejected",
  "reason": "Duplicate report"
}
```

---

## User Profile API

### GET /users/profile

Get current user's profile.

**Request:**

```bash
curl -X GET http://localhost:3000/api/users/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Response:**

```json
{
  "id": "user_123",
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+1 (555) 123-4567",
  "address": "123 Main St",
  "role": "user",
  "notifications": {
    "email": true,
    "sms": false,
    "push": true
  },
  "preferences": {
    "urgencyLevels": ["high", "medium"],
    "categories": ["Traffic", "Safety"],
    "radius": 5
  },
  "createdAt": 1704067200000,
  "updatedAt": 1704067200000
}
```

---

### PUT /users/profile

Update user profile.

**Request Body:**

```json
{
  "phone": "+1 (555) 987-6543",
  "notifications": {
    "email": true,
    "sms": true,
    "push": true
  },
  "preferences": {
    "urgencyLevels": ["high"],
    "radius": 10
  }
}
```

**Request:**

```bash
curl -X PUT http://localhost:3000/api/users/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "+1 (555) 987-6543",
    "notifications": {"email": true, "sms": true, "push": true}
  }'
```

**Response:**

```json
{
  "success": true,
  "message": "Profile updated"
}
```

---

## Error Responses

All error responses follow this format:

```json
{
  "error": "Error message",
  "detail": "Additional error details"
}
```

**Common status codes:**

- `400`: Bad request (missing/invalid parameters)
- `401`: Unauthorized (missing/invalid JWT token)
- `404`: Not found (report/user doesn't exist)
- `500`: Internal server error

---

## Example: Full Report Creation Flow

### 1. Create report

```bash
curl -X POST http://localhost:3000/api/reports \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "Traffic Accident",
    "description": "Car collision at Main St",
    "location": "Main St & 5th Ave",
    "urgency": "high",
    "coordinates": {"lat": 40.7128, "lng": -74.0060}
  }'
```

Response: `{ "id": "report_123", ... }`

### 2. Get presigned upload URLs

```bash
curl -X POST http://localhost:3000/api/presign-upload \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "reportId": "report_123",
    "filename": "accident.jpg",
    "contentType": "image/jpeg"
  }'
```

Response: `{ "url": "https://...", "key": "reports/report_123/..." }`

### 3. Upload images

```bash
curl -X PUT "PRESIGNED_URL" \
  -H "Content-Type: image/jpeg" \
  --data-binary @accident.jpg
```

### 4. Admin reviews and accepts

```bash
curl -X POST http://localhost:3000/api/admin/reports/report_123/accept \
  -H "Authorization: Bearer ADMIN_JWT_TOKEN"
```

---

## Testing with Postman

Import this Postman collection template:

```json
{
  "info": { "name": "Civia API", "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json" },
  "item": [
    {
      "name": "Health Check",
      "request": {
        "method": "GET",
        "url": "{{base_url}}/health"
      }
    },
    {
      "name": "Get Reports",
      "request": {
        "method": "GET",
        "url": "{{base_url}}/api/reports",
        "header": [{ "key": "Authorization", "value": "Bearer {{jwt_token}}" }]
      }
    },
    {
      "name": "Create Report",
      "request": {
        "method": "POST",
        "url": "{{base_url}}/api/reports",
        "header": [
          { "key": "Authorization", "value": "Bearer {{jwt_token}}" },
          { "key": "Content-Type", "value": "application/json" }
        ],
        "body": { "mode": "raw", "raw": "{\"type\": \"...\", \"description\": \"...\", ...}" }
      }
    }
  ]
}
```

Set these Postman variables:
- `base_url` = http://localhost:3000
- `jwt_token` = Your Cognito JWT token
