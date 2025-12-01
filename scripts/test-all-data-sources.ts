// Comprehensive test script for all data sources (MFs, Stocks, IPOs)

import { logger } from '../lib/utils/logger';

async function testMFData() {
  console.log('\n🧪 Testing Mutual Funds Data Sources...\n');
  console.log('='.repeat(80));
  
  const testFunds = [
    { schemeCode: 'MPP002', name: 'Parag Parikh Flexi Cap Fund' },
    { schemeCode: 'MIB092', name: 'IDBI India Top 100 Equity Fund' },
    { schemeCode: 'MIMA031', name: 'Mirae Asset Large Cap Fund' },
  ];
  
  for (const fund of testFunds) {
    try {
      console.log(`\n📊 Testing: ${fund.name} (${fund.schemeCode})`);
      console.log('-'.repeat(80));
      
      const startTime = Date.now();
      const response = await fetch(`http://localhost:3000/api/mf/detailed?schemeCode=${fund.schemeCode}`);
      const duration = Date.now() - startTime;
      
      if (!response.ok) {
        console.error(`❌ HTTP ${response.status}: ${response.statusText}`);
        continue;
      }
      
      const data = await response.json();
      
      console.log(`✅ Response received in ${duration}ms`);
      console.log(`📋 Metrics extracted: ${Object.keys(data).length}`);
      
      // Count metrics by category
      const basicMetrics = ['schemeName', 'category', 'nav', 'aum', 'expenseRatio', 'benchmark'].filter(k => data[k] !== undefined).length;
      const returnsMetrics = ['returns1M', 'returns3M', 'returns6M', 'returns1Y', 'returns3Y', 'returns5Y', 'returns10Y'].filter(k => data[k] !== undefined).length;
      const sipReturnsMetrics = ['sipReturns3Y', 'sipReturns5Y', 'sipReturns10Y'].filter(k => data[k] !== undefined).length;
      const riskMetrics = ['beta', 'volatility', 'sharpeRatio', 'sortinoRatio', 'jensensAlpha', 'treynorRatio', 'informationRatio', 'maximumDrawdown'].filter(k => data[k] !== undefined).length;
      const allocationMetrics = ['largeCapAllocation', 'midCapAllocation', 'smallCapAllocation', 'top10HoldingsConcentration', 'turnoverRatio'].filter(k => data[k] !== undefined).length;
      
      console.log('\n📊 Metrics by Category:');
      console.log(`  - Basic Info: ${basicMetrics}/6`);
      console.log(`  - Returns: ${returnsMetrics}/7`);
      console.log(`  - SIP Returns: ${sipReturnsMetrics}/3`);
      console.log(`  - Risk Ratios: ${riskMetrics}/8`);
      console.log(`  - Allocations: ${allocationMetrics}/5`);
      
      // Show sample data
      console.log('\n📋 Sample Data:');
      if (data.schemeName) console.log(`  - Name: ${data.schemeName}`);
      if (data.nav) console.log(`  - NAV: ₹${data.nav.toFixed(2)}`);
      if (data.returns3Y) console.log(`  - 3Y Returns: ${data.returns3Y >= 0 ? '+' : ''}${data.returns3Y.toFixed(2)}%`);
      if (data.sharpeRatio) console.log(`  - Sharpe Ratio: ${data.sharpeRatio.toFixed(2)}`);
      if (data.beta) console.log(`  - Beta: ${data.beta.toFixed(2)}`);
      
    } catch (error) {
      console.error(`❌ Failed to test ${fund.schemeCode}:`, error instanceof Error ? error.message : error);
    }
  }
}

