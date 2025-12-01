// Test script to verify comprehensive stock extraction

import { logger } from '../lib/utils/logger';
import * as fs from 'fs';
import * as path from 'path';

// Load stock mapping to get test symbols
function getTestStocks(): Array<{ symbol: string; companyName: string; sector?: string }> {
  try {
    const mappingFile = path.join(process.cwd(), 'data', 'stock-mapping.json');
    if (fs.existsSync(mappingFile)) {
      const mapping = JSON.parse(fs.readFileSync(mappingFile, 'utf-8'));
      const stocks = Object.values(mapping) as any[];
      
      // Return a diverse sample
      return [
        stocks.find((s: any) => s.symbol === 'HCI01') || stocks[0],
        stocks.find((s: any) => s.symbol === 'RELIANCE') || stocks[Math.floor(stocks.length / 3)],
        stocks.find((s: any) => s.symbol === 'TCS') || stocks[Math.floor(stocks.length * 2 / 3)],
      ].filter(Boolean).slice(0, 3);
    }
  } catch (error) {
    logger.warn('Could not load stock mapping, using default test stocks');
  }
  
  // Fallback test stocks
  return [
    { symbol: 'HCI01', companyName: 'Himadri Speciality Chemical', sector: 'chemicals' },
    { symbol: 'RELIANCE', companyName: 'Reliance Industries', sector: 'refineries' },
    { symbol: 'TCS', companyName: 'Tata Consultancy Services', sector: 'it-servicesconsulting' },
  ];
}

// Stock metrics to verify
const stockMetrics = [
  // Price Metrics
  'currentPrice', 'change', 'changePercent', 'volume', 'high', 'low', 'open', 'previousClose',
  'high52Week', 'low52Week',
  
  // Fundamental Ratios
  'marketCap', 'peRatio', 'pbRatio', 'dividendYield', 'bookValue', 'faceValue', 'eps',
  'pegRatio', 'priceToSales', 'evEbitda',
  
  // Financial Ratios
  'roe', 'roce', 'debtToEquity', 'currentRatio', 'quickRatio', 'interestCoverage',
  'operatingMargin', 'netMargin', 'assetTurnover',
  
  // Ownership
  'promoterHolding', 'fiiHolding', 'diiHolding', 'publicHolding',
  
  // Company Info
  'sector', 'industry', 'description', 'listingDate', 'isin', 'bseCode', 'nseCode',
  
  // Financials
  'revenue', 'profit',
];

