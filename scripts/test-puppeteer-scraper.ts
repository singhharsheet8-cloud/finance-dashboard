// Comprehensive test script for Puppeteer scraper
// Tests both MF and Stock extraction

import { logger } from '../lib/utils/logger';
import { scrapeMoneycontrolMFWithPuppeteer } from '../lib/utils/moneycontrol-puppeteer-scraper';
import { scrapeMoneycontrolStockWithPuppeteer } from '../lib/utils/moneycontrol-puppeteer-scraper';

// Test funds from the HTML files we have
const testMFs = [
  { schemeCode: 'MIB092', name: 'IDBI India Top 100 Equity Fund - Direct Plan - Growth' },
  { schemeCode: 'MDS076', name: 'DSP Small Cap Fund - Regular Plan - Growth' },
];

// Test stocks
const testStocks = [
  { symbol: 'SRF', name: 'SRF Ltd.', sector: 'diversified' },
  { symbol: 'HCI01', name: 'Himadri Speciality Chemical', sector: 'chemicals' },
];

// CSV fields to verify
const mfCSVFields = [
  'schemeCode', 'schemeName', 'category', 'benchmark', 'aum', 'shareOfCategoryAUM',
  'expenseRatio', 'returns1M', 'returns3M', 'returns6M', 'returns1Y', 'returns3Y',
  'returns5Y', 'returns10Y', 'sipReturns3Y', 'sipReturns5Y', 'sipReturns10Y',
  'beta', 'volatility', 'sharpeRatio', 'sortinoRatio', 'jensensAlpha',
  'treynorRatio', 'informationRatio', 'maximumDrawdown', 'upsideCaptureRatio',
  'downsideCaptureRatio', 'largeCapAllocation', 'midCapAllocation',
  'smallCapAllocation', 'top10HoldingsConcentration', 'turnoverRatio',
  'topSectors', 'topHoldings', 'fundManager', 'launchDate'
];

const stockFields = [
  'symbol', 'name', 'exchange', 'currentPrice', 'change', 'changePercent', 'volume',
  'marketCap', 'peRatio', 'pbRatio', 'dividendYield', 'high52Week', 'low52Week',
  'sector', 'roe', 'roce', 'debtToEquity', 'currentRatio', 'bookValue', 'faceValue',
  'eps', 'pegRatio', 'priceToSales', 'evEbitda', 'promoterHolding', 'fiiHolding',
  'diiHolding', 'publicHolding', 'description', 'listingDate', 'isin', 'bseCode',
  'nseCode', 'revenue', 'profit'
];

async function testMFExtraction() {
  logger.info('\n🧪 Testing MF Extraction with Puppeteer...');
  logger.info('='.repeat(60));
  
  const results: { schemeCode: string; coverage: number; missing: string[]; metrics: number }[] = [];
  
  for (const fund of testMFs) {
    logger.info(`\n📊 Testing: ${fund.name} (${fund.schemeCode})`);
    try {
      const startTime = Date.now();
      const data = await scrapeMoneycontrolMFWithPuppeteer(fund.schemeCode, fund.name);
      const duration = (Date.now() - startTime) / 1000;
      
      const extractedFields = Object.keys(data);
      const foundMetrics = mfCSVFields.filter(field => 
        extractedFields.includes(field) && data[field] !== undefined && data[field] !== null
      );
      const missingMetrics = mfCSVFields.filter(field => !foundMetrics.includes(field));
      const coverage = (foundMetrics.length / mfCSVFields.length) * 100;
      
      logger.info(`✅ Extracted ${foundMetrics.length}/${mfCSVFields.length} metrics (${coverage.toFixed(1)}% coverage) in ${duration.toFixed(2)}s`);
      logger.info(`   Metrics extracted: ${extractedFields.length} total fields`);
      
      if (missingMetrics.length > 0 && missingMetrics.length < 10) {
        logger.warn(`⚠️ Missing: ${missingMetrics.join(', ')}`);
      }
      
      // Show key metrics
      logger.info(`   Key Metrics:`);
      if (data.nav) logger.info(`     - NAV: ₹${data.nav.toFixed(4)}`);
      if (data.aum) logger.info(`     - AUM: ₹${data.aum.toFixed(2)} Cr`);
      if (data.returns3Y !== undefined) logger.info(`     - 3Y Return: ${data.returns3Y.toFixed(2)}%`);
      if (data.sharpeRatio !== undefined) logger.info(`     - Sharpe Ratio: ${data.sharpeRatio.toFixed(2)}`);
      if (data.beta !== undefined) logger.info(`     - Beta: ${data.beta.toFixed(2)}`);
      if (data.expenseRatio !== undefined) logger.info(`     - Expense Ratio: ${data.expenseRatio.toFixed(2)}%`);
      
      results.push({ 
        schemeCode: fund.schemeCode, 
        coverage, 
        missing: missingMetrics,
        metrics: extractedFields.length
      });
    } catch (error) {
      logger.error(`❌ Error for ${fund.schemeCode}:`, error as Error);
      results.push({ 
        schemeCode: fund.schemeCode, 
        coverage: 0, 
        missing: mfCSVFields,
        metrics: 0
      });
    }
  }
  
  logger.info(`\n📊 MF TEST SUMMARY`);
  logger.info('='.repeat(60));
  const avgCoverage = results.reduce((sum, r) => sum + r.coverage, 0) / results.length;
  const avgMetrics = results.reduce((sum, r) => sum + r.metrics, 0) / results.length;
  logger.info(`✅ Average Coverage: ${avgCoverage.toFixed(1)}%`);
  logger.info(`✅ Average Metrics Extracted: ${avgMetrics.toFixed(0)}`);
  logger.info(`\n📋 Results:`);
  results.forEach(r => {
    logger.info(`  ${r.coverage > 0 ? '✅' : '❌'} ${r.schemeCode}: ${r.coverage.toFixed(1)}% (${r.metrics} metrics)`);
  });
  
  return results;
}

