#!/usr/bin/env tsx
/**
 * Test script for all APIs: MF, Stocks, and IPOs
 */

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

interface TestResult {
  endpoint: string;
  status: 'pass' | 'fail' | 'timeout';
  duration: number;
  error?: string;
  data?: any;
}

async function testEndpoint(name: string, url: string, timeout = 30000): Promise<TestResult> {
  const startTime = Date.now();
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);
    
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'Accept': 'application/json',
      },
    });
    
    clearTimeout(timeoutId);
    const duration = Date.now() - startTime;
    
    if (!response.ok) {
      const errorText = await response.text();
      return {
        endpoint: name,
        status: 'fail',
        duration,
        error: `HTTP ${response.status}: ${errorText.substring(0, 200)}`,
      };
    }
    
    const data = await response.json();
    return {
      endpoint: name,
      status: 'pass',
      duration,
      data: Array.isArray(data) ? { count: data.length, sample: data[0] } : data,
    };
  } catch (error: any) {
    const duration = Date.now() - startTime;
    if (error.name === 'AbortError') {
      return {
        endpoint: name,
        status: 'timeout',
        duration,
        error: `Request timed out after ${timeout}ms`,
      };
    }
    return {
      endpoint: name,
      status: 'fail',
      duration,
      error: error.message || 'Unknown error',
    };
  }
}

async function waitForServer(maxWait = 30000) {
  const startTime = Date.now();
  while (Date.now() - startTime < maxWait) {
    try {
      const response = await fetch(`${BASE_URL}/api/health`, {
        signal: AbortSignal.timeout(5000),
      });
      if (response.ok) {
        console.log('✅ Server is ready');
        return true;
      }
    } catch {
      // Server not ready yet
    }
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  console.log('❌ Server did not become ready in time');
  return false;
}

async function main() {
  console.log('🧪 Testing All APIs\n');
  console.log(`Base URL: ${BASE_URL}\n`);
  
  // Wait for server to be ready
  console.log('Waiting for server to be ready...');
  const serverReady = await waitForServer();
  if (!serverReady) {
    console.error('Server is not ready. Please start the server with: npm run dev');
    process.exit(1);
  }
  
  const tests: Array<{ name: string; url: string }> = [
    // Health check
    { name: 'Health Check', url: `${BASE_URL}/api/health` },
    
    // Mutual Funds
    { name: 'MF Detailed (MPP002)', url: `${BASE_URL}/api/mf/detailed?schemeCode=MPP002` },
    
    // Stocks
    { name: 'Stock Detailed (RELIANCE)', url: `${BASE_URL}/api/stocks/detailed?symbol=RELIANCE` },
    { name: 'Stock Detailed (TCS)', url: `${BASE_URL}/api/stocks/detailed?symbol=TCS` },
    
    // IPOs
    { name: 'NSE IPOs', url: `${BASE_URL}/api/nse/ipos` },
    { name: 'BSE IPOs', url: `${BASE_URL}/api/bse/ipos` },
    { name: 'Chittorgarh IPOs', url: `${BASE_URL}/api/chittorgarh/ipos` },
    { name: 'IPO Alerts', url: `${BASE_URL}/api/ipoalerts/list` },
    { name: 'Moneycontrol IPOs', url: `${BASE_URL}/api/scrape/ipo` },
  ];
  
  const results: TestResult[] = [];
  
  for (const test of tests) {
    console.log(`Testing ${test.name}...`);
    const result = await testEndpoint(test.name, test.url);
    results.push(result);
    
    const icon = result.status === 'pass' ? '✅' : result.status === 'timeout' ? '⏱️' : '❌';
    console.log(`${icon} ${test.name}: ${result.status.toUpperCase()} (${result.duration}ms)`);
    if (result.error) {
      console.log(`   Error: ${result.error}`);
    } else if (result.data) {
      if (Array.isArray(result.data) || (result.data.count !== undefined)) {
        console.log(`   Data: ${result.data.count || result.data.length} items`);
      } else {
        console.log(`   Data: ${JSON.stringify(result.data).substring(0, 100)}...`);
      }
    }
    console.log('');
  }
  
  // Summary
  console.log('\n📊 Summary\n');
  const passed = results.filter(r => r.status === 'pass').length;
  const failed = results.filter(r => r.status === 'fail').length;
  const timedOut = results.filter(r => r.status === 'timeout').length;
  
  console.log(`✅ Passed: ${passed}/${results.length}`);
  console.log(`❌ Failed: ${failed}/${results.length}`);
  console.log(`⏱️  Timeout: ${timedOut}/${results.length}`);
  
  if (failed > 0 || timedOut > 0) {
    console.log('\n❌ Failed Tests:');
    results
      .filter(r => r.status !== 'pass')
      .forEach(r => {
        console.log(`   - ${r.endpoint}: ${r.error || 'Timeout'}`);
      });
  }
  
  process.exit(failed > 0 || timedOut > 0 ? 1 : 0);
}

main().catch(console.error);


