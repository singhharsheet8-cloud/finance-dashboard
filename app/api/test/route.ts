// Test route to verify all API endpoints and scraping functions

import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const testType = searchParams.get('type') || 'all';
  
  const results: any = {
    timestamp: new Date().toISOString(),
    tests: {},
  };
  
  // Test Stock APIs
  if (testType === 'all' || testType === 'stocks') {
    results.tests.stocks = {};
    
    // Test NSE
    try {
      const nseRes = await fetch(`${request.nextUrl.origin}/api/nse/quote?symbol=RELIANCE`);
      results.tests.stocks.nse = {
        status: nseRes.ok ? 'success' : 'failed',
        statusCode: nseRes.status,
        data: nseRes.ok ? await nseRes.json() : null,
      };
    } catch (error) {
      results.tests.stocks.nse = {
        status: 'error',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
    
    // Test BSE
    try {
      const bseRes = await fetch(`${request.nextUrl.origin}/api/bse/quote?symbol=RELIANCE`);
      results.tests.stocks.bse = {
        status: bseRes.ok ? 'success' : 'failed',
        statusCode: bseRes.status,
        data: bseRes.ok ? await bseRes.json() : null,
      };
    } catch (error) {
      results.tests.stocks.bse = {
        status: 'error',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }
  
  // Test MF APIs
  if (testType === 'all' || testType === 'mf') {
    results.tests.mf = {};
    
    try {
      const mfRes = await fetch(`${request.nextUrl.origin}/api/mf/detailed?schemeCode=MPP002`);
      results.tests.mf.detailed = {
        status: mfRes.ok ? 'success' : 'failed',
        statusCode: mfRes.status,
      };
    } catch (error) {
      results.tests.mf.detailed = {
        status: 'error',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }
  
  // Test IPO APIs
  if (testType === 'all' || testType === 'ipo') {
    results.tests.ipo = {};
    
    try {
      const ipoRes = await fetch(`${request.nextUrl.origin}/api/nse/ipos`);
      results.tests.ipo.nse = {
        status: ipoRes.ok ? 'success' : 'failed',
        statusCode: ipoRes.status,
      };
    } catch (error) {
      results.tests.ipo.nse = {
        status: 'error',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }
  
  return NextResponse.json(results);
}

