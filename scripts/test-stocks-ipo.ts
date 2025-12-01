// Test script for Stocks and IPO endpoints

import { logger } from '../lib/utils/logger';
import { scrapeMoneycontrolStockComprehensive } from '../lib/utils/moneycontrol-stock-comprehensive-scraper';
import { getIPOsMultiSource } from '../lib/api/ipos/multi-source';

async function testStocks() {
  console.log('\n🧪 Testing Stocks API...\n');
  console.log('='.repeat(80));
  
  const testStocks = [
    { symbol: 'SRF', companyName: 'SRF Ltd', sector: 'chemicals' },
    { symbol: 'RELIANCE', companyName: 'Reliance Industries', sector: 'oil' },
  ];
  
  for (const stock of testStocks) {
    try {
      console.log(`\n📊 Testing: ${stock.symbol} (${stock.companyName})`);
      console.log('-'.repeat(80));
      
      const startTime = Date.now();
      const data = await scrapeMoneycontrolStockComprehensive(
        stock.symbol,
        stock.companyName,
        stock.sector
      );
      const duration = Date.now() - startTime;
      
      console.log(`✅ Scraped ${Object.keys(data).length} metrics in ${duration}ms`);
      
      // Display key metrics
      console.log('\n📋 Key Metrics:');
      console.log(`  - Name: ${data.name || 'N/A'}`);
      console.log(`  - Current Price: ₹${data.currentPrice || 'N/A'}`);
      console.log(`  - Change: ${data.change || 'N/A'} (${data.changePercent || 'N/A'}%)`);
      console.log(`  - Market Cap: ₹${data.marketCap ? (data.marketCap / 10000).toFixed(2) + ' Cr' : 'N/A'}`);
      console.log(`  - P/E Ratio: ${data.peRatio || 'N/A'}`);
      console.log(`  - P/B Ratio: ${data.pbRatio || 'N/A'}`);
      console.log(`  - ROE: ${data.roe || 'N/A'}%`);
      console.log(`  - ROCE: ${data.roce || 'N/A'}%`);
      console.log(`  - Sector: ${data.sector || 'N/A'}`);
      console.log(`  - Industry: ${data.industry || 'N/A'}`);
      
      // Count metrics by category
      const priceMetrics = ['currentPrice', 'high', 'low', 'open', 'previousClose', 'high52Week', 'low52Week'].filter(k => data[k] !== undefined).length;
      const fundamentalMetrics = ['peRatio', 'pbRatio', 'dividendYield', 'eps', 'pegRatio', 'priceToSales', 'evEbitda'].filter(k => data[k] !== undefined).length;
      const financialMetrics = ['roe', 'roce', 'debtToEquity', 'currentRatio', 'operatingMargin', 'netMargin'].filter(k => data[k] !== undefined).length;
      const ownershipMetrics = ['promoterHolding', 'fiiHolding', 'diiHolding', 'publicHolding'].filter(k => data[k] !== undefined).length;
      
      console.log('\n📊 Metrics by Category:');
      console.log(`  - Price Metrics: ${priceMetrics}/7`);
      console.log(`  - Fundamental Ratios: ${fundamentalMetrics}/7`);
      console.log(`  - Financial Ratios: ${financialMetrics}/6`);
      console.log(`  - Ownership: ${ownershipMetrics}/4`);
      
    } catch (error) {
      console.error(`❌ Failed to scrape ${stock.symbol}:`, error instanceof Error ? error.message : error);
    }
  }
}

async function testIPOs() {
  console.log('\n\n🧪 Testing IPO APIs...\n');
  console.log('='.repeat(80));
  
  try {
    console.log('\n📊 Testing Multi-Source IPO Fetching...');
    console.log('-'.repeat(80));
    
    const startTime = Date.now();
    const ipos = await getIPOsMultiSource('upcoming');
    const duration = Date.now() - startTime;
    
    console.log(`✅ Fetched ${ipos.length} upcoming IPOs in ${duration}ms`);
    
    if (ipos.length > 0) {
      console.log('\n📋 Sample IPOs:');
      ipos.slice(0, 3).forEach((ipo, index) => {
        console.log(`\n${index + 1}. ${ipo.companyName || 'N/A'}`);
        console.log(`   - Symbol: ${ipo.symbol || 'N/A'}`);
        console.log(`   - Issue Size: ₹${ipo.issueSize ? (ipo.issueSize / 10000000).toFixed(2) + ' Cr' : 'N/A'}`);
        console.log(`   - Price Range: ₹${ipo.priceRange?.min || 'N/A'} - ₹${ipo.priceRange?.max || 'N/A'}`);
        console.log(`   - Open Date: ${ipo.openDate || 'N/A'}`);
        console.log(`   - Close Date: ${ipo.closeDate || 'N/A'}`);
        console.log(`   - Status: ${ipo.status || 'N/A'}`);
        if (ipo.subscription) {
          console.log(`   - Subscription: QIB: ${ipo.subscription.qib || 'N/A'}x, Retail: ${ipo.subscription.retail || 'N/A'}x`);
        }
      });
    } else {
      console.log('⚠️ No IPOs found');
    }
    
    // Test past IPOs
    console.log('\n\n📊 Testing Past IPOs...');
    console.log('-'.repeat(80));
    
    const pastStartTime = Date.now();
    const pastIPOs = await getIPOsMultiSource('past');
    const pastDuration = Date.now() - pastStartTime;
    
    console.log(`✅ Fetched ${pastIPOs.length} past IPOs in ${pastDuration}ms`);
    
    if (pastIPOs.length > 0) {
      console.log('\n📋 Sample Past IPOs:');
      pastIPOs.slice(0, 3).forEach((ipo, index) => {
        console.log(`\n${index + 1}. ${ipo.companyName || 'N/A'}`);
        console.log(`   - Symbol: ${ipo.symbol || 'N/A'}`);
        console.log(`   - Listing Date: ${ipo.listingDate || 'N/A'}`);
        console.log(`   - Listing Gain: ${ipo.listingGain || 'N/A'}%`);
        console.log(`   - Current Price: ₹${ipo.currentPrice || 'N/A'}`);
        console.log(`   - Status: ${ipo.status || 'N/A'}`);
      });
    }
    
  } catch (error) {
    console.error('❌ Failed to fetch IPOs:', error instanceof Error ? error.message : error);
  }
}

async function main() {
  try {
    await testStocks();
    await testIPOs();
    
    console.log('\n\n✅ All tests completed!\n');
  } catch (error) {
    console.error('❌ Test failed:', error instanceof Error ? error.message : error);
    process.exit(1);
  }
}

main();


