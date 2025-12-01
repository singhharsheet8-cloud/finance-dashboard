// Test script to verify we can fetch all metrics for multiple funds

import { logger } from '../lib/utils/logger';
import * as fs from 'fs';
import * as path from 'path';

interface TestResult {
  schemeCode: string;
  fundName?: string;
  url?: string;
  success: boolean;
  metricsFound: string[];
  metricsMissing: string[];
  error?: string;
  data?: any;
}

/**
 * Test fetching data for multiple funds
 */
async function testMFFetching() {
  logger.info('Starting MF data fetching test...');
  
  // Load fund mapping
  const mappingFile = path.join(process.cwd(), 'data', 'fund-mapping.json');
  if (!fs.existsSync(mappingFile)) {
    logger.error('Fund mapping file not found. Run build-fund-mapping first.');
    process.exit(1);
  }
  
  const mappingContent = fs.readFileSync(mappingFile, 'utf-8');
  const fundMapping: Record<string, any> = JSON.parse(mappingContent);
  
  logger.info(`Loaded ${Object.keys(fundMapping).length} funds from mapping`);
  
  // Select a diverse set of funds to test
  const schemeCodes = Object.keys(fundMapping).slice(0, 10); // Test first 10 funds
  logger.info(`Testing ${schemeCodes.length} funds...`);
  
  const results: TestResult[] = [];
  
  // Required metrics from CSV
  const requiredMetrics = [
    'nav',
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
    'aum',
    'expenseRatio',
    'benchmark',
  ];
  
  for (const schemeCode of schemeCodes) {
    const fund = fundMapping[schemeCode];
    logger.info(`\nTesting fund: ${schemeCode} - ${fund?.fundName || 'Unknown'}`);
    
    const result: TestResult = {
      schemeCode,
      fundName: fund?.fundName,
      url: fund?.url,
      success: false,
      metricsFound: [],
      metricsMissing: [],
    };
    
    try {
      // Call the API route
      const apiUrl = `http://localhost:3000/api/mf/detailed?schemeCode=${schemeCode}`;
      const response = await fetch(apiUrl, {
        signal: AbortSignal.timeout(30000),
      });
      
      if (!response.ok) {
        result.error = `HTTP ${response.status}: ${response.statusText}`;
        results.push(result);
        continue;
      }
      
      const data = await response.json();
      result.data = data;
      
      // Check which metrics are present
      for (const metric of requiredMetrics) {
        if (data[metric] !== undefined && data[metric] !== null && data[metric] !== '') {
          result.metricsFound.push(metric);
        } else {
          result.metricsMissing.push(metric);
        }
      }
      
      result.success = result.metricsFound.length > 0;
      
      logger.info(`  ✓ Success: ${result.success}`);
      logger.info(`  ✓ Metrics found: ${result.metricsFound.length}/${requiredMetrics.length}`);
      logger.info(`  ✓ Missing: ${result.metricsMissing.length}`);
      
      if (result.metricsFound.length > 0) {
        logger.info(`  ✓ Sample metrics: ${result.metricsFound.slice(0, 5).join(', ')}`);
      }
      
    } catch (error) {
      result.error = error instanceof Error ? error.message : String(error);
      logger.error(`  ✗ Failed: ${result.error}`);
    }
    
    results.push(result);
    
    // Small delay to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 2000));
  }
  
  // Summary
  logger.info('\n' + '='.repeat(60));
  logger.info('TEST SUMMARY');
  logger.info('='.repeat(60));
  
  const successful = results.filter(r => r.success).length;
  const totalMetricsFound = results.reduce((sum, r) => sum + r.metricsFound.length, 0);
  const avgMetricsPerFund = totalMetricsFound / results.length;
  
  logger.info(`Total funds tested: ${results.length}`);
  logger.info(`Successful fetches: ${successful}/${results.length} (${Math.round(successful/results.length*100)}%)`);
  logger.info(`Average metrics per fund: ${avgMetricsPerFund.toFixed(1)}`);
  
  // Metrics coverage
  const metricsCoverage: Record<string, number> = {};
  for (const metric of requiredMetrics) {
    const count = results.filter(r => r.metricsFound.includes(metric)).length;
    metricsCoverage[metric] = count;
  }
  
  logger.info('\nMetrics Coverage:');
  const sortedMetrics = Object.entries(metricsCoverage)
    .sort((a, b) => b[1] - a[1]);
  
  for (const [metric, count] of sortedMetrics) {
    const percentage = Math.round((count / results.length) * 100);
    const bar = '█'.repeat(Math.floor(percentage / 5));
    logger.info(`  ${metric.padEnd(30)} ${count.toString().padStart(3)}/${results.length} (${percentage.toString().padStart(3)}%) ${bar}`);
  }
  
  // Save detailed results
  const resultsFile = path.join(process.cwd(), 'data', 'test-results.json');
  fs.writeFileSync(resultsFile, JSON.stringify(results, null, 2), 'utf-8');
  logger.info(`\nDetailed results saved to: ${resultsFile}`);
  
  // Show failures
  const failures = results.filter(r => !r.success);
  if (failures.length > 0) {
    logger.info(`\nFailed funds (${failures.length}):`);
    for (const failure of failures) {
      logger.info(`  - ${failure.schemeCode}: ${failure.error || 'No data'}`);
    }
  }
  
  logger.info('\n✅ Test complete!');
}

