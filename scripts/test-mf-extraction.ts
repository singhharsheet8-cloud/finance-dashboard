// Test script to verify all CSV metrics are extracted for MFs

import { logger } from '../lib/utils/logger';

// Test with a few funds from the CSV
const testFunds = [
  { schemeCode: '120503', name: 'ICICI Prudential Large Cap Fund - Direct Plan - Growth' },
  { schemeCode: '120504', name: 'Nippon India Large Cap Fund - Direct Plan - Growth' },
  { schemeCode: '120505', name: 'DSP Large Cap Fund - Direct Plan - Growth' },
];

// CSV fields to verify
const csvFields = [
  'schemeCode',
  'schemeName',
  'category',
  'benchmark',
  'aum',
  'shareOfCategoryAUM',
  'expenseRatio',
  'returns3Y',
  'returns5Y',
  'returns10Y',
  'sipReturns3Y',
  'sipReturns5Y',
  'sipReturns10Y',
  'beta',
  'volatility',
  'sharpeRatio',
  'sortinoRatio',
  'jensensAlpha',
  'treynorRatio',
  'informationRatio',
  'maximumDrawdown',
  'upsideCaptureRatio',
  'downsideCaptureRatio',
  'largeCapAllocation',
  'midCapAllocation',
  'smallCapAllocation',
  'top10HoldingsConcentration',
  'turnoverRatio',
  'topSectors',
  'fundManager',
];

