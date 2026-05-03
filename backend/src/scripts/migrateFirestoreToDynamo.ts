import fs from 'fs';
import path from 'path';
import { DynamoDBClient, CreateTableCommand, DescribeTableCommand } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, BatchWriteCommand } from '@aws-sdk/lib-dynamodb';
import { config } from '../config';

const dynamoClient = new DynamoDBClient({ region: config.AWS_REGION });

/**
 * Create DynamoDB tables if they don't exist
 */
export async function createTables() {
  const client = new DynamoDBClient({ region: config.AWS_REGION });

  // Reports table
  try {
    await client.send(new DescribeTableCommand({ TableName: config.DYNAMODB_REPORTS_TABLE }));
    console.log(`✅ Table ${config.DYNAMODB_REPORTS_TABLE} already exists`);
  } catch (error) {
    console.log(`📝 Creating table ${config.DYNAMODB_REPORTS_TABLE}...`);
    await client.send(new CreateTableCommand({
      TableName: config.DYNAMODB_REPORTS_TABLE,
      KeySchema: [
        { AttributeName: 'id', KeyType: 'HASH' }
      ],
      AttributeDefinitions: [
        { AttributeName: 'id', AttributeType: 'S' },
        { AttributeName: 'status', AttributeType: 'S' },
        { AttributeName: 'urgency', AttributeType: 'S' }
      ],
      GlobalSecondaryIndexes: [
        {
          IndexName: 'StatusIndex',
          KeySchema: [{ AttributeName: 'status', KeyType: 'HASH' }],
          Projection: { ProjectionType: 'ALL' },
          ProvisionedThroughput: { ReadCapacityUnits: 5, WriteCapacityUnits: 5 }
        },
        {
          IndexName: 'UrgencyIndex',
          KeySchema: [{ AttributeName: 'urgency', KeyType: 'HASH' }],
          Projection: { ProjectionType: 'ALL' },
          ProvisionedThroughput: { ReadCapacityUnits: 5, WriteCapacityUnits: 5 }
        }
      ],
      BillingMode: 'PAY_PER_REQUEST'
    }));
    console.log(`✅ Table ${config.DYNAMODB_REPORTS_TABLE} created`);
  }

  // Users table
  try {
    await client.send(new DescribeTableCommand({ TableName: config.DYNAMODB_USERS_TABLE }));
    console.log(`✅ Table ${config.DYNAMODB_USERS_TABLE} already exists`);
  } catch (error) {
    console.log(`📝 Creating table ${config.DYNAMODB_USERS_TABLE}...`);
    await client.send(new CreateTableCommand({
      TableName: config.DYNAMODB_USERS_TABLE,
      KeySchema: [
        { AttributeName: 'id', KeyType: 'HASH' }
      ],
      AttributeDefinitions: [
        { AttributeName: 'id', AttributeType: 'S' }
      ],
      BillingMode: 'PAY_PER_REQUEST'
    }));
    console.log(`✅ Table ${config.DYNAMODB_USERS_TABLE} created`);
  }
}

/**
 * Import Firebase Firestore JSON export to DynamoDB
 * Expects a JSON file with array of report objects
 */
export async function importReportsFromJson(jsonPath: string) {
  const ddb = DynamoDBDocumentClient.from(dynamoClient);

  try {
    const data = fs.readFileSync(jsonPath, 'utf-8');
    const reports = JSON.parse(data);

    console.log(`📊 Importing ${reports.length} reports...`);

    // Batch write (max 25 items per batch)
    for (let i = 0; i < reports.length; i += 25) {
      const batch = reports.slice(i, i + 25);
      const RequestItems = {
        [config.DYNAMODB_REPORTS_TABLE]: batch.map((report: any) => ({
          PutRequest: {
            Item: {
              id: report.id || `report_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
              ...report,
              timestamp: report.timestamp || Date.now(),
              createdAt: report.createdAt || Date.now(),
              updatedAt: report.updatedAt || Date.now()
            }
          }
        }))
      };

      await ddb.send(new BatchWriteCommand({ RequestItems }));
      console.log(`✅ Imported batch ${Math.floor(i / 25) + 1}`);
    }

    console.log('✅ Import complete!');
  } catch (error) {
    console.error('❌ Import failed:', error);
    process.exit(1);
  }
}

/**
 * Main script
 */
async function main() {
  console.log('🚀 Starting DynamoDB setup...');
  await createTables();

  const jsonPath = process.argv[2];
  if (jsonPath && fs.existsSync(jsonPath)) {
    await importReportsFromJson(jsonPath);
  } else {
    console.log('⚠️  To import data, run: npm run migrate:dynamodb ./path/to/reports.json');
  }

  console.log('✅ Setup complete!');
}

main().catch(console.error);
