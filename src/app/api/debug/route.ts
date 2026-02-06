import { NextResponse } from 'next/server';

// Debug endpoint to check if environment variables are loaded
export async function GET() {
  const vars = {
    ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY ? 'SET' : 'MISSING',
    GITHUB_TOKEN: process.env.GITHUB_TOKEN ? 'SET' : 'MISSING',
    GITHUB_OWNER: process.env.GITHUB_OWNER || 'MISSING',
    GITHUB_REPO: process.env.GITHUB_REPO || 'MISSING',
    RESEND_API_KEY: process.env.RESEND_API_KEY ? 'SET' : 'MISSING',
    NODE_ENV: process.env.NODE_ENV || 'MISSING',
    LOG_LEVEL: process.env.LOG_LEVEL || 'MISSING',
  };

  return NextResponse.json({
    environmentVariables: vars,
    timestamp: new Date().toISOString(),
  });
}
