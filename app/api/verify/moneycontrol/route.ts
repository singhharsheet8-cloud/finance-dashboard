// API route to verify Moneycontrol data availability

import { NextRequest, NextResponse } from 'next/server';
import { verifyMoneycontrolMF } from '@/lib/utils/data-verification';
import { logger } from '@/lib/utils/logger';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const schemeCode = searchParams.get('schemeCode') || '120503'; // Default to a known scheme
  
  try {
    const verification = await verifyMoneycontrolMF(schemeCode);
    
    return NextResponse.json(verification, {
      headers: {
        'Cache-Control': 'public, s-maxage=3600',
      },
    });
  } catch (error) {
    logger.error('Verification failed', error as Error);
    return NextResponse.json(
      { error: 'Verification failed', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

