import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand, PutCommand, QueryCommand, UpdateCommand, ScanCommand } from '@aws-sdk/lib-dynamodb';
import { config } from './config';

const dynamoClient = new DynamoDBClient({ region: config.AWS_REGION });
export const ddb = DynamoDBDocumentClient.from(dynamoClient);

// Report interface
export interface Report {
  id: string;
  type: string;
  description: string;
  location: string;
  urgency: 'low' | 'medium' | 'high';
  status: 'open' | 'in-progress' | 'resolved';
  timestamp: number; // epoch ms
  userId: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
  images?: string[]; // S3 keys
  votes?: number;
  voters?: string[];
  createdAt?: number;
  updatedAt?: number;
}

// User interface
export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  address?: string;
  role: 'user' | 'admin'; // Added for admin support
  notifications: {
    email: boolean;
    sms: boolean;
    push: boolean;
  };
  preferences: {
    urgencyLevels: string[];
    categories: string[];
    radius: number;
  };
  createdAt: number;
  updatedAt: number;
}

// Report operations
export const reportDb = {
  async create(report: Omit<Report, 'id' | 'createdAt' | 'updatedAt'>): Promise<Report> {
    const id = `report_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const now = Date.now();
    const newReport: Report = {
      ...report,
      id,
      createdAt: now,
      updatedAt: now,
      votes: report.votes || 0,
      voters: report.voters || []
    };
    await ddb.send(new PutCommand({
      TableName: config.DYNAMODB_REPORTS_TABLE,
      Item: newReport
    }));
    return newReport;
  },

  async getById(id: string): Promise<Report | null> {
    const result = await ddb.send(new GetCommand({
      TableName: config.DYNAMODB_REPORTS_TABLE,
      Key: { id }
    }));
    return result.Item as Report | undefined || null;
  },

  async getAll(limit: number = 50): Promise<Report[]> {
    const result = await ddb.send(new ScanCommand({
      TableName: config.DYNAMODB_REPORTS_TABLE,
      Limit: limit
    }));
    return (result.Items || []) as Report[];
  },

  async getByStatus(status: Report['status']): Promise<Report[]> {
    // For production, add a GSI on status
    const all = await this.getAll(1000);
    return all.filter(r => r.status === status);
  },

  async getByUrgency(urgency: Report['urgency']): Promise<Report[]> {
    const all = await this.getAll(1000);
    return all.filter(r => r.urgency === urgency);
  },

  async updateStatus(id: string, status: Report['status']): Promise<void> {
    await ddb.send(new UpdateCommand({
      TableName: config.DYNAMODB_REPORTS_TABLE,
      Key: { id },
      UpdateExpression: 'SET #status = :status, updatedAt = :now',
      ExpressionAttributeNames: { '#status': 'status' },
      ExpressionAttributeValues: { ':status': status, ':now': Date.now() }
    }));
  },

  async updateImages(id: string, images: string[]): Promise<void> {
    await ddb.send(new UpdateCommand({
      TableName: config.DYNAMODB_REPORTS_TABLE,
      Key: { id },
      UpdateExpression: 'SET images = :images, updatedAt = :now',
      ExpressionAttributeValues: { ':images': images, ':now': Date.now() }
    }));
  },

  async vote(id: string, userId: string): Promise<{ alreadyVoted: boolean }> {
    const report = await this.getById(id);
    if (!report) throw new Error('Report not found');
    
    const voters = report.voters || [];
    if (voters.includes(userId)) {
      return { alreadyVoted: true };
    }

    await ddb.send(new UpdateCommand({
      TableName: config.DYNAMODB_REPORTS_TABLE,
      Key: { id },
      UpdateExpression: 'SET voters = list_append(voters, :voter), votes = if_not_exists(votes, :zero) + :inc, updatedAt = :now',
      ExpressionAttributeValues: {
        ':voter': [userId],
        ':zero': 0,
        ':inc': 1,
        ':now': Date.now()
      }
    }));

    return { alreadyVoted: false };
  }
};

// User operations
export const userDb = {
  async create(user: Omit<User, 'createdAt' | 'updatedAt'>): Promise<User> {
    const now = Date.now();
    const newUser: User = {
      ...user,
      createdAt: now,
      updatedAt: now
    };
    await ddb.send(new PutCommand({
      TableName: config.DYNAMODB_USERS_TABLE,
      Item: newUser
    }));
    return newUser;
  },

  async getById(id: string): Promise<User | null> {
    const result = await ddb.send(new GetCommand({
      TableName: config.DYNAMODB_USERS_TABLE,
      Key: { id }
    }));
    return result.Item as User | undefined || null;
  },

  async update(id: string, updates: Partial<User>): Promise<void> {
    const attrs = Object.entries(updates).reduce((acc, [k, v]) => {
      acc[`:${k}`] = v;
      return acc;
    }, {} as Record<string, any>);

    const attrNames = Object.keys(updates).reduce((acc, k) => {
      acc[`#${k}`] = k;
      return acc;
    }, {} as Record<string, string>);

    const updateExpr = Object.keys(updates).map(k => `#${k} = :${k}`).join(', ') + ', updatedAt = :now';
    attrs[':now'] = Date.now();

    await ddb.send(new UpdateCommand({
      TableName: config.DYNAMODB_USERS_TABLE,
      Key: { id },
      UpdateExpression: updateExpr,
      ExpressionAttributeNames: attrNames,
      ExpressionAttributeValues: attrs
    }));
  }
};
