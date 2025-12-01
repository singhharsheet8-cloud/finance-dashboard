// Test script to verify all data sources are working

import { getStockQuoteMultiSource } from '../lib/api/stocks/multi-source';
import { getMFDataMultiSource, getMFDetails } from '../lib/api/indian-mf-api';
import { getIPOsMultiSource } from '../lib/api/ipos/multi-source';
import { scrapeMoneycontrolMFEnhanced } from '../lib/utils/enhanced-scrapers';
import { logger } from '../lib/utils/logger';

// Test stocks
const TEST_STOCKS = ['RELIANCE', 'TCS', 'INFY'];

// Test mutual funds
const TEST_MF_SCHEMES = ['120503', '120504', '120505']; // ICICI, Nippon, DSP

// Test results
interface TestResult {
  source: string;
  type: 'stock' | 'mf' | 'ipo';
  success: boolean;
  data?: any;
  error?: string;
  duration: number;
}

const results: TestResult[] = [];

async function testStockSources() {
  console.log('\n📈 Testing Stock Data Sources...\n');
  
  for (const symbol of TEST_STOCKS) {
    const startTime = Date.now();
    try {
      console.log(`Testing stock: ${symbol}`);
      const data = await getStockQuoteMultiSource(symbol);
      const duration = Date.now() - startTime;
      
      if (data && data.price > 0) {
        results.push({
          source: 'Multi-source',
          type: 'stock',
          success: true,
          data: {
            symbol: data.symbol,
            name: data.name,
            price: data.price,
            change: data.change,
            changePercent: data.changePercent,
          },
          duration,
        });
        console.log(`✅ ${symbol}: ₹${data.price} (${data.changePercent?.toFixed(2)}%)`);
      } else {
        results.push({
          source: 'Multi-source',
          type: 'stock',
          success: false,
          error: 'No valid data returned',
          duration,
        });
        console.log(`❌ ${symbol}: No data`);
      }
    } catch (error) {
      const duration = Date.now() - startTime;
      results.push({
        source: 'Multi-source',
        type: 'stock',
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        duration,
      });
      console.log(`❌ ${symbol}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}

async function testMFSources() {
  console.log('\n💰 Testing Mutual Fund Data Sources...\n');
  
  for (const schemeCode of TEST_MF_SCHEMES) {
    const startTime = Date.now();
    try {
      console.log(`Testing MF: ${schemeCode}`);
      
      // Test basic MF data
      const basicData = await getMFDataMultiSource(schemeCode);
      const basicDuration = Date.now() - startTime;
      
      if (basicData && basicData.nav > 0) {
        results.push({
          source: 'Multi-source (Basic)',
          type: 'mf',
          success: true,
          data: {
            schemeCode: basicData.schemeCode,
            schemeName: basicData.schemeName,
            nav: basicData.nav,
            category: basicData.category,
          },
          duration: basicDuration,
        });
        console.log(`✅ Basic: ${basicData.schemeName} - NAV: ₹${basicData.nav}`);
      } else {
        results.push({
          source: 'Multi-source (Basic)',
          type: 'mf',
          success: false,
          error: 'No valid NAV data',
          duration: basicDuration,
        });
        console.log(`❌ Basic: No NAV data`);
      }
      
      // Test detailed MF data from Moneycontrol
      const detailedStartTime = Date.now();
      try {
        const detailedData = await scrapeMoneycontrolMFEnhanced(schemeCode);
        const detailedDuration = Date.now() - detailedStartTime;
        
        if (detailedData && (detailedData.nav || detailedData.aum)) {
          results.push({
            source: 'Moneycontrol (Enhanced)',
            type: 'mf',
            success: true,
            data: {
              schemeCode: detailedData.schemeCode,
              entityName: detailedData.entityName || detailedData.schemeName,
              aum: detailedData.aum,
              returns3Y: detailedData.returns3Y,
              sharpeRatio: detailedData.sharpeRatio,
              beta: detailedData.beta,
              largeCapAllocation: detailedData.largeCapAllocation,
            },
            duration: detailedDuration,
          });
          console.log(`✅ Enhanced: AUM: ₹${detailedData.aum}Cr, 3Y Return: ${detailedData.returns3Y}%`);
        } else {
          results.push({
            source: 'Moneycontrol (Enhanced)',
            type: 'mf',
            success: false,
            error: 'Incomplete data',
            duration: detailedDuration,
          });
          console.log(`⚠️ Enhanced: Incomplete data`);
        }
      } catch (error) {
        const detailedDuration = Date.now() - detailedStartTime;
        results.push({
          source: 'Moneycontrol (Enhanced)',
          type: 'mf',
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error',
          duration: detailedDuration,
        });
        console.log(`❌ Enhanced: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
      
    } catch (error) {
      const duration = Date.now() - startTime;
      results.push({
        source: 'Multi-source',
        type: 'mf',
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        duration,
      });
      console.log(`❌ ${schemeCode}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}

async function testIPOSources() {
  console.log('\n📋 Testing IPO Data Sources...\n');
  
  const startTime = Date.now();
  try {
    console.log('Fetching upcoming IPOs...');
    const ipos = await getIPOsMultiSource('upcoming');
    const duration = Date.now() - startTime;
    
    if (ipos && ipos.length > 0) {
      results.push({
        source: 'Multi-source',
        type: 'ipo',
        success: true,
        data: {
          count: ipos.length,
          samples: ipos.slice(0, 3).map(ipo => ({
            companyName: ipo.companyName,
            issueSize: ipo.issueSize,
            status: ipo.status,
          })),
        },
        duration,
      });
      console.log(`✅ Found ${ipos.length} upcoming IPOs`);
      ipos.slice(0, 3).forEach(ipo => {
        console.log(`   - ${ipo.companyName}: ₹${ipo.issueSize}Cr`);
      });
    } else {
      results.push({
        source: 'Multi-source',
        type: 'ipo',
        success: false,
        error: 'No IPOs found',
        duration,
      });
      console.log(`❌ No IPOs found`);
    }
  } catch (error) {
    const duration = Date.now() - startTime;
    results.push({
      source: 'Multi-source',
      type: 'ipo',
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      duration,
    });
    console.log(`❌ IPO fetch failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

async function testAPIEndpoints() {
  console.log('\n🔌 Testing API Endpoints...\n');
  
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  
  // Test NSE quote
  try {
    console.log('Testing /api/nse/quote...');
    const startTime = Date.now();
    const response = await fetch(`${baseUrl}/api/nse/quote?symbol=RELIANCE`);
    const duration = Date.now() - startTime;
    
    if (response.ok) {
      const data = await response.json();
      results.push({
        source: '/api/nse/quote',
        type: 'stock',
        success: true,
        data: { symbol: data.symbol, price: data.price },
        duration,
      });
      console.log(`✅ NSE: ${data.symbol} - ₹${data.price}`);
    } else {
      results.push({
        source: '/api/nse/quote',
        type: 'stock',
        success: false,
        error: `HTTP ${response.status}`,
        duration,
      });
      console.log(`❌ NSE: HTTP ${response.status}`);
    }
  } catch (error) {
    console.log(`❌ NSE API: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
  
  // Test MF detailed
  try {
    console.log('Testing /api/mf/detailed...');
    const startTime = Date.now();
    const response = await fetch(`${baseUrl}/api/mf/detailed?schemeCode=120503`);
    const duration = Date.now() - startTime;
    
    if (response.ok) {
      const data = await response.json();
      results.push({
        source: '/api/mf/detailed',
        type: 'mf',
        success: true,
        data: {
          schemeCode: data.schemeCode,
          aum: data.aum,
          returns3Y: data.returns3Y,
        },
        duration,
      });
      console.log(`✅ MF Detailed: AUM ₹${data.aum}Cr, 3Y Return: ${data.returns3Y}%`);
    } else {
      results.push({
        source: '/api/mf/detailed',
        type: 'mf',
        success: false,
        error: `HTTP ${response.status}`,
        duration,
      });
      console.log(`❌ MF Detailed: HTTP ${response.status}`);
    }
  } catch (error) {
    console.log(`❌ MF Detailed API: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
  
  // Test health endpoint
  try {
    console.log('Testing /api/health...');
    const startTime = Date.now();
    const response = await fetch(`${baseUrl}/api/health`);
    const duration = Date.now() - startTime;
    
    if (response.ok) {
      const data = await response.json();
      results.push({
        source: '/api/health',
        type: 'stock',
        success: true,
        data: { status: data.status, uptime: data.uptime },
        duration,
      });
      console.log(`✅ Health: ${data.status}, Uptime: ${data.uptime}s`);
    } else {
      results.push({
        source: '/api/health',
        type: 'stock',
        success: false,
        error: `HTTP ${response.status}`,
        duration,
      });
      console.log(`❌ Health: HTTP ${response.status}`);
    }
  } catch (error) {
    console.log(`❌ Health API: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

async function runAllTests() {
  console.log('🧪 Starting Data Source Tests...\n');
  console.log('='.repeat(60));
  
  await testStockSources();
  await testMFSources();
  await testIPOSources();
  await testAPIEndpoints();
  
  // Summary
  console.log('\n' + '='.repeat(60));
  console.log('\n📊 Test Summary\n');
  
  const successful = results.filter(r => r.success).length;
  const failed = results.filter(r => !r.success).length;
  const avgDuration = results.reduce((sum, r) => sum + r.duration, 0) / results.length;
  
  console.log(`Total Tests: ${results.length}`);
  console.log(`✅ Successful: ${successful}`);
  console.log(`❌ Failed: ${failed}`);
  console.log(`⏱️  Average Duration: ${avgDuration.toFixed(0)}ms\n`);
  
  console.log('Detailed Results:');
  results.forEach(result => {
    const icon = result.success ? '✅' : '❌';
    console.log(`${icon} ${result.source} (${result.type}): ${result.success ? 'OK' : result.error} [${result.duration}ms]`);
  });
  
  return {
    total: results.length,
    successful,
    failed,
    avgDuration,
    results,
  };
}

// Run if executed directly
if (require.main === module) {
  runAllTests()
    .then(summary => {
      process.exit(summary.failed > 0 ? 1 : 0);
    })
    .catch(error => {
      console.error('Test execution failed:', error);
      process.exit(1);
    });
}

export { runAllTests, testStockSources, testMFSources, testIPOSources, testAPIEndpoints };



import { getStockQuoteMultiSource } from '../lib/api/stocks/multi-source';
import { getMFDataMultiSource, getMFDetails } from '../lib/api/indian-mf-api';
import { getIPOsMultiSource } from '../lib/api/ipos/multi-source';
import { scrapeMoneycontrolMFEnhanced } from '../lib/utils/enhanced-scrapers';
import { logger } from '../lib/utils/logger';

// Test stocks
const TEST_STOCKS = ['RELIANCE', 'TCS', 'INFY'];

// Test mutual funds
const TEST_MF_SCHEMES = ['120503', '120504', '120505']; // ICICI, Nippon, DSP

// Test results
interface TestResult {
  source: string;
  type: 'stock' | 'mf' | 'ipo';
  success: boolean;
  data?: any;
  error?: string;
  duration: number;
}

const results: TestResult[] = [];

async function testStockSources() {
  console.log('\n📈 Testing Stock Data Sources...\n');
  
  for (const symbol of TEST_STOCKS) {
    const startTime = Date.now();
    try {
      console.log(`Testing stock: ${symbol}`);
      const data = await getStockQuoteMultiSource(symbol);
      const duration = Date.now() - startTime;
      
      if (data && data.price > 0) {
        results.push({
          source: 'Multi-source',
          type: 'stock',
          success: true,
          data: {
            symbol: data.symbol,
            name: data.name,
            price: data.price,
            change: data.change,
            changePercent: data.changePercent,
          },
          duration,
        });
        console.log(`✅ ${symbol}: ₹${data.price} (${data.changePercent?.toFixed(2)}%)`);
      } else {
        results.push({
          source: 'Multi-source',
          type: 'stock',
          success: false,
          error: 'No valid data returned',
          duration,
        });
        console.log(`❌ ${symbol}: No data`);
      }
    } catch (error) {
      const duration = Date.now() - startTime;
      results.push({
        source: 'Multi-source',
        type: 'stock',
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        duration,
      });
      console.log(`❌ ${symbol}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}

async function testMFSources() {
  console.log('\n💰 Testing Mutual Fund Data Sources...\n');
  
  for (const schemeCode of TEST_MF_SCHEMES) {
    const startTime = Date.now();
    try {
      console.log(`Testing MF: ${schemeCode}`);
      
      // Test basic MF data
      const basicData = await getMFDataMultiSource(schemeCode);
      const basicDuration = Date.now() - startTime;
      
      if (basicData && basicData.nav > 0) {
        results.push({
          source: 'Multi-source (Basic)',
          type: 'mf',
          success: true,
          data: {
            schemeCode: basicData.schemeCode,
            schemeName: basicData.schemeName,
            nav: basicData.nav,
            category: basicData.category,
          },
          duration: basicDuration,
        });
        console.log(`✅ Basic: ${basicData.schemeName} - NAV: ₹${basicData.nav}`);
      } else {
        results.push({
          source: 'Multi-source (Basic)',
          type: 'mf',
          success: false,
          error: 'No valid NAV data',
          duration: basicDuration,
        });
        console.log(`❌ Basic: No NAV data`);
      }
      
      // Test detailed MF data from Moneycontrol
      const detailedStartTime = Date.now();
      try {
        const detailedData = await scrapeMoneycontrolMFEnhanced(schemeCode);
        const detailedDuration = Date.now() - detailedStartTime;
        
        if (detailedData && (detailedData.nav || detailedData.aum)) {
          results.push({
            source: 'Moneycontrol (Enhanced)',
            type: 'mf',
            success: true,
            data: {
              schemeCode: detailedData.schemeCode,
              entityName: detailedData.entityName || detailedData.schemeName,
              aum: detailedData.aum,
              returns3Y: detailedData.returns3Y,
              sharpeRatio: detailedData.sharpeRatio,
              beta: detailedData.beta,
              largeCapAllocation: detailedData.largeCapAllocation,
            },
            duration: detailedDuration,
          });
          console.log(`✅ Enhanced: AUM: ₹${detailedData.aum}Cr, 3Y Return: ${detailedData.returns3Y}%`);
        } else {
          results.push({
            source: 'Moneycontrol (Enhanced)',
            type: 'mf',
            success: false,
            error: 'Incomplete data',
            duration: detailedDuration,
          });
          console.log(`⚠️ Enhanced: Incomplete data`);
        }
      } catch (error) {
        const detailedDuration = Date.now() - detailedStartTime;
        results.push({
          source: 'Moneycontrol (Enhanced)',
          type: 'mf',
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error',
          duration: detailedDuration,
        });
        console.log(`❌ Enhanced: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
      
    } catch (error) {
      const duration = Date.now() - startTime;
      results.push({
        source: 'Multi-source',
        type: 'mf',
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        duration,
      });
      console.log(`❌ ${schemeCode}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}

async function testIPOSources() {
  console.log('\n📋 Testing IPO Data Sources...\n');
  
  const startTime = Date.now();
  try {
    console.log('Fetching upcoming IPOs...');
    const ipos = await getIPOsMultiSource('upcoming');
    const duration = Date.now() - startTime;
    
    if (ipos && ipos.length > 0) {
      results.push({
        source: 'Multi-source',
        type: 'ipo',
        success: true,
        data: {
          count: ipos.length,
          samples: ipos.slice(0, 3).map(ipo => ({
            companyName: ipo.companyName,
            issueSize: ipo.issueSize,
            status: ipo.status,
          })),
        },
        duration,
      });
      console.log(`✅ Found ${ipos.length} upcoming IPOs`);
      ipos.slice(0, 3).forEach(ipo => {
        console.log(`   - ${ipo.companyName}: ₹${ipo.issueSize}Cr`);
      });
    } else {
      results.push({
        source: 'Multi-source',
        type: 'ipo',
        success: false,
        error: 'No IPOs found',
        duration,
      });
      console.log(`❌ No IPOs found`);
    }
  } catch (error) {
    const duration = Date.now() - startTime;
    results.push({
      source: 'Multi-source',
      type: 'ipo',
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      duration,
    });
    console.log(`❌ IPO fetch failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

async function testAPIEndpoints() {
  console.log('\n🔌 Testing API Endpoints...\n');
  
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  
  // Test NSE quote
  try {
    console.log('Testing /api/nse/quote...');
    const startTime = Date.now();
    const response = await fetch(`${baseUrl}/api/nse/quote?symbol=RELIANCE`);
    const duration = Date.now() - startTime;
    
    if (response.ok) {
      const data = await response.json();
      results.push({
        source: '/api/nse/quote',
        type: 'stock',
        success: true,
        data: { symbol: data.symbol, price: data.price },
        duration,
      });
      console.log(`✅ NSE: ${data.symbol} - ₹${data.price}`);
    } else {
      results.push({
        source: '/api/nse/quote',
        type: 'stock',
        success: false,
        error: `HTTP ${response.status}`,
        duration,
      });
      console.log(`❌ NSE: HTTP ${response.status}`);
    }
  } catch (error) {
    console.log(`❌ NSE API: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
  
  // Test MF detailed
  try {
    console.log('Testing /api/mf/detailed...');
    const startTime = Date.now();
    const response = await fetch(`${baseUrl}/api/mf/detailed?schemeCode=120503`);
    const duration = Date.now() - startTime;
    
    if (response.ok) {
      const data = await response.json();
      results.push({
        source: '/api/mf/detailed',
        type: 'mf',
        success: true,
        data: {
          schemeCode: data.schemeCode,
          aum: data.aum,
          returns3Y: data.returns3Y,
        },
        duration,
      });
      console.log(`✅ MF Detailed: AUM ₹${data.aum}Cr, 3Y Return: ${data.returns3Y}%`);
    } else {
      results.push({
        source: '/api/mf/detailed',
        type: 'mf',
        success: false,
        error: `HTTP ${response.status}`,
        duration,
      });
      console.log(`❌ MF Detailed: HTTP ${response.status}`);
    }
  } catch (error) {
    console.log(`❌ MF Detailed API: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
  
  // Test health endpoint
  try {
    console.log('Testing /api/health...');
    const startTime = Date.now();
    const response = await fetch(`${baseUrl}/api/health`);
    const duration = Date.now() - startTime;
    
    if (response.ok) {
      const data = await response.json();
      results.push({
        source: '/api/health',
        type: 'stock',
        success: true,
        data: { status: data.status, uptime: data.uptime },
        duration,
      });
      console.log(`✅ Health: ${data.status}, Uptime: ${data.uptime}s`);
    } else {
      results.push({
        source: '/api/health',
        type: 'stock',
        success: false,
        error: `HTTP ${response.status}`,
        duration,
      });
      console.log(`❌ Health: HTTP ${response.status}`);
    }
  } catch (error) {
    console.log(`❌ Health API: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

async function runAllTests() {
  console.log('🧪 Starting Data Source Tests...\n');
  console.log('='.repeat(60));
  
  await testStockSources();
  await testMFSources();
  await testIPOSources();
  await testAPIEndpoints();
  
  // Summary
  console.log('\n' + '='.repeat(60));
  console.log('\n📊 Test Summary\n');
  
  const successful = results.filter(r => r.success).length;
  const failed = results.filter(r => !r.success).length;
  const avgDuration = results.reduce((sum, r) => sum + r.duration, 0) / results.length;
  
  console.log(`Total Tests: ${results.length}`);
  console.log(`✅ Successful: ${successful}`);
  console.log(`❌ Failed: ${failed}`);
  console.log(`⏱️  Average Duration: ${avgDuration.toFixed(0)}ms\n`);
  
  console.log('Detailed Results:');
  results.forEach(result => {
    const icon = result.success ? '✅' : '❌';
    console.log(`${icon} ${result.source} (${result.type}): ${result.success ? 'OK' : result.error} [${result.duration}ms]`);
  });
  
  return {
    total: results.length,
    successful,
    failed,
    avgDuration,
    results,
  };
}

// Run if executed directly
if (require.main === module) {
  runAllTests()
    .then(summary => {
      process.exit(summary.failed > 0 ? 1 : 0);
    })
    .catch(error => {
      console.error('Test execution failed:', error);
      process.exit(1);
    });
}

export { runAllTests, testStockSources, testMFSources, testIPOSources, testAPIEndpoints };