async function testStockExtraction() {
  logger.info('\n🧪 Testing Stock Extraction with Puppeteer...');
  logger.info('='.repeat(60));
  
  const results: { symbol: string; coverage: number; missing: string[]; metrics: number }[] = [];
  
  for (const stock of testStocks) {
    logger.info(`\n📊 Testing: ${stock.name} (${stock.symbol})`);
    try {
      const startTime = Date.now();
      const data = await scrapeMoneycontrolStockWithPuppeteer(
        stock.symbol,
        stock.name,
        stock.sector
      );
      const duration = (Date.now() - startTime) / 1000;
      
      const extractedFields = Object.keys(data);
      const foundMetrics = stockFields.filter(field => 
        extractedFields.includes(field) && data[field] !== undefined && data[field] !== null
      );
      const missingMetrics = stockFields.filter(field => !foundMetrics.includes(field));
      const coverage = (foundMetrics.length / stockFields.length) * 100;
      
      logger.info(`✅ Extracted ${foundMetrics.length}/${stockFields.length} metrics (${coverage.toFixed(1)}% coverage) in ${duration.toFixed(2)}s`);
      logger.info(`   Metrics extracted: ${extractedFields.length} total fields`);
      
      if (missingMetrics.length > 0 && missingMetrics.length < 10) {
        logger.warn(`⚠️ Missing: ${missingMetrics.join(', ')}`);
      }
      
      // Show key metrics
      logger.info(`   Key Metrics:`);
      if (data.currentPrice) logger.info(`     - Current Price: ₹${data.currentPrice.toFixed(2)}`);
      if (data.marketCap) logger.info(`     - Market Cap: ₹${data.marketCap.toFixed(2)} Cr`);
      if (data.peRatio !== undefined) logger.info(`     - P/E Ratio: ${data.peRatio.toFixed(2)}`);
      if (data.roe !== undefined) logger.info(`     - ROE: ${data.roe.toFixed(2)}%`);
      if (data.sector) logger.info(`     - Sector: ${data.sector}`);
      
      results.push({ 
        symbol: stock.symbol, 
        coverage, 
        missing: missingMetrics,
        metrics: extractedFields.length
      });
    } catch (error) {
      logger.error(`❌ Error for ${stock.symbol}:`, error as Error);
      results.push({ 
        symbol: stock.symbol, 
        coverage: 0, 
        missing: stockFields,
        metrics: 0
      });
    }
  }
  
  logger.info(`\n📊 STOCK TEST SUMMARY`);
  logger.info('='.repeat(60));
  const avgCoverage = results.reduce((sum, r) => sum + r.coverage, 0) / results.length;
  const avgMetrics = results.reduce((sum, r) => sum + r.metrics, 0) / results.length;
  logger.info(`✅ Average Coverage: ${avgCoverage.toFixed(1)}%`);
  logger.info(`✅ Average Metrics Extracted: ${avgMetrics.toFixed(0)}`);
  logger.info(`\n📋 Results:`);
  results.forEach(r => {
    logger.info(`  ${r.coverage > 0 ? '✅' : '❌'} ${r.symbol}: ${r.coverage.toFixed(1)}% (${r.metrics} metrics)`);
  });
  
  return results;
}

