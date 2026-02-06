import { NextRequest, NextResponse } from 'next/server';
import logger from '../../../lib/logger';
import { ClientRequest } from '../../../types';
import { handleClientRequest } from '../../../lib/request-handler';

// Resend sends POST requests to your webhook endpoint
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    logger.info({ webhookPayload: body }, 'Received webhook from Resend');

    // Parse the Resend webhook format
    // https://resend.com/docs/api-reference/emails/send
    const { type, data } = body;

    if (type !== 'email.bounced' && type !== 'email.delivered') {
      // For now, we're handling bounced/delivered events
      // You might want to extend this for reply handling
      return NextResponse.json({ received: true });
    }

    // Store and process the request
    const clientRequest: ClientRequest = {
      id: data.email_id || `email-${Date.now()}`,
      fromEmail: data.email || 'unknown@example.com',
      fromName: data.email || 'Unknown',
      subject: data.subject || 'No subject',
      body: data.body || '',
      timestamp: new Date(),
      repositoryUrl: '', // Would be extracted from email or config
      status: 'received',
    };

    // Process the request asynchronously
    handleClientRequest(clientRequest).catch((err: unknown) => {
      logger.error(
        { error: err, requestId: clientRequest.id },
        'Failed to handle client request'
      );
    });

    return NextResponse.json({ received: true, id: clientRequest.id });
  } catch (error) {
    logger.error({ error }, 'Failed to process webhook');
    return NextResponse.json(
      { error: 'Failed to process request' },
      { status: 400 }
    );
  }
}

// GET endpoint for health checks
export async function GET() {
  return NextResponse.json({ status: 'ok', service: 'email-webhook' });
}
