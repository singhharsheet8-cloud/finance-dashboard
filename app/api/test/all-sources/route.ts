// API route to test all data sources

import { NextResponse } from 'next/server';
import { getStockQuoteMultiSource } from '@/lib/api/stocks/multi-source';
import { getMFDataMultiSource } from '@/lib/api/mutual-funds/multi-source';
import { getIPOsMultiSource } from '@/lib/api/ipos/multi-source';
import { scrapeMoneycontrolMFEnhanced } from '@/lib/utils/enhanced-scrapers';
import { logger } from '@/lib/utils/logger';

interface TestResult {
  source: string;
  type: 'stock' | 'mf' | 'ipo';
  success: boolean;
  data?: any;
  error?: string;
  duration: number;
}

export async function GET() {
  const results: TestResult[] = [];
  const startTime = Date.now();
  
  // Test 1: Stock Data (NSE/Multi-source)
  try {
    const stockStart = Date.now();
    const stockData = await getStockQuoteMultiSource('RELIANCE');
    const stockDuration = Date.now() - stockStart;
    
    results.push({
      source: 'Stock Multi-source (RELIANCE)',
      type: 'stock',
      success: !!stockData && stockData.price > 0,
      data: stockData ? {
        symbol: stockData.symbol,
        price: stockData.price,
        change: stockData.change,
      } : undefined,
      error: stockData ? undefined : 'No data returned',
      duration: stockDuration,
    });
  } catch (error) {
    results.push({
      source: 'Stock Multi-source',
      type: 'stock',
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      duration: 0,
    });
  }
  
  // Test 2: MF Data
  try {
    const mfStart = Date.now();
    const mfData = await getMFDataMultiSource('120503');
    const mfDuration = Date.now() - mfStart;
    
    results.push({
      source: 'MF Multi-source',
      type: 'mf',
      success: !!mfData && mfData.nav > 0,
      data: mfData ? { schemeCode: mfData.schemeCode, nav: mfData.nav } : undefined,
      error: mfData ? undefined : 'No data returned',
      duration: mfDuration,
    });
  } catch (error) {
    results.push({
      source: 'MF Multi-source',
      type: 'mf',
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      duration: 0,
    });
  }
  
  // Test 3: IPO Data
  try {
    const ipoStart = Date.now();
    const ipos = await getIPOsMultiSource('upcoming');
    const ipoDuration = Date.now() - ipoStart;
    
    results.push({
      source: 'IPO Multi-source',
      type: 'ipo',
      success: Array.isArray(ipos) && ipos.length > 0,
      data: { count: ipos.length },
      error: Array.isArray(ipos) ? undefined : 'Invalid response',
      duration: ipoDuration,
    });
  } catch (error) {
    results.push({
      source: 'IPO Multi-source',
      type: 'ipo',
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      duration: 0,
    });
  }
  
  return NextResponse.json({
    timestamp: new Date().toISOString(),
    totalDuration: Date.now() - startTime,
    results,
  });
}