async function runAllTests() {
  logger.info('\n🚀 Starting Comprehensive Puppeteer Scraper Tests');
  logger.info('='.repeat(60));
  
  try {
    const mfResults = await testMFExtraction();
    const stockResults = await testStockExtraction();
    
    logger.info('\n🎉 ALL TESTS COMPLETE!');
    logger.info('='.repeat(60));
    logger.info(`✅ MF Tests: ${mfResults.filter(r => r.coverage > 0).length}/${mfResults.length} passed`);
    logger.info(`✅ Stock Tests: ${stockResults.filter(r => r.coverage > 0).length}/${stockResults.length} passed`);
    
    const overallMFCoverage = mfResults.reduce((sum, r) => sum + r.coverage, 0) / mfResults.length;
    const overallStockCoverage = stockResults.reduce((sum, r) => sum + r.coverage, 0) / stockResults.length;
    
    logger.info(`\n📈 Overall Coverage:`);
    logger.info(`   - Mutual Funds: ${overallMFCoverage.toFixed(1)}%`);
    logger.info(`   - Stocks: ${overallStockCoverage.toFixed(1)}%`);
    
    if (overallMFCoverage >= 80 && overallStockCoverage >= 80) {
      logger.info(`\n🎊 SUCCESS! Coverage is excellent (>=80%)`);
    } else if (overallMFCoverage >= 50 && overallStockCoverage >= 50) {
      logger.info(`\n✅ GOOD! Coverage is acceptable (>=50%)`);
    } else {
      logger.info(`\n⚠️ Coverage needs improvement (<50%)`);
    }
    
  } catch (error) {
    logger.error('Test suite failed:', error as Error);
    process.exit(1);
  }
}

// Run tests
runAllTests().catch(error => {
  logger.error('Fatal error:', error as Error);
  process.exit(1);
});


// Tests both MF and Stock extraction

import { logger } from '../lib/utils/logger';
import { scrapeMoneycontrolMFWithPuppeteer } from '../lib/utils/moneycontrol-puppeteer-scraper';
import { scrapeMoneycontrolStockWithPuppeteer } from '../lib/utils/moneycontrol-puppeteer-scraper';

// Test funds from the HTML files we have
const testMFs = [
  { schemeCode: 'MIB092', name: 'IDBI India Top 100 Equity Fund - Direct Plan - Growth' },
  { schemeCode: 'MDS076', name: 'DSP Small Cap Fund - Regular Plan - Growth' },
];

// Test stocks
const testStocks = [
  { symbol: 'SRF', name: 'SRF Ltd.', sector: 'diversified' },
  { symbol: 'HCI01', name: 'Himadri Speciality Chemical', sector: 'chemicals' },
];

// CSV fields to verify
const mfCSVFields = [
  'schemeCode', 'schemeName', 'category', 'benchmark', 'aum', 'shareOfCategoryAUM',
  'expenseRatio', 'returns1M', 'returns3M', 'returns6M', 'returns1Y', 'returns3Y',
  'returns5Y', 'returns10Y', 'sipReturns3Y', 'sipReturns5Y', 'sipReturns10Y',
  'beta', 'volatility', 'sharpeRatio', 'sortinoRatio', 'jensensAlpha',
  'treynorRatio', 'informationRatio', 'maximumDrawdown', 'upsideCaptureRatio',
  'downsideCaptureRatio', 'largeCapAllocation', 'midCapAllocation',
  'smallCapAllocation', 'top10HoldingsConcentration', 'turnoverRatio',
  'topSectors', 'topHoldings', 'fundManager', 'launchDate'
];

const stockFields = [
  'symbol', 'name', 'exchange', 'currentPrice', 'change', 'changePercent', 'volume',
  'marketCap', 'peRatio', 'pbRatio', 'dividendYield', 'high52Week', 'low52Week',
  'sector', 'roe', 'roce', 'debtToEquity', 'currentRatio', 'bookValue', 'faceValue',
  'eps', 'pegRatio', 'priceToSales', 'evEbitda', 'promoterHolding', 'fiiHolding',
  'diiHolding', 'publicHolding', 'description', 'listingDate', 'isin', 'bseCode',
  'nseCode', 'revenue', 'profit'
];