async function testStockExtraction() {
  logger.info('🧪 Testing Stock Extraction with Comprehensive Metrics...\n');
  
  const testStocks = getTestStocks();
  logger.info(`Testing ${testStocks.length} stocks\n`);
  
  const results: any[] = [];
  
  for (const stock of testStocks) {
    logger.info(`\n📊 Testing: ${stock.companyName} (${stock.symbol})`);
    
    try {
      const params = new URLSearchParams({
        symbol: stock.symbol,
        ...(stock.companyName && { companyName: stock.companyName }),
        ...(stock.sector && { sector: stock.sector }),
      });
      
      const response = await fetch(`http://localhost:3000/api/stocks/detailed?${params.toString()}`);
      
      if (!response.ok) {
        logger.error(`❌ HTTP ${response.status}: ${response.statusText}`);
        const errorText = await response.text();
        logger.error(`   Error: ${errorText.substring(0, 200)}`);
        continue;
      }
      
      const data = await response.json();
      
      // Check which metrics are present
      const presentMetrics: string[] = [];
      const missingMetrics: string[] = [];
      
      for (const metric of stockMetrics) {
        if (data[metric] !== undefined && data[metric] !== null) {
          presentMetrics.push(metric);
        } else {
          missingMetrics.push(metric);
        }
      }
      
      logger.info(`  ✅ Present: ${presentMetrics.length}/${stockMetrics.length} metrics`);
      logger.info(`  📋 Present metrics: ${presentMetrics.slice(0, 10).join(', ')}${presentMetrics.length > 10 ? '...' : ''}`);
      
      if (missingMetrics.length > 0) {
        logger.warn(`  ⚠️  Missing: ${missingMetrics.slice(0, 10).join(', ')}${missingMetrics.length > 10 ? '...' : ''}`);
      }
      
      // Show sample data
      logger.info(`  📈 Sample Data:`);
      logger.info(`     - Current Price: ₹${data.currentPrice || 'N/A'}`);
      logger.info(`     - Change: ${data.changePercent || 'N/A'}%`);
      logger.info(`     - Market Cap: ₹${data.marketCap || 'N/A'} Cr`);
      logger.info(`     - P/E Ratio: ${data.peRatio || 'N/A'}`);
      logger.info(`     - ROE: ${data.roe || 'N/A'}%`);
      logger.info(`     - Sector: ${data.sector || 'N/A'}`);
      
      results.push({
        symbol: stock.symbol,
        name: stock.companyName,
        presentMetrics: presentMetrics.length,
        totalMetrics: stockMetrics.length,
        coverage: `${((presentMetrics.length / stockMetrics.length) * 100).toFixed(1)}%`,
        missingMetrics,
      });
    } catch (error) {
      logger.error(`❌ Error testing ${stock.symbol}:`, error as Error);
      results.push({
        symbol: stock.symbol,
        name: stock.companyName,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
  
  // Summary
  logger.info('\n\n📊 TEST SUMMARY');
  logger.info('='.repeat(60));
  
  const successful = results.filter(r => !r.error);
  const failed = results.filter(r => r.error);
  
  logger.info(`✅ Successful: ${successful.length}/${results.length}`);
  logger.info(`❌ Failed: ${failed.length}/${results.length}`);
  
  if (successful.length > 0) {
    const avgCoverage = successful.reduce((sum, r) => sum + (r.presentMetrics || 0), 0) / successful.length;
    const avgCoveragePercent = (avgCoverage / stockMetrics.length) * 100;
    logger.info(`📈 Average Coverage: ${avgCoveragePercent.toFixed(1)}%`);
  }
  
  logger.info('\n📋 Detailed Results:');
  for (const result of results) {
    if (result.error) {
      logger.info(`  ❌ ${result.symbol}: ${result.error}`);
    } else {
      logger.info(`  ✅ ${result.symbol}: ${result.coverage} coverage`);
    }
  }
  
  logger.info('\n✅ Test Complete!\n');
}

// Run if server is available
testStockExtraction().catch(error => {
  logger.error('Test failed:', error);
  process.exit(1);
});



import { logger } from '../lib/utils/logger';
import * as fs from 'fs';
import * as path from 'path';

// Load stock mapping to get test symbols
function getTestStocks(): Array<{ symbol: string; companyName: string; sector?: string }> {
  try {
    const mappingFile = path.join(process.cwd(), 'data', 'stock-mapping.json');
    if (fs.existsSync(mappingFile)) {
      const mapping = JSON.parse(fs.readFileSync(mappingFile, 'utf-8'));
      const stocks = Object.values(mapping) as any[];
      
      // Return a diverse sample
      return [
        stocks.find((s: any) => s.symbol === 'HCI01') || stocks[0],
        stocks.find((s: any) => s.symbol === 'RELIANCE') || stocks[Math.floor(stocks.length / 3)],
        stocks.find((s: any) => s.symbol === 'TCS') || stocks[Math.floor(stocks.length * 2 / 3)],
      ].filter(Boolean).slice(0, 3);
    }
  } catch (error) {
    logger.warn('Could not load stock mapping, using default test stocks');
  }
  
  // Fallback test stocks
  return [
    { symbol: 'HCI01', companyName: 'Himadri Speciality Chemical', sector: 'chemicals' },
    { symbol: 'RELIANCE', companyName: 'Reliance Industries', sector: 'refineries' },
    { symbol: 'TCS', companyName: 'Tata Consultancy Services', sector: 'it-servicesconsulting' },
  ];
}

// Stock metrics to verify
const stockMetrics = [
  // Price Metrics
  'currentPrice', 'change', 'changePercent', 'volume', 'high', 'low', 'open', 'previousClose',
  'high52Week', 'low52Week',
  
  // Fundamental Ratios
  'marketCap', 'peRatio', 'pbRatio', 'dividendYield', 'bookValue', 'faceValue', 'eps',
  'pegRatio', 'priceToSales', 'evEbitda',
  
  // Financial Ratios
  'roe', 'roce', 'debtToEquity', 'currentRatio', 'quickRatio', 'interestCoverage',
  'operatingMargin', 'netMargin', 'assetTurnover',
  
  // Ownership
  'promoterHolding', 'fiiHolding', 'diiHolding', 'publicHolding',
  
  // Company Info
  'sector', 'industry', 'description', 'listingDate', 'isin', 'bseCode', 'nseCode',
  
  // Financials
  'revenue', 'profit',
];

async function testStockExtraction() {
  logger.info('🧪 Testing Stock Extraction with Comprehensive Metrics...\n');
  
  const testStocks = getTestStocks();
  logger.info(`Testing ${testStocks.length} stocks\n`);
  
  const results: any[] = [];
  
  for (const stock of testStocks) {
    logger.info(`\n📊 Testing: ${stock.companyName} (${stock.symbol})`);
    
    try {
      const params = new URLSearchParams({
        symbol: stock.symbol,
        ...(stock.companyName && { companyName: stock.companyName }),
        ...(stock.sector && { sector: stock.sector }),
      });
      
      const response = await fetch(`http://localhost:3000/api/stocks/detailed?${params.toString()}`);
      
      if (!response.ok) {
        logger.error(`❌ HTTP ${response.status}: ${response.statusText}`);
        const errorText = await response.text();
        logger.error(`   Error: ${errorText.substring(0, 200)}`);
        continue;
      }
      
      const data = await response.json();
      
      // Check which metrics are present
      const presentMetrics: string[] = [];
      const missingMetrics: string[] = [];
      
      for (const metric of stockMetrics) {
        if (data[metric] !== undefined && data[metric] !== null) {
          presentMetrics.push(metric);
        } else {
          missingMetrics.push(metric);
        }
      }
      
      logger.info(`  ✅ Present: ${presentMetrics.length}/${stockMetrics.length} metrics`);
      logger.info(`  📋 Present metrics: ${presentMetrics.slice(0, 10).join(', ')}${presentMetrics.length > 10 ? '...' : ''}`);
      
      if (missingMetrics.length > 0) {
        logger.warn(`  ⚠️  Missing: ${missingMetrics.slice(0, 10).join(', ')}${missingMetrics.length > 10 ? '...' : ''}`);
      }
      
      // Show sample data
      logger.info(`  📈 Sample Data:`);
      logger.info(`     - Current Price: ₹${data.currentPrice || 'N/A'}`);
      logger.info(`     - Change: ${data.changePercent || 'N/A'}%`);
      logger.info(`     - Market Cap: ₹${data.marketCap || 'N/A'} Cr`);
      logger.info(`     - P/E Ratio: ${data.peRatio || 'N/A'}`);
      logger.info(`     - ROE: ${data.roe || 'N/A'}%`);
      logger.info(`     - Sector: ${data.sector || 'N/A'}`);
      
      results.push({
        symbol: stock.symbol,
        name: stock.companyName,
        presentMetrics: presentMetrics.length,
        totalMetrics: stockMetrics.length,
        coverage: `${((presentMetrics.length / stockMetrics.length) * 100).toFixed(1)}%`,
        missingMetrics,
      });
    } catch (error) {
      logger.error(`❌ Error testing ${stock.symbol}:`, error as Error);
      results.push({
        symbol: stock.symbol,
        name: stock.companyName,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
  
  // Summary
  logger.info('\n\n📊 TEST SUMMARY');
  logger.info('='.repeat(60));
  
  const successful = results.filter(r => !r.error);
  const failed = results.filter(r => r.error);
  
  logger.info(`✅ Successful: ${successful.length}/${results.length}`);
  logger.info(`❌ Failed: ${failed.length}/${results.length}`);
  
  if (successful.length > 0) {
    const avgCoverage = successful.reduce((sum, r) => sum + (r.presentMetrics || 0), 0) / successful.length;
    const avgCoveragePercent = (avgCoverage / stockMetrics.length) * 100;
    logger.info(`📈 Average Coverage: ${avgCoveragePercent.toFixed(1)}%`);
  }
  
  logger.info('\n📋 Detailed Results:');
  for (const result of results) {
    if (result.error) {
      logger.info(`  ❌ ${result.symbol}: ${result.error}`);
    } else {
      logger.info(`  ✅ ${result.symbol}: ${result.coverage} coverage`);
    }
  }
  
  logger.info('\n✅ Test Complete!\n');
}

// Run if server is available
testStockExtraction().catch(error => {
  logger.error('Test failed:', error);
  process.exit(1);
});


