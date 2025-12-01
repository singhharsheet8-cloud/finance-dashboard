#!/usr/bin/env tsx
/**
 * Clean mapping files to only contain URLs and essential identifiers
 * Remove all hardcoded metrics - they should be scraped dynamically
 */

import * as fs from 'fs';
import * as path from 'path';

interface FundLink {
  schemeCode: string;
  fundName?: string;
  url: string;
  planType?: string;
  category?: string;
}

interface StockLink {
  symbol: string;
  companyName?: string;
  url: string;
  sector?: string;
}

function cleanFundMapping() {
  const mappingFile = path.join(process.cwd(), 'data', 'fund-mapping.json');
  const outputFile = path.join(process.cwd(), 'data', 'fund-mapping.json.backup');
  
  console.log('📋 Cleaning fund mapping file...');
  
  // Backup original
  if (fs.existsSync(mappingFile)) {
    fs.copyFileSync(mappingFile, outputFile);
    console.log(`✅ Backed up to ${outputFile}`);
  }
  
  const content = fs.readFileSync(mappingFile, 'utf-8');
  const mapping: Record<string, any> = JSON.parse(content);
  
  const cleaned: Record<string, FundLink> = {};
  let removedMetrics = 0;
  
  for (const [schemeCode, fund] of Object.entries(mapping)) {
    // Only keep essential fields: schemeCode, fundName, url, planType, category
    cleaned[schemeCode] = {
      schemeCode: fund.schemeCode || schemeCode,
      fundName: fund.fundName,
      url: fund.url,
      planType: fund.planType,
      category: fund.category,
    };
    
    // Count removed metrics
    const metricFields = [
      'returns1M', 'returns3M', 'returns6M', 'returns1Y', 'returns3Y', 'returns5Y', 'returns10Y',
      'nav', 'navDate', 'aum', 'expenseRatio', 'beta', 'sharpeRatio', 'sortinoRatio',
      'jensensAlpha', 'treynorRatio', 'informationRatio', 'volatility', 'maximumDrawdown',
      'upsideCaptureRatio', 'downsideCaptureRatio', 'largeCapAllocation', 'midCapAllocation',
      'smallCapAllocation', 'top10HoldingsConcentration', 'turnoverRatio', 'topSectors',
      'fundManager', 'launchDate', 'shareOfCategoryAUM', 'sipReturns3Y', 'sipReturns5Y', 'sipReturns10Y',
    ];
    
    for (const field of metricFields) {
      if (fund[field] !== undefined) {
        removedMetrics++;
      }
    }
  }
  
  // Write cleaned mapping
  fs.writeFileSync(mappingFile, JSON.stringify(cleaned, null, 2));
  
  console.log(`✅ Cleaned ${Object.keys(cleaned).length} fund mappings`);
  console.log(`🗑️  Removed ${removedMetrics} hardcoded metric fields`);
  console.log(`💾 Saved to ${mappingFile}`);
}

function cleanStockMapping() {
  const mappingFile = path.join(process.cwd(), 'data', 'stock-mapping.json');
  const outputFile = path.join(process.cwd(), 'data', 'stock-mapping.json.backup');
  
  console.log('\n📊 Cleaning stock mapping file...');
  
  // Backup original
  if (fs.existsSync(mappingFile)) {
    fs.copyFileSync(mappingFile, outputFile);
    console.log(`✅ Backed up to ${outputFile}`);
  }
  
  const content = fs.readFileSync(mappingFile, 'utf-8');
  const mapping: Record<string, any> = JSON.parse(content);
  
  const cleaned: Record<string, StockLink> = {};
  let removedMetrics = 0;
  
  for (const [symbol, stock] of Object.entries(mapping)) {
    // Only keep essential fields: symbol, companyName, url, sector
    cleaned[symbol] = {
      symbol: stock.symbol || symbol,
      companyName: stock.companyName,
      url: stock.url,
      sector: stock.sector,
    };
    
    // Count removed metrics
    const metricFields = [
      'price', 'currentPrice', 'change', 'changePercent', 'volume', 'high', 'low', 'open',
      'previousClose', 'marketCap', 'peRatio', 'pbRatio', 'dividendYield', 'roe', 'roce',
      'debtToEquity', 'currentRatio', 'eps', 'peg', 'promoterHolding', 'fiiHolding',
      'diiHolding', 'publicHolding', 'description', 'listingDate', 'isin', 'bseCode', 'nseCode',
    ];
    
    for (const field of metricFields) {
      if (stock[field] !== undefined) {
        removedMetrics++;
      }
    }
  }
  
  // Write cleaned mapping
  fs.writeFileSync(mappingFile, JSON.stringify(cleaned, null, 2));
  
  console.log(`✅ Cleaned ${Object.keys(cleaned).length} stock mappings`);
  console.log(`🗑️  Removed ${removedMetrics} hardcoded metric fields`);
  console.log(`💾 Saved to ${mappingFile}`);
}

function main() {
  console.log('🧹 Cleaning Mapping Files\n');
  console.log('This will remove all hardcoded metrics from mapping files.');
  console.log('Only URLs and essential identifiers will be kept.\n');
  
  try {
    cleanFundMapping();
    cleanStockMapping();
    
    console.log('\n✅ All mapping files cleaned successfully!');
    console.log('📝 Note: All metrics will now be scraped dynamically from Moneycontrol.');
  } catch (error) {
    console.error('❌ Error cleaning mapping files:', error);
    process.exit(1);
  }
}

main();


