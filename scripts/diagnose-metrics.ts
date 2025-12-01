// Diagnostic script to test each metric extraction individually

import { logger } from '../lib/utils/logger';
import { getMFDataAggressive } from '../lib/utils/moneycontrol-aggressive-scraper';
import { scrapeMoneycontrolStockComprehensive } from '../lib/utils/moneycontrol-stock-comprehensive-scraper';
import { getMoneycontrolURLs } from '../lib/utils/moneycontrol-url-resolver';
import { getFundMapping } from '../lib/utils/moneycontrol-performance-tracker-scraper';
import { getStockURLFromMapping } from '../lib/utils/stock-url-extractor';

async function diagnoseMF(schemeCode: string) {
  logger.info(`\n🔍 DIAGNOSING MF: ${schemeCode}`);
  logger.info('='.repeat(60));
  
  // Test 1: Check fund mapping
  logger.info('\n1️⃣ Checking fund mapping...');
  try {
    const fundMap = await getFundMapping();
    const fundLink = fundMap.get(schemeCode);
    if (fundLink) {
      logger.info(`✅ Found in mapping: ${fundLink.url}`);
      logger.info(`   Fund Name: ${fundLink.fundName}`);
    } else {
      logger.warn(`❌ NOT in fund mapping`);
    }
  } catch (error) {
    logger.error(`❌ Error loading fund mapping:`, error as Error);
  }
  
  // Test 2: Check URL generation
  logger.info('\n2️⃣ Testing URL generation...');
  try {
    const urls = await getMoneycontrolURLs(schemeCode);
    logger.info(`✅ Generated ${urls.length} URLs:`);
    urls.slice(0, 5).forEach((url, i) => {
      logger.info(`   ${i + 1}. ${url}`);
    });
  } catch (error) {
    logger.error(`❌ URL generation failed:`, error as Error);
  }
  
  // Test 3: Try to fetch one URL
  logger.info('\n3️⃣ Testing URL fetch...');
  try {
    const urls = await getMoneycontrolURLs(schemeCode);
    if (urls.length > 0) {
      const testUrl = urls[0];
      logger.info(`   Testing: ${testUrl}`);
      
      const axios = (await import('axios')).default;
      const response = await axios.get(testUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
        },
        timeout: 10000,
        validateStatus: (status) => status < 500,
      });
      
      logger.info(`   Status: ${response.status}`);
      logger.info(`   Content Length: ${response.data?.length || 0} bytes`);
      
      if (response.status === 200 && response.data) {
        const html = response.data;
        const hasNAV = html.includes('NAV') || html.includes('nav');
        const has404 = html.includes('404') || html.includes('Not Found');
        logger.info(`   Has NAV: ${hasNAV}`);
        logger.info(`   Has 404: ${has404}`);
        
        if (hasNAV && !has404) {
          logger.info(`   ✅ Valid HTML page!`);
        } else {
          logger.warn(`   ⚠️ Invalid page (404 or no NAV)`);
        }
      }
    }
  } catch (error) {
    logger.error(`❌ URL fetch failed:`, error as Error);
  }
  
  // Test 4: Try full scraper
  logger.info('\n4️⃣ Testing full scraper...');
  try {
    const data = await getMFDataAggressive(schemeCode);
    logger.info(`✅ Scraper returned ${Object.keys(data).length} metrics`);
    logger.info(`   NAV: ${data.nav || 'N/A'}`);
    logger.info(`   Scheme Name: ${data.schemeName || 'N/A'}`);
    logger.info(`   Category: ${data.category || 'N/A'}`);
    logger.info(`   Returns 3Y: ${data.returns3Y || 'N/A'}`);
    logger.info(`   Returns 5Y: ${data.returns5Y || 'N/A'}`);
    logger.info(`   Sharpe Ratio: ${data.sharpeRatio || 'N/A'}`);
    logger.info(`   Beta: ${data.beta || 'N/A'}`);
    
    // Check what's missing
    const requiredMetrics = [
      'returns1M', 'returns3M', 'returns6M', 'returns1Y', 'returns3Y', 'returns5Y', 'returns10Y',
      'sipReturns3Y', 'sipReturns5Y', 'sipReturns10Y',
      'beta', 'sharpeRatio', 'sortinoRatio', 'jensensAlpha', 'treynorRatio', 'informationRatio',
      'volatility', 'maximumDrawdown', 'upsideCaptureRatio', 'downsideCaptureRatio',
      'largeCapAllocation', 'midCapAllocation', 'smallCapAllocation',
    ];
    
    const missing = requiredMetrics.filter(m => !data[m] && data[m] !== 0);
    if (missing.length > 0) {
      logger.warn(`   ⚠️ Missing metrics: ${missing.slice(0, 10).join(', ')}${missing.length > 10 ? '...' : ''}`);
    }
  } catch (error) {
    logger.error(`❌ Scraper failed:`, error as Error);
  }
}

