import { APIGatewayProxyEvent, APIGatewayProxyResult, DynamoDBStreamEvent } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand, DeleteCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { ApiGatewayManagementApiClient, PostToConnectionCommand } from '@aws-sdk/client-apigatewaymanagementapi';

const dynamoDb = DynamoDBDocumentClient.from(new DynamoDBClient({}));

// WebSocket event type (from API Gateway WebSocket API)
interface WebSocketEvent {
  requestContext: {
    connectionId: string;
    routeKey: string;
    messageDirection: string;
    disconnectReason?: string;
    disconnectStatusCode?: number;
  };
  body?: string;
  queryStringParameters?: Record<string, string>;
}

/**
 * Simple HTTP Lambda that mirrors a basic `onRequest` Firebase function.
 * Deploy behind API Gateway (proxy integration) for equivalent behavior.
 */
export const helloWorld = async (
  event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {
  console.log('helloWorld invoked', { path: event.path, query: event.queryStringParameters });

  return {
    statusCode: 200,
    headers: { 'Content-Type': 'text/plain' },
    body: 'Hello from AWS Lambda!'
  };
};

/**
 * Example express-style handler wrapper (useful if you migrate more complex handlers)
 * You can import `aws-serverless-express` or use `@vendia/serverless-express` for full Express compatibility.
 */
export const simpleEcho = async (
  event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {
  const body = event.body || '';
  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: 'echo', body, path: event.path })
  };
};

/**
 * WebSocket $connect handler - stores connection metadata
 */
export const onConnect = async (event: WebSocketEvent) => {
  console.log('Client connecting:', event.requestContext.connectionId);

  const connectionId = event.requestContext.connectionId;
  const userId = event.queryStringParameters?.userId || 'anonymous';
  const connectionTable = process.env.WS_CONNECTION_TABLE || 'ws_connections';

  try {
    await dynamoDb.send(
      new PutCommand({
        TableName: connectionTable,
        Item: {
          connectionId,
          userId,
          createdAt: Date.now(),
          expiresAt: Math.floor(Date.now() / 1000) + 86400 // 24 hours TTL
        }
      })
    );

    return {
      statusCode: 200,
      body: JSON.stringify({ message: 'Connected' })
    };
  } catch (error) {
    console.error('Error storing connection:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Failed to connect' })
    };
  }
};

/**
 * WebSocket $disconnect handler - removes connection from registry
 */
export const onDisconnect = async (event: WebSocketEvent) => {
  console.log('Client disconnecting:', event.requestContext.connectionId);

  const connectionId = event.requestContext.connectionId;
  const connectionTable = process.env.WS_CONNECTION_TABLE || 'ws_connections';

  try {
    await dynamoDb.send(
      new DeleteCommand({
        TableName: connectionTable,
        Key: { connectionId }
      })
    );

    return {
      statusCode: 200,
      body: JSON.stringify({ message: 'Disconnected' })
    };
  } catch (error) {
    console.error('Error removing connection:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Failed to disconnect' })
    };
  }
};

/**
 * WebSocket $default handler - processes incoming messages
 */
export const onDefault = async (event: WebSocketEvent) => {
  console.log('Default message handler:', event.body);

  const connectionId = event.requestContext.connectionId;
  const wsApiEndpoint = process.env.WS_API_ENDPOINT || 'https://localhost:3001';

  try {
    // Echo message back to sender for testing
    const message = JSON.parse(event.body || '{}');
    
    const api = new ApiGatewayManagementApiClient({
      endpoint: wsApiEndpoint
    });

    await api.send(
      new PostToConnectionCommand({
        ConnectionId: connectionId,
        Data: JSON.stringify({ type: 'echo', payload: message })
      })
    );

    return { statusCode: 200, body: 'Message processed' };
  } catch (error) {
    console.error('Error processing message:', error);
    return { statusCode: 500, body: 'Error processing message' };
  }
};

/**
 * DynamoDB Streams trigger - processes new/updated reports and broadcasts alerts
 */
export const alertProcessor = async (event: DynamoDBStreamEvent) => {
  console.log('Alert processor triggered with records:', event.Records.length);

  const connectionTable = process.env.WS_CONNECTION_TABLE || 'ws_connections';
  const wsApiEndpoint = process.env.WS_API_ENDPOINT || 'https://localhost:3001';

  const api = new ApiGatewayManagementApiClient({
    endpoint: wsApiEndpoint
  });

  for (const record of event.Records) {
    try {
      if (record.eventName !== 'INSERT' && record.eventName !== 'MODIFY') {
        continue;
      }

      // Extract the report from the DynamoDB stream image
      const image = record.dynamodb?.NewImage;
      if (!image) continue;

      const report = {
        id: image.id?.S,
        type: image.type?.S,
        urgency: image.urgency?.S,
        status: image.status?.S,
        timestamp: image.timestamp?.N,
        coordinates: image.coordinates ? JSON.parse(image.coordinates.S || '{}') : null
      };

      // Filter: only process high-urgency open alerts
      if (report.urgency !== 'high' || report.status !== 'open') {
        continue;
      }

      console.log('Broadcasting alert:', report.id);

      // Query all active connections
      const connectionsResponse = await dynamoDb.send(
        new QueryCommand({
          TableName: connectionTable,
          IndexName: 'userIdIndex',
          KeyConditionExpression: 'userId = :userId',
          ExpressionAttributeValues: {
            ':userId': 'anonymous' // TODO: filter by user preferences
          }
        })
      );

      const connections = connectionsResponse.Items || [];

      // Send alert to all connections
      for (const connection of connections) {
        const connectionId = connection.connectionId as string;

        try {
          await api.send(
            new PostToConnectionCommand({
              ConnectionId: connectionId,
              Data: JSON.stringify({
                type: 'alert',
                payload: report
              })
            })
          );
        } catch (error: any) {
          // Handle stale connections (410 = client disconnected)
          if (error.$metadata?.httpStatusCode === 410) {
            console.log('Removing stale connection:', connectionId);
            await dynamoDb.send(
              new DeleteCommand({
                TableName: connectionTable,
                Key: { connectionId }
              })
            );
          } else {
            console.error('Error sending message to connection:', error);
          }
        }
      }
    } catch (error) {
      console.error('Error processing stream record:', error);
    }
  }
};

