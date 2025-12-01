// AI Insights API for Mutual Funds - Uses GPT-5 for comprehensive analysis

import { NextRequest, NextResponse } from 'next/server';
import { getMFInsight } from '@/lib/api/openai';
import { logger } from '@/lib/utils/logger';

export async function POST(request: NextRequest) {
  try {
    const { mf } = await request.json();
    
    if (!mf) {
      return NextResponse.json(
        { error: 'Mutual fund data is required' },
        { status: 400 }
      );
    }

    // Use GPT-5 for comprehensive, actionable insights
    const insight = await getMFInsight(mf);
    
    return NextResponse.json(insight, {
      headers: {
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=7200',
      },
    });
  } catch (error) {
    logger.error('Error generating MF insight', error as Error);
    return NextResponse.json(
      { error: 'Failed to generate insight' },
      { status: 500 }
    );
  }
}