async function diagnoseStock(symbol: string) {
  logger.info(`\n🔍 DIAGNOSING STOCK: ${symbol}`);
  logger.info('='.repeat(60));
  
  // Test 1: Check stock mapping
  logger.info('\n1️⃣ Checking stock mapping...');
  try {
    const url = await getStockURLFromMapping(symbol);
    if (url) {
      logger.info(`✅ Found in mapping: ${url}`);
    } else {
      logger.warn(`❌ NOT in stock mapping`);
    }
  } catch (error) {
    logger.error(`❌ Error loading stock mapping:`, error as Error);
  }
  
  // Test 2: Try full scraper
  logger.info('\n2️⃣ Testing full scraper...');
  try {
    const data = await scrapeMoneycontrolStockComprehensive(symbol);
    logger.info(`✅ Scraper returned ${Object.keys(data).length} metrics`);
    logger.info(`   Name: ${data.name || 'N/A'}`);
    logger.info(`   Current Price: ${data.currentPrice || 'N/A'}`);
    logger.info(`   Market Cap: ${data.marketCap || 'N/A'}`);
    logger.info(`   Sector: ${data.sector || 'N/A'}`);
    logger.info(`   Industry: ${data.industry || 'N/A'}`);
    logger.info(`   NSE Code: ${data.nseCode || 'N/A'}`);
    logger.info(`   P/E Ratio: ${data.peRatio || 'N/A'}`);
    logger.info(`   ROE: ${data.roe || 'N/A'}`);
    
    // Check for JavaScript code
    if (data.nseCode && (data.nseCode.includes('=') || data.nseCode.includes('rtBefore'))) {
      logger.warn(`   ⚠️ NSE Code contains JavaScript: "${data.nseCode}"`);
    }
    if (data.industry && data.industry.includes('=')) {
      logger.warn(`   ⚠️ Industry contains JavaScript: "${data.industry}"`);
    }
  } catch (error) {
    logger.error(`❌ Scraper failed:`, error as Error);
  }
}

async function main() {
  logger.info('🚀 Starting Metric Diagnosis');
  logger.info('='.repeat(60));
  
  await diagnoseMF('MIB092');
  await diagnoseStock('SRF');
  
  logger.info('\n✅ Diagnosis Complete!');
}

main().catch(error => {
  logger.error('Diagnosis failed:', error);
  process.exit(1);
});



import { logger } from '../lib/utils/logger';
import { getMFDataAggressive } from '../lib/utils/moneycontrol-aggressive-scraper';
import { scrapeMoneycontrolStockComprehensive } from '../lib/utils/moneycontrol-stock-comprehensive-scraper';
import { getMoneycontrolURLs } from '../lib/utils/moneycontrol-url-resolver';
import { getFundMapping } from '../lib/utils/moneycontrol-performance-tracker-scraper';
import { getStockURLFromMapping } from '../lib/utils/stock-url-extractor';

