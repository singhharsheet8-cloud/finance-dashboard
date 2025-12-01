// Health check endpoint for production monitoring

import { NextResponse } from 'next/server';
import { validateEnv } from '@/lib/utils/env';

export async function GET() {
  const health: {
    status: string;
    timestamp: string;
    uptime: number;
    environment: string;
    version: string;
    checks: {
      env: ReturnType<typeof validateEnv>;
      memory: {
        used: number;
        total: number;
        unit: string;
      };
      openai?: { status: string; message?: string };
    };
  } = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    version: '1.0.0',
    checks: {
      env: validateEnv(),
      memory: {
        used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
        total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
        unit: 'MB',
      },
    },
  };
  
  // Check if OpenAI key is set (optional)
  if (!process.env.OPENAI_API_KEY) {
    health.checks.openai = { status: 'warning', message: 'OpenAI API key not set - AI insights disabled' };
  } else {
    health.checks.openai = { status: 'ok' };
  }
  
  const statusCode = health.status === 'healthy' ? 200 : 503;
  
  return NextResponse.json(health, {
    status: statusCode,
    headers: {
      'Cache-Control': 'no-store',
    },
  });
}
