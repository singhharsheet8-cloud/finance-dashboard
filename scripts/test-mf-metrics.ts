// Test script to verify MF metrics extraction and GPT calculation

import { scrapeMoneycontrolComprehensive } from '../lib/utils/moneycontrol-comprehensive-scraper';
import { calculateMissingMFMetrics } from '../lib/utils/mf-metrics-calculator';
import { logger } from '../lib/utils/logger';

async function testMFMetrics(schemeCode: string) {
  console.log(`\n🧪 Testing MF Metrics Extraction for: ${schemeCode}\n`);
  console.log('='.repeat(80));
  
  try {
    // Step 1: Scrape Moneycontrol
    console.log('\n📊 Step 1: Scraping Moneycontrol...');
    const scrapedData = await scrapeMoneycontrolComprehensive(schemeCode);
    
    console.log(`\n✅ Scraped ${Object.keys(scrapedData).length} metrics from Moneycontrol:`);
    console.log('\n📋 Basic Info:');
    console.log(`  - Scheme Name: ${scrapedData.schemeName || 'N/A'}`);
    console.log(`  - Category: ${scrapedData.category || 'N/A'}`);
    console.log(`  - Benchmark: ${scrapedData.benchmark || 'N/A'}`);
    console.log(`  - NAV: ₹${scrapedData.nav || 'N/A'}`);
    console.log(`  - AUM: ₹${scrapedData.aum ? scrapedData.aum.toFixed(2) + ' Cr' : 'N/A'}`);
    console.log(`  - Expense Ratio: ${scrapedData.expenseRatio ? scrapedData.expenseRatio + '%' : 'N/A'}`);
    
    console.log('\n📈 Returns:');
    console.log(`  - 1M: ${scrapedData.returns1M !== undefined ? scrapedData.returns1M + '%' : '❌ Missing'}`);
    console.log(`  - 3M: ${scrapedData.returns3M !== undefined ? scrapedData.returns3M + '%' : '❌ Missing'}`);
    console.log(`  - 6M: ${scrapedData.returns6M !== undefined ? scrapedData.returns6M + '%' : '❌ Missing'}`);
    console.log(`  - 1Y: ${scrapedData.returns1Y !== undefined ? scrapedData.returns1Y + '%' : '❌ Missing'}`);
    console.log(`  - 3Y: ${scrapedData.returns3Y !== undefined ? scrapedData.returns3Y + '%' : '❌ Missing'}`);
    console.log(`  - 5Y: ${scrapedData.returns5Y !== undefined ? scrapedData.returns5Y + '%' : '❌ Missing'}`);
    console.log(`  - 10Y: ${scrapedData.returns10Y !== undefined ? scrapedData.returns10Y + '%' : '❌ Missing'}`);
    
    console.log('\n💰 SIP Returns:');
    console.log(`  - 3Y: ${scrapedData.sipReturns3Y !== undefined ? scrapedData.sipReturns3Y + '%' : '❌ Missing'}`);
    console.log(`  - 5Y: ${scrapedData.sipReturns5Y !== undefined ? scrapedData.sipReturns5Y + '%' : '❌ Missing'}`);
    console.log(`  - 10Y: ${scrapedData.sipReturns10Y !== undefined ? scrapedData.sipReturns10Y + '%' : '❌ Missing'}`);
    
    console.log('\n📊 Risk Ratios:');
    console.log(`  - Beta: ${scrapedData.beta !== undefined ? scrapedData.beta : '❌ Missing'}`);
    console.log(`  - Volatility: ${scrapedData.volatility !== undefined ? scrapedData.volatility + '%' : '❌ Missing'}`);
    console.log(`  - Sharpe Ratio: ${scrapedData.sharpeRatio !== undefined ? scrapedData.sharpeRatio : '❌ Missing'}`);
    console.log(`  - Sortino Ratio: ${scrapedData.sortinoRatio !== undefined ? scrapedData.sortinoRatio : '❌ Missing'}`);
    console.log(`  - Jensen's Alpha: ${scrapedData.jensensAlpha !== undefined ? scrapedData.jensensAlpha : '❌ Missing'}`);
    console.log(`  - Treynor Ratio: ${scrapedData.treynorRatio !== undefined ? scrapedData.treynorRatio : '❌ Missing'}`);
    console.log(`  - Information Ratio: ${scrapedData.informationRatio !== undefined ? scrapedData.informationRatio : '❌ Missing'}`);
    console.log(`  - Maximum Drawdown: ${scrapedData.maximumDrawdown !== undefined ? scrapedData.maximumDrawdown + '%' : '❌ Missing'}`);
    
    console.log('\n🎯 Capture Ratios:');
    console.log(`  - Upside Capture: ${scrapedData.upsideCaptureRatio !== undefined ? scrapedData.upsideCaptureRatio + '%' : '❌ Missing'}`);
    console.log(`  - Downside Capture: ${scrapedData.downsideCaptureRatio !== undefined ? scrapedData.downsideCaptureRatio + '%' : '❌ Missing'}`);
    
    console.log('\n📦 Allocations:');
    console.log(`  - Large Cap: ${scrapedData.largeCapAllocation !== undefined ? scrapedData.largeCapAllocation + '%' : '❌ Missing'}`);
    console.log(`  - Mid Cap: ${scrapedData.midCapAllocation !== undefined ? scrapedData.midCapAllocation + '%' : '❌ Missing'}`);
    console.log(`  - Small Cap: ${scrapedData.smallCapAllocation !== undefined ? scrapedData.smallCapAllocation + '%' : '❌ Missing'}`);
    console.log(`  - Top 10 Holdings: ${scrapedData.top10HoldingsConcentration !== undefined ? scrapedData.top10HoldingsConcentration + '%' : '❌ Missing'}`);
    console.log(`  - Turnover Ratio: ${scrapedData.turnoverRatio !== undefined ? scrapedData.turnoverRatio + '%' : '❌ Missing'}`);
    
    // Count metrics
    const allMetrics = [
      'returns1M', 'returns3M', 'returns6M', 'returns1Y', 'returns3Y', 'returns5Y', 'returns10Y',
      'sipReturns3Y', 'sipReturns5Y', 'sipReturns10Y',
      'beta', 'volatility', 'sharpeRatio', 'sortinoRatio', 'jensensAlpha', 'treynorRatio',
      'informationRatio', 'maximumDrawdown',
      'upsideCaptureRatio', 'downsideCaptureRatio',
      'largeCapAllocation', 'midCapAllocation', 'smallCapAllocation',
      'top10HoldingsConcentration', 'turnoverRatio',
    ];
    
    const extractedCount = allMetrics.filter(m => scrapedData[m] !== undefined && scrapedData[m] !== null).length;
    const totalCount = allMetrics.length;
    const coverage = ((extractedCount / totalCount) * 100).toFixed(1);
    
    console.log(`\n📊 Coverage: ${extractedCount}/${totalCount} metrics (${coverage}%)`);
    
    // Step 2: Calculate missing metrics using GPT
    if (extractedCount < totalCount) {
      console.log('\n🤖 Step 2: Calculating missing metrics using GPT-5.1-mini with web search...');
      console.log('⏳ This may take 30-60 seconds...\n');
      
      const missingMetrics = await calculateMissingMFMetrics(scrapedData, scrapedData);
      
      console.log(`\n✅ GPT calculated ${Object.keys(missingMetrics).length} missing metrics:`);
      
      // Show what GPT added
      for (const [key, value] of Object.entries(missingMetrics)) {
        if (value !== null && value !== undefined) {
          const displayValue = typeof value === 'number' 
            ? (key.includes('return') || key.includes('Ratio') || key.includes('Capture') || key.includes('Allocation') || key.includes('Alpha') || key.includes('Beta') || key.includes('Drawdown') || key.includes('Volatility') || key.includes('Turnover'))
              ? value.toFixed(2) + (key.includes('return') || key.includes('Capture') || key.includes('Allocation') || key.includes('Drawdown') || key.includes('Volatility') || key.includes('Turnover') ? '%' : '')
              : value.toString()
            : value;
          console.log(`  ✅ ${key}: ${displayValue}`);
        }
      }
      
      // Merge GPT results
      const finalData = { ...scrapedData, ...missingMetrics };
      
      // Final count
      const finalCount = allMetrics.filter(m => finalData[m] !== undefined && finalData[m] !== null).length;
      const finalCoverage = ((finalCount / totalCount) * 100).toFixed(1);
      
      console.log(`\n🎉 Final Coverage: ${finalCount}/${totalCount} metrics (${finalCoverage}%)`);
      
      return finalData;
    } else {
      console.log('\n✅ All metrics extracted! No GPT calculation needed.');
      return scrapedData;
    }
    
  } catch (error) {
    console.error('\n❌ Error:', error);
    throw error;
  }
}

// Test with Parag Parikh Flexi Cap Fund
const schemeCode = process.argv[2] || 'MPP002';

testMFMetrics(schemeCode)
  .then(() => {
    console.log('\n✅ Test completed successfully!\n');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Test failed:', error);
    process.exit(1);
  });