async function testMFExtraction() {
  logger.info('🧪 Testing MF Extraction with All CSV Metrics...\n');
  
  const results: any[] = [];
  
  for (const fund of testFunds) {
    logger.info(`\n📊 Testing: ${fund.name} (${fund.schemeCode})`);
    
    try {
      const response = await fetch(`http://localhost:3000/api/mf/detailed?schemeCode=${fund.schemeCode}`);
      
      if (!response.ok) {
        logger.error(`❌ HTTP ${response.status}: ${response.statusText}`);
        continue;
      }
      
      const data = await response.json();
      
      // Check which fields are present
      const presentFields: string[] = [];
      const missingFields: string[] = [];
      
      for (const field of csvFields) {
        if (data[field] !== undefined && data[field] !== null) {
          presentFields.push(field);
        } else {
          missingFields.push(field);
        }
      }
      
      // Check for topSectors (array)
      if (data.topSectors && Array.isArray(data.topSectors) && data.topSectors.length > 0) {
        presentFields.push('topSectors');
        if (missingFields.includes('topSectors')) {
          missingFields.splice(missingFields.indexOf('topSectors'), 1);
        }
      }
      
      logger.info(`  ✅ Present: ${presentFields.length}/${csvFields.length} fields`);
      logger.info(`  📋 Present fields: ${presentFields.slice(0, 10).join(', ')}${presentFields.length > 10 ? '...' : ''}`);
      
      if (missingFields.length > 0) {
        logger.warn(`  ⚠️  Missing: ${missingFields.join(', ')}`);
      }
      
      // Show sample data
      logger.info(`  📈 Sample Data:`);
      logger.info(`     - NAV: ₹${data.nav || 'N/A'}`);
      logger.info(`     - AUM: ₹${data.aum || 'N/A'} Cr`);
      logger.info(`     - 3Y Return: ${data.returns3Y || 'N/A'}%`);
      logger.info(`     - Sharpe Ratio: ${data.sharpeRatio || 'N/A'}`);
      logger.info(`     - Beta: ${data.beta || 'N/A'}`);
      logger.info(`     - Expense Ratio: ${data.expenseRatio || 'N/A'}%`);
      
      results.push({
        schemeCode: fund.schemeCode,
        name: fund.name,
        presentFields: presentFields.length,
        totalFields: csvFields.length,
        coverage: `${((presentFields.length / csvFields.length) * 100).toFixed(1)}%`,
        missingFields,
        hasGPTCalculated: data.gptCalculated ? data.gptCalculated.length > 0 : false,
      });
    } catch (error) {
      logger.error(`❌ Error testing ${fund.schemeCode}:`, error as Error);
      results.push({
        schemeCode: fund.schemeCode,
        name: fund.name,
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
    const avgCoverage = successful.reduce((sum, r) => sum + (r.presentFields || 0), 0) / successful.length;
    const avgCoveragePercent = (avgCoverage / csvFields.length) * 100;
    logger.info(`📈 Average Coverage: ${avgCoveragePercent.toFixed(1)}%`);
    
    const withGPT = successful.filter(r => r.hasGPTCalculated).length;
    if (withGPT > 0) {
      logger.info(`🤖 GPT Calculated Metrics: ${withGPT} funds`);
    }
  }
  
  logger.info('\n📋 Detailed Results:');
  for (const result of results) {
    if (result.error) {
      logger.info(`  ❌ ${result.schemeCode}: ${result.error}`);
    } else {
      logger.info(`  ✅ ${result.schemeCode}: ${result.coverage} coverage${result.hasGPTCalculated ? ' (GPT calculated some metrics)' : ''}`);
    }
  }
  
  logger.info('\n✅ Test Complete!\n');
}

// Run if server is available
testMFExtraction().catch(error => {
  logger.error('Test failed:', error);
  process.exit(1);
});



import { logger } from '../lib/utils/logger';

// Test with a few funds from the CSV
const testFunds = [
  { schemeCode: '120503', name: 'ICICI Prudential Large Cap Fund - Direct Plan - Growth' },
  { schemeCode: '120504', name: 'Nippon India Large Cap Fund - Direct Plan - Growth' },
  { schemeCode: '120505', name: 'DSP Large Cap Fund - Direct Plan - Growth' },
];

// CSV fields to verify
const csvFields = [
  'schemeCode',
  'schemeName',
  'category',
  'benchmark',
  'aum',
  'shareOfCategoryAUM',
  'expenseRatio',
  'returns3Y',
  'returns5Y',
  'returns10Y',
  'sipReturns3Y',
  'sipReturns5Y',
  'sipReturns10Y',
  'beta',
  'volatility',
  'sharpeRatio',
  'sortinoRatio',
  'jensensAlpha',
  'treynorRatio',
  'informationRatio',
  'maximumDrawdown',
  'upsideCaptureRatio',
  'downsideCaptureRatio',
  'largeCapAllocation',
  'midCapAllocation',
  'smallCapAllocation',
  'top10HoldingsConcentration',
  'turnoverRatio',
  'topSectors',
  'fundManager',
];

async function testMFExtraction() {
  logger.info('🧪 Testing MF Extraction with All CSV Metrics...\n');
  
  const results: any[] = [];
  
  for (const fund of testFunds) {
    logger.info(`\n📊 Testing: ${fund.name} (${fund.schemeCode})`);
    
    try {
      const response = await fetch(`http://localhost:3000/api/mf/detailed?schemeCode=${fund.schemeCode}`);
      
      if (!response.ok) {
        logger.error(`❌ HTTP ${response.status}: ${response.statusText}`);
        continue;
      }
      
      const data = await response.json();
      
      // Check which fields are present
      const presentFields: string[] = [];
      const missingFields: string[] = [];
      
      for (const field of csvFields) {
        if (data[field] !== undefined && data[field] !== null) {
          presentFields.push(field);
        } else {
          missingFields.push(field);
        }
      }
      
      // Check for topSectors (array)
      if (data.topSectors && Array.isArray(data.topSectors) && data.topSectors.length > 0) {
        presentFields.push('topSectors');
        if (missingFields.includes('topSectors')) {
          missingFields.splice(missingFields.indexOf('topSectors'), 1);
        }
      }
      
      logger.info(`  ✅ Present: ${presentFields.length}/${csvFields.length} fields`);
      logger.info(`  📋 Present fields: ${presentFields.slice(0, 10).join(', ')}${presentFields.length > 10 ? '...' : ''}`);
      
      if (missingFields.length > 0) {
        logger.warn(`  ⚠️  Missing: ${missingFields.join(', ')}`);
      }
      
      // Show sample data
      logger.info(`  📈 Sample Data:`);
      logger.info(`     - NAV: ₹${data.nav || 'N/A'}`);
      logger.info(`     - AUM: ₹${data.aum || 'N/A'} Cr`);
      logger.info(`     - 3Y Return: ${data.returns3Y || 'N/A'}%`);
      logger.info(`     - Sharpe Ratio: ${data.sharpeRatio || 'N/A'}`);
      logger.info(`     - Beta: ${data.beta || 'N/A'}`);
      logger.info(`     - Expense Ratio: ${data.expenseRatio || 'N/A'}%`);
      
      results.push({
        schemeCode: fund.schemeCode,
        name: fund.name,
        presentFields: presentFields.length,
        totalFields: csvFields.length,
        coverage: `${((presentFields.length / csvFields.length) * 100).toFixed(1)}%`,
        missingFields,
        hasGPTCalculated: data.gptCalculated ? data.gptCalculated.length > 0 : false,
      });
    } catch (error) {
      logger.error(`❌ Error testing ${fund.schemeCode}:`, error as Error);
      results.push({
        schemeCode: fund.schemeCode,
        name: fund.name,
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
    const avgCoverage = successful.reduce((sum, r) => sum + (r.presentFields || 0), 0) / successful.length;
    const avgCoveragePercent = (avgCoverage / csvFields.length) * 100;
    logger.info(`📈 Average Coverage: ${avgCoveragePercent.toFixed(1)}%`);
    
    const withGPT = successful.filter(r => r.hasGPTCalculated).length;
    if (withGPT > 0) {
      logger.info(`🤖 GPT Calculated Metrics: ${withGPT} funds`);
    }
  }
  
  logger.info('\n📋 Detailed Results:');
  for (const result of results) {
    if (result.error) {
      logger.info(`  ❌ ${result.schemeCode}: ${result.error}`);
    } else {
      logger.info(`  ✅ ${result.schemeCode}: ${result.coverage} coverage${result.hasGPTCalculated ? ' (GPT calculated some metrics)' : ''}`);
    }
  }
  
  logger.info('\n✅ Test Complete!\n');
}

// Run if server is available
testMFExtraction().catch(error => {
  logger.error('Test failed:', error);
  process.exit(1);
});
