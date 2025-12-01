#!/usr/bin/env tsx
/**
 * Test Complete MF API Flow
 * Tests: Moneycontrol → Morningstar → GPT → Complete Data
 */

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

interface TestResult {
  step: string;
  status: 'pass' | 'fail' | 'skip';
  metricsFound: number;
  metrics: string[];
  duration: number;
  error?: string;
}

async function waitForServer(maxWait = 30000) {
  const startTime = Date.now();
  while (Date.now() - startTime < maxWait) {
    try {
      const response = await fetch(`${BASE_URL}/api/health`, {
        signal: AbortSignal.timeout(5000),
      });
      if (response.ok) {
        return true;
      }
    } catch {
      // Server not ready yet
    }
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  return false;
}

async function testMFAPI(schemeCode: string): Promise<TestResult[]> {
  const results: TestResult[] = [];
  const startTime = Date.now();
  
  console.log(`\n🧪 Testing MF API Flow for ${schemeCode}\n`);
  console.log('='.repeat(60));
  
  try {
    const url = `${BASE_URL}/api/mf/detailed?schemeCode=${schemeCode}`;
    console.log(`📡 Requesting: ${url}\n`);
    
    const response = await fetch(url, {
      signal: AbortSignal.timeout(120000), // 2 minute timeout
    });
    
    const duration = Date.now() - startTime;
    
    if (!response.ok) {
      const errorText = await response.text();
      results.push({
        step: 'API Request',
        status: 'fail',
        metricsFound: 0,
        metrics: [],
        duration,
        error: `HTTP ${response.status}: ${errorText.substring(0, 200)}`,
      });
      return results;
    }
    
    const data = await response.json();
    
    // Analyze the response
    const allMetrics = [
      // Basic Info
      'schemeCode', 'schemeName', 'category', 'nav', 'navDate', 'benchmark', 'aum', 'expenseRatio',
      // Returns
      'returns1M', 'returns3M', 'returns6M', 'returns1Y', 'returns3Y', 'returns5Y', 'returns10Y',
      // SIP Returns
      'sipReturns3Y', 'sipReturns5Y', 'sipReturns10Y',
      // Risk Ratios
      'beta', 'sharpeRatio', 'sortinoRatio', 'jensensAlpha', 'treynorRatio', 'informationRatio',
      'volatility', 'maximumDrawdown',
      // Capture Ratios
      'upsideCaptureRatio', 'downsideCaptureRatio',
      // Allocations
      'largeCapAllocation', 'midCapAllocation', 'smallCapAllocation',
      'top10HoldingsConcentration', 'turnoverRatio',
      // Other
      'topSectors', 'fundManager',
    ];
    
    const presentMetrics = allMetrics.filter(metric => {
      const value = data[metric];
      return value !== undefined && value !== null && value !== 0;
    });
    
    const missingMetrics = allMetrics.filter(metric => !presentMetrics.includes(metric));
    
    // Check which source provided data
    const gptCalculated = data.gptCalculated || [];
    const hasMorningstarData = presentMetrics.some(m => 
      ['sortinoRatio', 'informationRatio', 'maximumDrawdown', 'treynorRatio', 'upsideCaptureRatio', 'downsideCaptureRatio'].includes(m)
    );
    
    console.log(`✅ API Response Received (${duration}ms)\n`);
    console.log('📊 Metrics Analysis:');
    console.log(`   Total Metrics Found: ${presentMetrics.length}/${allMetrics.length} (${Math.round(presentMetrics.length / allMetrics.length * 100)}%)`);
    console.log(`   Missing Metrics: ${missingMetrics.length}`);
    
    if (gptCalculated.length > 0) {
      console.log(`\n   🤖 GPT Calculated: ${gptCalculated.length} metrics`);
      console.log(`      ${gptCalculated.join(', ')}`);
    }
    
    if (hasMorningstarData) {
      console.log(`\n   ⭐ Morningstar Data: Detected (Sortino, Information Ratio, etc.)`);
    }
    
    console.log(`\n   📈 Present Metrics (${presentMetrics.length}):`);
    presentMetrics.forEach(metric => {
      const value = data[metric];
      const source = gptCalculated.includes(metric) ? '🤖 GPT' : 
                    hasMorningstarData && ['sortinoRatio', 'informationRatio', 'maximumDrawdown'].includes(metric) ? '⭐ Morningstar' :
                    '💰 Moneycontrol';
      console.log(`      ${source} ${metric}: ${typeof value === 'object' ? JSON.stringify(value).substring(0, 50) : value}`);
    });
    
    if (missingMetrics.length > 0) {
      console.log(`\n   ❌ Missing Metrics (${missingMetrics.length}):`);
      console.log(`      ${missingMetrics.join(', ')}`);
    }
    
    // Key metrics check
    console.log(`\n🔍 Key Metrics Check:`);
    const keyMetrics = {
      'schemeName': data.schemeName,
      'nav': data.nav,
      'returns3Y': data.returns3Y,
      'returns5Y': data.returns5Y,
      'sharpeRatio': data.sharpeRatio,
      'beta': data.beta,
      'sortinoRatio': data.sortinoRatio,
      'informationRatio': data.informationRatio,
      'maximumDrawdown': data.maximumDrawdown,
      'aum': data.aum,
      'expenseRatio': data.expenseRatio,
    };
    
    for (const [metric, value] of Object.entries(keyMetrics)) {
      const icon = value !== undefined && value !== null && value !== 0 ? '✅' : '❌';
      const source = gptCalculated.includes(metric) ? '🤖' : 
                    hasMorningstarData && ['sortinoRatio', 'informationRatio', 'maximumDrawdown'].includes(metric) ? '⭐' :
                    '💰';
      console.log(`   ${icon} ${source} ${metric}: ${value !== undefined && value !== null ? value : 'Missing'}`);
    }
    
    // Flow verification
    console.log(`\n🔄 Flow Verification:`);
    console.log(`   💰 Moneycontrol: ${presentMetrics.filter(m => !gptCalculated.includes(m) && !['sortinoRatio', 'informationRatio', 'maximumDrawdown'].includes(m)).length} metrics`);
    console.log(`   ⭐ Morningstar: ${presentMetrics.filter(m => ['sortinoRatio', 'informationRatio', 'maximumDrawdown', 'treynorRatio', 'upsideCaptureRatio', 'downsideCaptureRatio'].includes(m)).length} metrics`);
    console.log(`   🤖 GPT Web Search: ${gptCalculated.length} metrics`);
    console.log(`   📊 Total Coverage: ${Math.round(presentMetrics.length / allMetrics.length * 100)}%`);
    
    results.push({
      step: 'Complete Flow',
      status: presentMetrics.length >= allMetrics.length * 0.8 ? 'pass' : 'fail',
      metricsFound: presentMetrics.length,
      metrics: presentMetrics,
      duration,
    });
    
  } catch (error: any) {
    const duration = Date.now() - startTime;
    results.push({
      step: 'API Request',
      status: 'fail',
      metricsFound: 0,
      metrics: [],
      duration,
      error: error.message || 'Unknown error',
    });
  }
  
  return results;
}

async function main() {
  console.log('🧪 Complete MF API Flow Test\n');
  console.log(`Base URL: ${BASE_URL}\n`);
  
  // Wait for server
  console.log('⏳ Waiting for server to be ready...');
  const serverReady = await waitForServer();
  if (!serverReady) {
    console.error('❌ Server is not ready. Please start the server with: npm run dev');
    process.exit(1);
  }
  
  console.log('✅ Server is ready\n');
  
  // Test with Parag Parikh (MPP002)
  const testFunds = ['MPP002']; // Parag Parikh Flexi Cap Fund
  
  for (const schemeCode of testFunds) {
    const results = await testMFAPI(schemeCode);
    
    console.log('\n' + '='.repeat(60));
    console.log('\n📋 Test Summary:\n');
    
    for (const result of results) {
      const icon = result.status === 'pass' ? '✅' : '❌';
      console.log(`${icon} ${result.step}: ${result.status.toUpperCase()}`);
      console.log(`   Metrics Found: ${result.metricsFound}`);
      console.log(`   Duration: ${result.duration}ms`);
      if (result.error) {
        console.log(`   Error: ${result.error}`);
      }
    }
  }
  
  console.log('\n✅ Testing Complete\n');
}

main().catch(console.error);