async function testMFExtraction() {
  logger.info('\n🧪 Testing MF Extraction with Puppeteer...');
  logger.info('='.repeat(60));
  
  const results: { schemeCode: string; coverage: number; missing: string[]; metrics: number }[] = [];
  
  for (const fund of testMFs) {
    logger.info(`\n📊 Testing: ${fund.name} (${fund.schemeCode})`);
    try {
      const startTime = Date.now();
      const data = await scrapeMoneycontrolMFWithPuppeteer(fund.schemeCode, fund.name);
      const duration = (Date.now() - startTime) / 1000;
      
      const extractedFields = Object.keys(data);
      const foundMetrics = mfCSVFields.filter(field => 
        extractedFields.includes(field) && data[field] !== undefined && data[field] !== null
      );
      const missingMetrics = mfCSVFields.filter(field => !foundMetrics.includes(field));
      const coverage = (foundMetrics.length / mfCSVFields.length) * 100;
      
      logger.info(`✅ Extracted ${foundMetrics.length}/${mfCSVFields.length} metrics (${coverage.toFixed(1)}% coverage) in ${duration.toFixed(2)}s`);
      logger.info(`   Metrics extracted: ${extractedFields.length} total fields`);
      
      if (missingMetrics.length > 0 && missingMetrics.length < 10) {
        logger.warn(`⚠️ Missing: ${missingMetrics.join(', ')}`);
      }
      
      // Show key metrics
      logger.info(`   Key Metrics:`);
      if (data.nav) logger.info(`     - NAV: ₹${data.nav.toFixed(4)}`);
      if (data.aum) logger.info(`     - AUM: ₹${data.aum.toFixed(2)} Cr`);
      if (data.returns3Y !== undefined) logger.info(`     - 3Y Return: ${data.returns3Y.toFixed(2)}%`);
      if (data.sharpeRatio !== undefined) logger.info(`     - Sharpe Ratio: ${data.sharpeRatio.toFixed(2)}`);
      if (data.beta !== undefined) logger.info(`     - Beta: ${data.beta.toFixed(2)}`);
      if (data.expenseRatio !== undefined) logger.info(`     - Expense Ratio: ${data.expenseRatio.toFixed(2)}%`);
      
      results.push({ 
        schemeCode: fund.schemeCode, 
        coverage, 
        missing: missingMetrics,
        metrics: extractedFields.length
      });
    } catch (error) {
      logger.error(`❌ Error for ${fund.schemeCode}:`, error as Error);
      results.push({ 
        schemeCode: fund.schemeCode, 
        coverage: 0, 
        missing: mfCSVFields,
        metrics: 0
      });
    }
  }
  
  logger.info(`\n📊 MF TEST SUMMARY`);
  logger.info('='.repeat(60));
  const avgCoverage = results.reduce((sum, r) => sum + r.coverage, 0) / results.length;
  const avgMetrics = results.reduce((sum, r) => sum + r.metrics, 0) / results.length;
  logger.info(`✅ Average Coverage: ${avgCoverage.toFixed(1)}%`);
  logger.info(`✅ Average Metrics Extracted: ${avgMetrics.toFixed(0)}`);
  logger.info(`\n📋 Results:`);
  results.forEach(r => {
    logger.info(`  ${r.coverage > 0 ? '✅' : '❌'} ${r.schemeCode}: ${r.coverage.toFixed(1)}% (${r.metrics} metrics)`);
  });
  
  return results;
}

