#!/usr/bin/env tsx
/**
 * Comprehensive test for all APIs: MF, Stocks, and IPOs
 */

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

async function testAPI(endpoint: string, description: string) {
  console.log(`\n🧪 Testing: ${description}`);
  console.log(`   Endpoint: ${endpoint}`);
  
  try {
    const startTime = Date.now();
    const response = await fetch(endpoint);
    const duration = Date.now() - startTime;
    
    if (!response.ok) {
      console.log(`   ❌ Failed: ${response.status} ${response.statusText}`);
      const text = await response.text();
      if (text.length < 200) {
        console.log(`   Error: ${text}`);
      }
      return false;
    }
    
    const data = await response.json();
    const dataSize = JSON.stringify(data).length;
    
    console.log(`   ✅ Success (${duration}ms, ${dataSize} bytes)`);
    
    // Show sample data structure
    if (Array.isArray(data)) {
      console.log(`   📊 Returned ${data.length} items`);
      if (data.length > 0) {
        const sample = data[0];
        console.log(`   Sample keys: ${Object.keys(sample).slice(0, 10).join(', ')}${Object.keys(sample).length > 10 ? '...' : ''}`);
      }
    } else if (typeof data === 'object') {
      const keys = Object.keys(data);
      console.log(`   📊 Returned object with ${keys.length} keys`);
      console.log(`   Keys: ${keys.slice(0, 10).join(', ')}${keys.length > 10 ? '...' : ''}`);
    }
    
    return true;
  } catch (error: any) {
    console.log(`   ❌ Error: ${error.message}`);
    return false;
  }
}

async function main() {
  console.log('='.repeat(70));
  console.log('🧪 COMPREHENSIVE API TESTING');
  console.log('='.repeat(70));
  
  const results: { [key: string]: boolean } = {};
  
  // Test Mutual Funds API
  console.log('\n📊 MUTUAL FUNDS APIs');
  console.log('-'.repeat(70));
  results['MF Detailed'] = await testAPI(
    `${BASE_URL}/api/mf/detailed?schemeCode=MPP002`,
    'MF Detailed (Parag Parikh Flexi Cap)'
  );
  
  // Test Stocks API
  console.log('\n📈 STOCKS APIs');
  console.log('-'.repeat(70));
  results['Stock Detailed'] = await testAPI(
    `${BASE_URL}/api/stocks/detailed?symbol=RELIANCE`,
    'Stock Detailed (Reliance)'
  );
  
  results['NSE Quote'] = await testAPI(
    `${BASE_URL}/api/nse/quote?symbol=RELIANCE`,
    'NSE Quote (Reliance)'
  );
  
  results['BSE Quote'] = await testAPI(
    `${BASE_URL}/api/bse/quote?symbol=500325`,
    'BSE Quote (Reliance)'
  );
  
  // Test IPO APIs
  console.log('\n📋 IPO APIs');
  console.log('-'.repeat(70));
  results['NSE IPOs'] = await testAPI(
    `${BASE_URL}/api/nse/ipos`,
    'NSE IPOs'
  );
  
  results['BSE IPOs'] = await testAPI(
    `${BASE_URL}/api/bse/ipos`,
    'BSE IPOs'
  );
  
  results['Chittorgarh IPOs'] = await testAPI(
    `${BASE_URL}/api/chittorgarh/ipos`,
    'Chittorgarh IPOs'
  );
  
  results['IPO Alerts'] = await testAPI(
    `${BASE_URL}/api/ipoalerts/list`,
    'IPO Alerts List'
  );
  
  // Test Health
  console.log('\n🏥 HEALTH CHECK');
  console.log('-'.repeat(70));
  results['Health'] = await testAPI(
    `${BASE_URL}/api/health`,
    'Health Check'
  );
  
  // Summary
  console.log('\n' + '='.repeat(70));
  console.log('📊 TEST SUMMARY');
  console.log('='.repeat(70));
  
  const total = Object.keys(results).length;
  const passed = Object.values(results).filter(Boolean).length;
  const failed = total - passed;
  
  console.log(`\nTotal Tests: ${total}`);
  console.log(`✅ Passed: ${passed}`);
  console.log(`❌ Failed: ${failed}`);
  
  console.log('\nDetailed Results:');
  for (const [test, passed] of Object.entries(results)) {
    console.log(`  ${passed ? '✅' : '❌'} ${test}`);
  }
  
  if (failed === 0) {
    console.log('\n🎉 All tests passed!');
    process.exit(0);
  } else {
    console.log('\n⚠️  Some tests failed. Please review the errors above.');
    process.exit(1);
  }
}

main().catch(console.error);