async function testStockData() {
  console.log('\n\n🧪 Testing Stocks Data Sources...\n');
  console.log('='.repeat(80));
  
  const testStocks = [
    { symbol: 'SRF', name: 'SRF Ltd' },
    { symbol: 'RELIANCE', name: 'Reliance Industries' },
    { symbol: 'TCS', name: 'TCS' },
  ];
  
  for (const stock of testStocks) {
    try {
      console.log(`\n📊 Testing: ${stock.name} (${stock.symbol})`);
      console.log('-'.repeat(80));
      
      const startTime = Date.now();
      const response = await fetch(`http://localhost:3000/api/stocks/detailed?symbol=${stock.symbol}`);
      const duration = Date.now() - startTime;
      
      if (!response.ok) {
        console.error(`❌ HTTP ${response.status}: ${response.statusText}`);
        continue;
      }
      
      const data = await response.json();
      
      console.log(`✅ Response received in ${duration}ms`);
      console.log(`📋 Metrics extracted: ${Object.keys(data).length}`);
      
      // Count metrics by category
      const priceMetrics = ['currentPrice', 'high', 'low', 'open', 'previousClose', 'high52Week', 'low52Week', 'change', 'changePercent', 'volume'].filter(k => data[k] !== undefined).length;
      const fundamentalMetrics = ['peRatio', 'pbRatio', 'dividendYield', 'marketCap', 'eps', 'pegRatio', 'priceToSales', 'evEbitda'].filter(k => data[k] !== undefined).length;
      const financialMetrics = ['roe', 'roce', 'debtToEquity', 'currentRatio', 'operatingMargin', 'netMargin'].filter(k => data[k] !== undefined).length;
      const ownershipMetrics = ['promoterHolding', 'fiiHolding', 'diiHolding', 'publicHolding'].filter(k => data[k] !== undefined).length;
      const companyMetrics = ['sector', 'industry', 'description', 'listingDate', 'isin', 'bseCode', 'nseCode'].filter(k => data[k] !== undefined).length;
      
      console.log('\n📊 Metrics by Category:');
      console.log(`  - Price Metrics: ${priceMetrics}/10`);
      console.log(`  - Fundamental Ratios: ${fundamentalMetrics}/8`);
      console.log(`  - Financial Ratios: ${financialMetrics}/6`);
      console.log(`  - Ownership: ${ownershipMetrics}/4`);
      console.log(`  - Company Info: ${companyMetrics}/7`);
      
      // Show sample data
      console.log('\n📋 Sample Data:');
      if (data.name) console.log(`  - Name: ${data.name}`);
      if (data.currentPrice) console.log(`  - Price: ₹${data.currentPrice.toFixed(2)}`);
      if (data.changePercent) console.log(`  - Change: ${data.changePercent >= 0 ? '+' : ''}${data.changePercent.toFixed(2)}%`);
      if (data.peRatio) console.log(`  - P/E Ratio: ${data.peRatio.toFixed(2)}`);
      if (data.roe) console.log(`  - ROE: ${data.roe.toFixed(2)}%`);
      if (data.sector) console.log(`  - Sector: ${data.sector}`);
      
    } catch (error) {
      console.error(`❌ Failed to test ${stock.symbol}:`, error instanceof Error ? error.message : error);
    }
  }
}

async function testIPOData() {
  console.log('\n\n🧪 Testing IPO Data Sources...\n');
  console.log('='.repeat(80));
  
  const sources = [
    { name: 'NSE IPOs', endpoint: '/api/nse/ipos' },
    { name: 'BSE IPOs', endpoint: '/api/bse/ipos' },
    { name: 'Chittorgarh IPOs', endpoint: '/api/chittorgarh/ipos' },
    { name: 'IPO Alerts', endpoint: '/api/ipoalerts/list' },
  ];
  
  for (const source of sources) {
    try {
      console.log(`\n📊 Testing: ${source.name}`);
      console.log('-'.repeat(80));
      
      const startTime = Date.now();
      const response = await fetch(`http://localhost:3000${source.endpoint}`);
      const duration = Date.now() - startTime;
      
      if (!response.ok) {
        console.error(`❌ HTTP ${response.status}: ${response.statusText}`);
        continue;
      }
      
      const data = await response.json();
      const ipos = Array.isArray(data) ? data : [];
      
      console.log(`✅ Response received in ${duration}ms`);
      console.log(`📋 IPOs found: ${ipos.length}`);
      
      if (ipos.length > 0) {
        console.log('\n📋 Sample IPOs:');
        ipos.slice(0, 3).forEach((ipo: any, index: number) => {
          console.log(`\n${index + 1}. ${ipo.companyName || 'N/A'}`);
          if (ipo.symbol) console.log(`   - Symbol: ${ipo.symbol}`);
          if (ipo.issueSize) console.log(`   - Issue Size: ₹${(ipo.issueSize / 10000000).toFixed(2)} Cr`);
          if (ipo.priceRange) console.log(`   - Price Range: ₹${ipo.priceRange.min} - ₹${ipo.priceRange.max}`);
          if (ipo.openDate) console.log(`   - Opens: ${new Date(ipo.openDate).toLocaleDateString()}`);
          if (ipo.listingGain !== undefined) console.log(`   - Listing Gain: ${ipo.listingGain >= 0 ? '+' : ''}${ipo.listingGain.toFixed(1)}%`);
        });
      }
      
    } catch (error) {
      console.error(`❌ Failed to test ${source.name}:`, error instanceof Error ? error.message : error);
    }
  }
}

async function main() {
  console.log('🚀 Comprehensive Data Source Testing\n');
  console.log('Testing all data sources for MFs, Stocks, and IPOs...\n');
  
  try {
    await testMFData();
    await testStockData();
    await testIPOData();
    
    console.log('\n\n✅ All tests completed!\n');
  } catch (error) {
    console.error('❌ Test suite failed:', error instanceof Error ? error.message : error);
    process.exit(1);
  }
}

main();


