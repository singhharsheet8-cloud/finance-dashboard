// API endpoint to trigger fund mapping build
// POST /api/build-mapping

import { NextRequest, NextResponse } from 'next/server';
import { buildComprehensiveFundMapping } from '@/lib/utils/build-fund-mapping';
import { logger } from '@/lib/utils/logger';

export async function POST(request: NextRequest) {
  try {
    logger.info('Fund mapping build requested via API');
    
    // Build the mapping (this will take some time)
    const fundMap = await buildComprehensiveFundMapping();
    
    return NextResponse.json({
      success: true,
      message: 'Fund mapping built successfully',
      totalFunds: fundMap.size,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    logger.error('Failed to build fund mapping via API', error as Error);
    
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  // Return status of existing mapping
  try {
    const { loadFundMappingFromFile } = await import('@/lib/utils/build-fund-mapping');
    const fundMap = loadFundMappingFromFile();
    
    if (fundMap && fundMap.size > 0) {
      return NextResponse.json({
        success: true,
        totalFunds: fundMap.size,
        timestamp: new Date().toISOString(),
      });
    } else {
      return NextResponse.json({
        success: false,
        message: 'No fund mapping found. Use POST to build it.',
      });
    }
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

