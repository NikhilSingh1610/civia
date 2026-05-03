import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import { config } from './config';
import { reportDb, userDb, Report, User } from './db';
import { s3Service } from './s3Service';

const app: Express = express();

// Middleware
app.use(cors({
  origin: (origin, callback) => {
    const originString = origin ?? '';
    const isLocalDevOrigin = /^https?:\/\/(localhost|127\.0\.0\.1):\d+$/.test(originString);

    if (!origin || config.CORS_ORIGINS.includes(origin) || (config.NODE_ENV !== 'production' && isLocalDevOrigin)) {
      callback(null, true);
      return;
    }

    callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  credentials: true
}));
app.use(express.json());

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

type AppRequest = Request & {
  body: Request['body'] & { userId?: string };
  query: Request['query'] & { userId?: string };
};

const getUserId = (req: AppRequest) => req.body.userId || req.query.userId || 'anonymous';

// ============ S3 Upload ============
// Get presigned upload URL for images
app.post('/api/presign-upload', async (req: AppRequest, res: Response) => {
  try {
    const { reportId, filename, contentType } = req.body;
    if (!reportId || !filename) {
      return res.status(400).json({ error: 'reportId and filename required' });
    }

    const { url, key } = await s3Service.getPresignedUploadUrl(reportId, filename, contentType || 'image/jpeg');
    res.json({ url, key });
  } catch (error) {
    console.error('Presign upload error:', error);
    res.status(500).json({ error: 'Failed to generate presigned URL', detail: (error as Error).message });
  }
});

// ============ Reports API ============
// Create a new report
app.post('/api/reports', async (req: AppRequest, res: Response) => {
  try {
    const { type, description, location, urgency, coordinates, images } = req.body;
    const userId = getUserId(req);

    const report = await reportDb.create({
      type,
      description,
      location,
      urgency: urgency || 'medium',
      status: 'open',
      timestamp: Date.now(),
      userId,
      coordinates,
      images: images || []
    });

    res.status(201).json(report);
  } catch (error) {
    console.error('Create report error:', error);
    res.status(500).json({ error: 'Failed to create report', detail: (error as Error).message });
  }
});

// Get all reports (dashboard)
app.get('/api/reports', async (req: AppRequest, res: Response) => {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
    const status = req.query.status as string | undefined;
    const urgency = req.query.urgency as string | undefined;

    let reports: Report[];
    if (status) {
      reports = await reportDb.getByStatus(status as any);
    } else if (urgency) {
      reports = await reportDb.getByUrgency(urgency as any);
    } else {
      reports = await reportDb.getAll(limit);
    }

    res.json(reports);
  } catch (error) {
    console.error('Get reports error:', error);
    res.status(500).json({ error: 'Failed to fetch reports', detail: (error as Error).message });
  }
});

// Get single report
app.get('/api/reports/:id', async (req: AppRequest, res: Response) => {
  try {
    const report = await reportDb.getById(req.params.id);
    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }
    res.json(report);
  } catch (error) {
    console.error('Get report error:', error);
    res.status(500).json({ error: 'Failed to fetch report', detail: (error as Error).message });
  }
});

// Vote on a report
app.post('/api/reports/:id/vote', async (req: AppRequest, res: Response) => {
  try {
    const userId = getUserId(req);
    const result = await reportDb.vote(req.params.id, userId);
    res.json(result);
  } catch (error) {
    console.error('Vote error:', error);
    res.status(500).json({ error: 'Failed to vote', detail: (error as Error).message });
  }
});

// ============ Admin APIs ============
// Update report status (admin only)
app.put('/api/admin/reports/:id/status', async (req: AppRequest, res: Response) => {
  try {
    const { status } = req.body;
    if (!['open', 'in-progress', 'resolved'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    await reportDb.updateStatus(req.params.id, status);
    res.json({ success: true, status });
  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({ error: 'Failed to update status', detail: (error as Error).message });
  }
});

// Accept issue (resolve it)
app.post('/api/admin/reports/:id/accept', async (req: AppRequest, res: Response) => {
  try {
    await reportDb.updateStatus(req.params.id, 'resolved');
    res.json({ success: true, action: 'accepted' });
  } catch (error) {
    console.error('Accept issue error:', error);
    res.status(500).json({ error: 'Failed to accept issue', detail: (error as Error).message });
  }
});

// Reject issue
app.post('/api/admin/reports/:id/reject', async (req: AppRequest, res: Response) => {
  try {
    const { reason } = req.body;
    await reportDb.updateStatus(req.params.id, 'open');
    res.json({ success: true, action: 'rejected', reason });
  } catch (error) {
    console.error('Reject issue error:', error);
    res.status(500).json({ error: 'Failed to reject issue', detail: (error as Error).message });
  }
});

// ============ User Management ============
// Get user profile
app.get('/api/users/profile', async (req: AppRequest, res: Response) => {
  try {
    const userId = getUserId(req);
    const user = await userDb.getById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User profile not found' });
    }
    res.json(user);
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to fetch profile', detail: (error as Error).message });
  }
});

// Update user profile
app.put('/api/users/profile', async (req: AppRequest, res: Response) => {
  try {
    const userId = getUserId(req);
    const updates = req.body;
    await userDb.update(userId, updates);
    res.json({ success: true, message: 'Profile updated' });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile', detail: (error as Error).message });
  }
});

// Error handling
app.use((err: any, req: Request, res: Response, next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error', detail: err.message });
});

const PORT = config.PORT;
app.listen(PORT, () => {
  console.log(`🚀 Civia backend running on port ${PORT}`);
  console.log(`Environment: ${config.NODE_ENV}`);
  console.log(`S3 Bucket: ${config.S3_BUCKET}`);
  console.log(`DynamoDB Reports Table: ${config.DYNAMODB_REPORTS_TABLE}`);
});

export default app;