// Run test
testMFFetching().catch(error => {
  logger.error('Test failed', error);
  process.exit(1);
});



import { logger } from '../lib/utils/logger';
import * as fs from 'fs';
import * as path from 'path';

interface TestResult {
  schemeCode: string;
  fundName?: string;
  url?: string;
  success: boolean;
  metricsFound: string[];
  metricsMissing: string[];
  error?: string;
  data?: any;
}

/**
 * Test fetching data for multiple funds
 */
async function testMFFetching() {
  logger.info('Starting MF data fetching test...');
  
  // Load fund mapping
  const mappingFile = path.join(process.cwd(), 'data', 'fund-mapping.json');
  if (!fs.existsSync(mappingFile)) {
    logger.error('Fund mapping file not found. Run build-fund-mapping first.');
    process.exit(1);
  }
  
  const mappingContent = fs.readFileSync(mappingFile, 'utf-8');
  const fundMapping: Record<string, any> = JSON.parse(mappingContent);
  
  logger.info(`Loaded ${Object.keys(fundMapping).length} funds from mapping`);
  
  // Select a diverse set of funds to test
  const schemeCodes = Object.keys(fundMapping).slice(0, 10); // Test first 10 funds
  logger.info(`Testing ${schemeCodes.length} funds...`);
  
  const results: TestResult[] = [];
  
  // Required metrics from CSV
  const requiredMetrics = [
    'nav',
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
    'aum',
    'expenseRatio',
    'benchmark',
  ];
  
  for (const schemeCode of schemeCodes) {
    const fund = fundMapping[schemeCode];
    logger.info(`\nTesting fund: ${schemeCode} - ${fund?.fundName || 'Unknown'}`);
    
    const result: TestResult = {
      schemeCode,
      fundName: fund?.fundName,
      url: fund?.url,
      success: false,
      metricsFound: [],
      metricsMissing: [],
    };
    
    try {
      // Call the API route
      const apiUrl = `http://localhost:3000/api/mf/detailed?schemeCode=${schemeCode}`;
      const response = await fetch(apiUrl, {
        signal: AbortSignal.timeout(30000),
      });
      
      if (!response.ok) {
        result.error = `HTTP ${response.status}: ${response.statusText}`;
        results.push(result);
        continue;
      }
      
      const data = await response.json();
      result.data = data;
      
      // Check which metrics are present
      for (const metric of requiredMetrics) {
        if (data[metric] !== undefined && data[metric] !== null && data[metric] !== '') {
          result.metricsFound.push(metric);
        } else {
          result.metricsMissing.push(metric);
        }
      }
      
      result.success = result.metricsFound.length > 0;
      
      logger.info(`  ✓ Success: ${result.success}`);
      logger.info(`  ✓ Metrics found: ${result.metricsFound.length}/${requiredMetrics.length}`);
      logger.info(`  ✓ Missing: ${result.metricsMissing.length}`);
      
      if (result.metricsFound.length > 0) {
        logger.info(`  ✓ Sample metrics: ${result.metricsFound.slice(0, 5).join(', ')}`);
      }
      
    } catch (error) {
      result.error = error instanceof Error ? error.message : String(error);
      logger.error(`  ✗ Failed: ${result.error}`);
    }
    
    results.push(result);
    
    // Small delay to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 2000));
  }
  
  // Summary
  logger.info('\n' + '='.repeat(60));
  logger.info('TEST SUMMARY');
  logger.info('='.repeat(60));
  
  const successful = results.filter(r => r.success).length;
  const totalMetricsFound = results.reduce((sum, r) => sum + r.metricsFound.length, 0);
  const avgMetricsPerFund = totalMetricsFound / results.length;
  
  logger.info(`Total funds tested: ${results.length}`);
  logger.info(`Successful fetches: ${successful}/${results.length} (${Math.round(successful/results.length*100)}%)`);
  logger.info(`Average metrics per fund: ${avgMetricsPerFund.toFixed(1)}`);
  
  // Metrics coverage
  const metricsCoverage: Record<string, number> = {};
  for (const metric of requiredMetrics) {
    const count = results.filter(r => r.metricsFound.includes(metric)).length;
    metricsCoverage[metric] = count;
  }
  
  logger.info('\nMetrics Coverage:');
  const sortedMetrics = Object.entries(metricsCoverage)
    .sort((a, b) => b[1] - a[1]);
  
  for (const [metric, count] of sortedMetrics) {
    const percentage = Math.round((count / results.length) * 100);
    const bar = '█'.repeat(Math.floor(percentage / 5));
    logger.info(`  ${metric.padEnd(30)} ${count.toString().padStart(3)}/${results.length} (${percentage.toString().padStart(3)}%) ${bar}`);
  }
  
  // Save detailed results
  const resultsFile = path.join(process.cwd(), 'data', 'test-results.json');
  fs.writeFileSync(resultsFile, JSON.stringify(results, null, 2), 'utf-8');
  logger.info(`\nDetailed results saved to: ${resultsFile}`);
  
  // Show failures
  const failures = results.filter(r => !r.success);
  if (failures.length > 0) {
    logger.info(`\nFailed funds (${failures.length}):`);
    for (const failure of failures) {
      logger.info(`  - ${failure.schemeCode}: ${failure.error || 'No data'}`);
    }
  }
  
  logger.info('\n✅ Test complete!');
}

// Run test
testMFFetching().catch(error => {
  logger.error('Test failed', error);
  process.exit(1);
});


