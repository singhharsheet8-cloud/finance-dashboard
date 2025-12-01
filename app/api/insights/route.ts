// API route for AI insights

import { NextRequest, NextResponse } from 'next/server';
import { getStockInsight, getMFInsight, getIPOInsight } from '@/lib/api/openai';
import { logger } from '@/lib/utils/logger';
import { handleApiError } from '@/lib/utils/error-handler';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { type, data } = body;

    if (!type || !data) {
      return NextResponse.json(
        { error: 'Type and data are required' },
        { status: 400 }
      );
    }

    let insight;

    switch (type) {
      case 'stock':
        insight = await getStockInsight(data);
        break;
      case 'mutual-fund':
      case 'mf':
        insight = await getMFInsight(data);
        break;
      case 'ipo':
        insight = await getIPOInsight(data);
        break;
      default:
        return NextResponse.json(
          { error: 'Invalid type. Use: stock, mutual-fund, or ipo' },
          { status: 400 }
        );
    }

    logger.info(`AI insight generated for ${type}`, {
      type,
      recommendation: insight.recommendation,
      confidence: insight.confidence,
    });

    return NextResponse.json(insight, {
      headers: {
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=7200',
      },
    });
  } catch (error) {
    const errorResponse = handleApiError(error);
    logger.error('AI insight generation failed', error as Error);
    
    return NextResponse.json(
      { error: errorResponse.message },
      { status: errorResponse.statusCode }
    );
  }
}