async function testStockExtraction() {
  logger.info('\n🧪 Testing Stock Extraction with Puppeteer...');
  logger.info('='.repeat(60));
  
  const results: { symbol: string; coverage: number; missing: string[]; metrics: number }[] = [];
  
  for (const stock of testStocks) {
    logger.info(`\n📊 Testing: ${stock.name} (${stock.symbol})`);
    try {
      const startTime = Date.now();
      const data = await scrapeMoneycontrolStockWithPuppeteer(
        stock.symbol,
        stock.name,
        stock.sector
      );
      const duration = (Date.now() - startTime) / 1000;
      
      const extractedFields = Object.keys(data);
      const foundMetrics = stockFields.filter(field => 
        extractedFields.includes(field) && data[field] !== undefined && data[field] !== null
      );
      const missingMetrics = stockFields.filter(field => !foundMetrics.includes(field));
      const coverage = (foundMetrics.length / stockFields.length) * 100;
      
      logger.info(`✅ Extracted ${foundMetrics.length}/${stockFields.length} metrics (${coverage.toFixed(1)}% coverage) in ${duration.toFixed(2)}s`);
      logger.info(`   Metrics extracted: ${extractedFields.length} total fields`);
      
      if (missingMetrics.length > 0 && missingMetrics.length < 10) {
        logger.warn(`⚠️ Missing: ${missingMetrics.join(', ')}`);
      }
      
      // Show key metrics
      logger.info(`   Key Metrics:`);
      if (data.currentPrice) logger.info(`     - Current Price: ₹${data.currentPrice.toFixed(2)}`);
      if (data.marketCap) logger.info(`     - Market Cap: ₹${data.marketCap.toFixed(2)} Cr`);
      if (data.peRatio !== undefined) logger.info(`     - P/E Ratio: ${data.peRatio.toFixed(2)}`);
      if (data.roe !== undefined) logger.info(`     - ROE: ${data.roe.toFixed(2)}%`);
      if (data.sector) logger.info(`     - Sector: ${data.sector}`);
      
      results.push({ 
        symbol: stock.symbol, 
        coverage, 
        missing: missingMetrics,
        metrics: extractedFields.length
      });
    } catch (error) {
      logger.error(`❌ Error for ${stock.symbol}:`, error as Error);
      results.push({ 
        symbol: stock.symbol, 
        coverage: 0, 
        missing: stockFields,
        metrics: 0
      });
    }
  }
  
  logger.info(`\n📊 STOCK TEST SUMMARY`);
  logger.info('='.repeat(60));
  const avgCoverage = results.reduce((sum, r) => sum + r.coverage, 0) / results.length;
  const avgMetrics = results.reduce((sum, r) => sum + r.metrics, 0) / results.length;
  logger.info(`✅ Average Coverage: ${avgCoverage.toFixed(1)}%`);
  logger.info(`✅ Average Metrics Extracted: ${avgMetrics.toFixed(0)}`);
  logger.info(`\n📋 Results:`);
  results.forEach(r => {
    logger.info(`  ${r.coverage > 0 ? '✅' : '❌'} ${r.symbol}: ${r.coverage.toFixed(1)}% (${r.metrics} metrics)`);
  });
  
  return results;
}

async function runAllTests() {
  logger.info('\n🚀 Starting Comprehensive Puppeteer Scraper Tests');
  logger.info('='.repeat(60));
  
  try {
    const mfResults = await testMFExtraction();
    const stockResults = await testStockExtraction();
    
    logger.info('\n🎉 ALL TESTS COMPLETE!');
    logger.info('='.repeat(60));
    logger.info(`✅ MF Tests: ${mfResults.filter(r => r.coverage > 0).length}/${mfResults.length} passed`);
    logger.info(`✅ Stock Tests: ${stockResults.filter(r => r.coverage > 0).length}/${stockResults.length} passed`);
    
    const overallMFCoverage = mfResults.reduce((sum, r) => sum + r.coverage, 0) / mfResults.length;
    const overallStockCoverage = stockResults.reduce((sum, r) => sum + r.coverage, 0) / stockResults.length;
    
    logger.info(`\n📈 Overall Coverage:`);
    logger.info(`   - Mutual Funds: ${overallMFCoverage.toFixed(1)}%`);
    logger.info(`   - Stocks: ${overallStockCoverage.toFixed(1)}%`);
    
    if (overallMFCoverage >= 80 && overallStockCoverage >= 80) {
      logger.info(`\n🎊 SUCCESS! Coverage is excellent (>=80%)`);
    } else if (overallMFCoverage >= 50 && overallStockCoverage >= 50) {
      logger.info(`\n✅ GOOD! Coverage is acceptable (>=50%)`);
    } else {
      logger.info(`\n⚠️ Coverage needs improvement (<50%)`);
    }
    
  } catch (error) {
    logger.error('Test suite failed:', error as Error);
    process.exit(1);
  }
}

// Run tests
runAllTests().catch(error => {
  logger.error('Fatal error:', error as Error);
  process.exit(1);
});