async function diagnoseMF(schemeCode: string) {
  logger.info(`\n🔍 DIAGNOSING MF: ${schemeCode}`);
  logger.info('='.repeat(60));
  
  // Test 1: Check fund mapping
  logger.info('\n1️⃣ Checking fund mapping...');
  try {
    const fundMap = await getFundMapping();
    const fundLink = fundMap.get(schemeCode);
    if (fundLink) {
      logger.info(`✅ Found in mapping: ${fundLink.url}`);
      logger.info(`   Fund Name: ${fundLink.fundName}`);
    } else {
      logger.warn(`❌ NOT in fund mapping`);
    }
  } catch (error) {
    logger.error(`❌ Error loading fund mapping:`, error as Error);
  }
  
  // Test 2: Check URL generation
  logger.info('\n2️⃣ Testing URL generation...');
  try {
    const urls = await getMoneycontrolURLs(schemeCode);
    logger.info(`✅ Generated ${urls.length} URLs:`);
    urls.slice(0, 5).forEach((url, i) => {
      logger.info(`   ${i + 1}. ${url}`);
    });
  } catch (error) {
    logger.error(`❌ URL generation failed:`, error as Error);
  }
  
  // Test 3: Try to fetch one URL
  logger.info('\n3️⃣ Testing URL fetch...');
  try {
    const urls = await getMoneycontrolURLs(schemeCode);
    if (urls.length > 0) {
      const testUrl = urls[0];
      logger.info(`   Testing: ${testUrl}`);
      
      const axios = (await import('axios')).default;
      const response = await axios.get(testUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
        },
        timeout: 10000,
        validateStatus: (status) => status < 500,
      });
      
      logger.info(`   Status: ${response.status}`);
      logger.info(`   Content Length: ${response.data?.length || 0} bytes`);
      
      if (response.status === 200 && response.data) {
        const html = response.data;
        const hasNAV = html.includes('NAV') || html.includes('nav');
        const has404 = html.includes('404') || html.includes('Not Found');
        logger.info(`   Has NAV: ${hasNAV}`);
        logger.info(`   Has 404: ${has404}`);
        
        if (hasNAV && !has404) {
          logger.info(`   ✅ Valid HTML page!`);
        } else {
          logger.warn(`   ⚠️ Invalid page (404 or no NAV)`);
        }
      }
    }
  } catch (error) {
    logger.error(`❌ URL fetch failed:`, error as Error);
  }
  
  // Test 4: Try full scraper
  logger.info('\n4️⃣ Testing full scraper...');
  try {
    const data = await getMFDataAggressive(schemeCode);
    logger.info(`✅ Scraper returned ${Object.keys(data).length} metrics`);
    logger.info(`   NAV: ${data.nav || 'N/A'}`);
    logger.info(`   Scheme Name: ${data.schemeName || 'N/A'}`);
    logger.info(`   Category: ${data.category || 'N/A'}`);
    logger.info(`   Returns 3Y: ${data.returns3Y || 'N/A'}`);
    logger.info(`   Returns 5Y: ${data.returns5Y || 'N/A'}`);
    logger.info(`   Sharpe Ratio: ${data.sharpeRatio || 'N/A'}`);
    logger.info(`   Beta: ${data.beta || 'N/A'}`);
    
    // Check what's missing
    const requiredMetrics = [
      'returns1M', 'returns3M', 'returns6M', 'returns1Y', 'returns3Y', 'returns5Y', 'returns10Y',
      'sipReturns3Y', 'sipReturns5Y', 'sipReturns10Y',
      'beta', 'sharpeRatio', 'sortinoRatio', 'jensensAlpha', 'treynorRatio', 'informationRatio',
      'volatility', 'maximumDrawdown', 'upsideCaptureRatio', 'downsideCaptureRatio',
      'largeCapAllocation', 'midCapAllocation', 'smallCapAllocation',
    ];
    
    const missing = requiredMetrics.filter(m => !data[m] && data[m] !== 0);
    if (missing.length > 0) {
      logger.warn(`   ⚠️ Missing metrics: ${missing.slice(0, 10).join(', ')}${missing.length > 10 ? '...' : ''}`);
    }
  } catch (error) {
    logger.error(`❌ Scraper failed:`, error as Error);
  }
}

async function diagnoseStock(symbol: string) {
  logger.info(`\n🔍 DIAGNOSING STOCK: ${symbol}`);
  logger.info('='.repeat(60));
  
  // Test 1: Check stock mapping
  logger.info('\n1️⃣ Checking stock mapping...');
  try {
    const url = await getStockURLFromMapping(symbol);
    if (url) {
      logger.info(`✅ Found in mapping: ${url}`);
    } else {
      logger.warn(`❌ NOT in stock mapping`);
    }
  } catch (error) {
    logger.error(`❌ Error loading stock mapping:`, error as Error);
  }
  
  // Test 2: Try full scraper
  logger.info('\n2️⃣ Testing full scraper...');
  try {
    const data = await scrapeMoneycontrolStockComprehensive(symbol);
    logger.info(`✅ Scraper returned ${Object.keys(data).length} metrics`);
    logger.info(`   Name: ${data.name || 'N/A'}`);
    logger.info(`   Current Price: ${data.currentPrice || 'N/A'}`);
    logger.info(`   Market Cap: ${data.marketCap || 'N/A'}`);
    logger.info(`   Sector: ${data.sector || 'N/A'}`);
    logger.info(`   Industry: ${data.industry || 'N/A'}`);
    logger.info(`   NSE Code: ${data.nseCode || 'N/A'}`);
    logger.info(`   P/E Ratio: ${data.peRatio || 'N/A'}`);
    logger.info(`   ROE: ${data.roe || 'N/A'}`);
    
    // Check for JavaScript code
    if (data.nseCode && (data.nseCode.includes('=') || data.nseCode.includes('rtBefore'))) {
      logger.warn(`   ⚠️ NSE Code contains JavaScript: "${data.nseCode}"`);
    }
    if (data.industry && data.industry.includes('=')) {
      logger.warn(`   ⚠️ Industry contains JavaScript: "${data.industry}"`);
    }
  } catch (error) {
    logger.error(`❌ Scraper failed:`, error as Error);
  }
}

async function main() {
  logger.info('🚀 Starting Metric Diagnosis');
  logger.info('='.repeat(60));
  
  await diagnoseMF('MIB092');
  await diagnoseStock('SRF');
  
  logger.info('\n✅ Diagnosis Complete!');
}

main().catch(error => {
  logger.error('Diagnosis failed:', error);
  process.exit(1);
});


