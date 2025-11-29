// Moneycontrol scraper using Puppeteer (headless browser) for JavaScript-rendered content

import { logger } from './logger';

let puppeteer: any = null;
try {
  puppeteer = require('puppeteer');
} catch {
  try {
    puppeteer = require('puppeteer-core');
  } catch {
    // Puppeteer not available
  }
}

/**
 * Scrape Moneycontrol using headless browser
 * This handles JavaScript-rendered content
 */
export async function scrapeMoneycontrolWithBrowser(
  schemeCode: string,
  fundName?: string
): Promise<any> {
  if (!puppeteer) {
    logger.warn('Puppeteer not available, skipping browser scraping');
    throw new Error('Puppeteer not available');
  }

  let browser: any = null;
  try {
    browser = await puppeteer.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--disable-gpu',
      ],
      timeout: 10000, // 10 second timeout for launch
    });
  } catch (error) {
    logger.warn('Failed to launch Puppeteer browser', error as Error);
    throw error;
  }

  try {
    const page = await browser.newPage();
    
    // Set realistic viewport
    await page.setViewport({ width: 1920, height: 1080 });
    
    // Set user agent
    await page.setUserAgent(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    );

    // Try multiple URL patterns
    const { getMoneycontrolURLs } = await import('./moneycontrol-url-resolver');
    let urlPatterns: string[] = [];
    try {
      urlPatterns = await getMoneycontrolURLs(schemeCode, fundName);
      if (!Array.isArray(urlPatterns) || urlPatterns.length === 0) {
        urlPatterns = [
          `https://www.moneycontrol.com/mutual-funds/nav/${schemeCode}`,
          `https://www.moneycontrol.com/mf/${schemeCode}`,
        ];
      }
    } catch (error) {
      logger.warn(`Failed to get URL patterns, using defaults`, error as Error);
      urlPatterns = [
        `https://www.moneycontrol.com/mutual-funds/nav/${schemeCode}`,
        `https://www.moneycontrol.com/mf/${schemeCode}`,
      ];
    }
    
    let html = '';
    let workingUrl = '';
    
    for (const url of urlPatterns) {
      try {
        logger.info(`Trying Moneycontrol URL: ${url}`);
        
        // Navigate with timeout
        await page.goto(url, {
          waitUntil: 'networkidle2',
          timeout: 30000,
        });
        
        // Wait for content to load
        await page.waitForTimeout(2000);
        
        // Check if page loaded successfully
        const title = await page.title();
        const urlAfterNav = page.url();
        
        // Check if we're on an error page
        if (title.includes('404') || title.includes('Not Found') || urlAfterNav.includes('/error')) {
          continue;
        }
        
        // Get page content
        html = await page.content();
        
        // Verify we have fund data
        if (html.includes('NAV') || html.includes('mutual fund') || html.includes('scheme')) {
          workingUrl = url;
          logger.info(`Successfully loaded Moneycontrol page: ${url}`);
          break;
        }
      } catch (error) {
        logger.warn(`Failed to load ${url}`, error as Error);
        continue;
      }
    }
    
    if (!html || html.length < 1000) {
      throw new Error('Failed to load any Moneycontrol page');
    }
    
    // Extract data using enhanced parser
    const { scrapeMoneycontrolMFEnhanced } = await import('./enhanced-scrapers');
    
    // Use the HTML we got from browser
    const $ = require('cheerio').load(html);
    const data: any = { schemeCode };
    
    // Extract all data using comprehensive methods
    const { extractAllData } = await import('./moneycontrol-data-extractor');
    const extractedData = extractAllData(html);
    Object.assign(data, extractedData);
    
    // Also try to extract from page context (JavaScript variables)
    try {
      const pageData = await page.evaluate(() => {
        const data: any = {};
        
        // Try to get data from window objects
        if ((window as any).__NEXT_DATA__) {
          const nextData = (window as any).__NEXT_DATA__;
          if (nextData.props?.pageProps) {
            Object.assign(data, nextData.props.pageProps);
          }
        }
        
        // Try to get from global variables
        if ((window as any).fundData) {
          Object.assign(data, (window as any).fundData);
        }
        
        // Extract from DOM
        const navEl = document.querySelector('.nav-value, .nav_val, [class*="nav"]');
        if (navEl) {
          data.nav = parseFloat(navEl.textContent?.replace(/[₹,\s]/g, '') || '0');
        }
        
        return data;
      });
      
      Object.assign(data, pageData);
    } catch (error) {
      // Continue without page data
    }
    
    // Use enhanced extraction functions
    const {
      extractNAV, extractFundName, extractCategory, extractBenchmark, extractNAVDate,
      extractAUM, extractExpenseRatio, extractExitLoad, extractReturn, extractSIPReturn,
      extractRiskRatio, extractVolatility, extractMaximumDrawdown, extractInformationRatio,
      extractShareOfCategoryAUM, extractCaptureRatio, extractAllocation, extractTop10Concentration,
      extractTurnoverRatio, extractFundManager, extractLaunchDate, extractSectorAllocations,
      extractTopHoldings,
    } = await import('./enhanced-scrapers');
    
    // Extract all fields comprehensively
    if (!data.nav || data.nav === 0) data.nav = extractNAV($, html);
    if (!data.schemeName) data.schemeName = extractFundName($, html) || `MF ${schemeCode}`;
    if (!data.category) data.category = extractCategory($, html) || 'Unknown';
    if (!data.benchmark) data.benchmark = extractBenchmark($, html);
    if (!data.navDate) data.navDate = extractNAVDate($, html);
    if (!data.aum) data.aum = extractAUM($, html);
    if (!data.shareOfCategoryAUM) data.shareOfCategoryAUM = extractShareOfCategoryAUM($, html);
    if (!data.expenseRatio) data.expenseRatio = extractExpenseRatio($, html);
    if (!data.exitLoad) data.exitLoad = extractExitLoad($, html);
    
    // Returns
    if (!data.returns3Y) data.returns3Y = extractReturn($, html, '3Y');
    if (!data.returns5Y) data.returns5Y = extractReturn($, html, '5Y');
    if (!data.returns10Y) data.returns10Y = extractReturn($, html, '10Y');
    
    // SIP Returns
    if (!data.sipReturns3Y) data.sipReturns3Y = extractSIPReturn($, html, '3Y');
    if (!data.sipReturns5Y) data.sipReturns5Y = extractSIPReturn($, html, '5Y');
    if (!data.sipReturns10Y) data.sipReturns10Y = extractSIPReturn($, html, '10Y');
    
    // Risk Ratios
    if (!data.beta) data.beta = extractRiskRatio($, html, 'Beta');
    if (!data.sharpeRatio) data.sharpeRatio = extractRiskRatio($, html, 'Sharpe');
    if (!data.sortinoRatio) data.sortinoRatio = extractRiskRatio($, html, 'Sortino');
    if (!data.jensensAlpha) data.jensensAlpha = extractRiskRatio($, html, 'Alpha');
    if (!data.treynorRatio) data.treynorRatio = extractRiskRatio($, html, 'Treynor');
    if (!data.informationRatio) data.informationRatio = extractInformationRatio($, html);
    if (!data.volatility) data.volatility = extractVolatility($, html);
    if (!data.maximumDrawdown) data.maximumDrawdown = extractMaximumDrawdown($, html);
    
    // Capture Ratios
    if (!data.upsideCaptureRatio) data.upsideCaptureRatio = extractCaptureRatio($, html, 'Upside');
    if (!data.downsideCaptureRatio) data.downsideCaptureRatio = extractCaptureRatio($, html, 'Downside');
    
    // Allocations
    if (!data.largeCapAllocation) data.largeCapAllocation = extractAllocation($, html, 'Large Cap');
    if (!data.midCapAllocation) data.midCapAllocation = extractAllocation($, html, 'Mid Cap');
    if (!data.smallCapAllocation) data.smallCapAllocation = extractAllocation($, html, 'Small Cap');
    if (!data.top10HoldingsConcentration) data.top10HoldingsConcentration = extractTop10Concentration($, html);
    if (!data.turnoverRatio) data.turnoverRatio = extractTurnoverRatio($, html);
    
    // Additional
    if (!data.fundManager) data.fundManager = extractFundManager($, html);
    if (!data.launchDate) data.launchDate = extractLaunchDate($, html);
    if (!data.topSectors || data.topSectors.length === 0) data.topSectors = extractSectorAllocations($, html);
    if (!data.topHoldings || data.topHoldings.length === 0) data.topHoldings = extractTopHoldings($, html);
    
    // Map to CSV structure
    const { mapToCSVStructure } = await import('./enhanced-scrapers');
    const mappedData = mapToCSVStructure(data);
    
    logger.info(`Browser scraping completed for ${schemeCode}`, {
      schemeCode,
      url: workingUrl,
      dataPoints: Object.keys(mappedData).length,
      hasReturns: !!(mappedData.returns3Y || mappedData.returns5Y),
      hasRiskRatios: !!(mappedData.sharpeRatio || mappedData.beta),
    });
    
    return mappedData;
  } finally {
    await browser.close();
  }
}

/**
 * Fallback: Try to find Moneycontrol API endpoints
 */
export async function findMoneycontrolAPI(schemeCode: string): Promise<any> {
  // Moneycontrol might have internal APIs
  const apiUrls = [
    `https://www.moneycontrol.com/mcapi/v1/mutual-funds/${schemeCode}`,
    `https://api.moneycontrol.com/mf/${schemeCode}`,
    `https://www.moneycontrol.com/api/mf/${schemeCode}`,
  ];
  
  for (const url of apiUrls) {
    try {
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0',
          'Accept': 'application/json',
        },
        signal: AbortSignal.timeout(10000),
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data && Object.keys(data).length > 0) {
          return data;
        }
      }
    } catch (error) {
      continue;
    }
  }
  
  return null;
}




import { logger } from './logger';

let puppeteer: any = null;
try {
  puppeteer = require('puppeteer');
} catch {
  try {
    puppeteer = require('puppeteer-core');
  } catch {
    // Puppeteer not available
  }
}

/**
 * Scrape Moneycontrol using headless browser
 * This handles JavaScript-rendered content
 */
export async function scrapeMoneycontrolWithBrowser(
  schemeCode: string,
  fundName?: string
): Promise<any> {
  if (!puppeteer) {
    logger.warn('Puppeteer not available, skipping browser scraping');
    throw new Error('Puppeteer not available');
  }

  let browser: any = null;
  try {
    browser = await puppeteer.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--disable-gpu',
      ],
      timeout: 10000, // 10 second timeout for launch
    });
  } catch (error) {
    logger.warn('Failed to launch Puppeteer browser', error as Error);
    throw error;
  }

  try {
    const page = await browser.newPage();
    
    // Set realistic viewport
    await page.setViewport({ width: 1920, height: 1080 });
    
    // Set user agent
    await page.setUserAgent(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    );

    // Try multiple URL patterns
    const { getMoneycontrolURLs } = await import('./moneycontrol-url-resolver');
    let urlPatterns: string[] = [];
    try {
      urlPatterns = await getMoneycontrolURLs(schemeCode, fundName);
      if (!Array.isArray(urlPatterns) || urlPatterns.length === 0) {
        urlPatterns = [
          `https://www.moneycontrol.com/mutual-funds/nav/${schemeCode}`,
          `https://www.moneycontrol.com/mf/${schemeCode}`,
        ];
      }
    } catch (error) {
      logger.warn(`Failed to get URL patterns, using defaults`, error as Error);
      urlPatterns = [
        `https://www.moneycontrol.com/mutual-funds/nav/${schemeCode}`,
        `https://www.moneycontrol.com/mf/${schemeCode}`,
      ];
    }
    
    let html = '';
    let workingUrl = '';
    
    for (const url of urlPatterns) {
      try {
        logger.info(`Trying Moneycontrol URL: ${url}`);
        
        // Navigate with timeout
        await page.goto(url, {
          waitUntil: 'networkidle2',
          timeout: 30000,
        });
        
        // Wait for content to load
        await page.waitForTimeout(2000);
        
        // Check if page loaded successfully
        const title = await page.title();
        const urlAfterNav = page.url();
        
        // Check if we're on an error page
        if (title.includes('404') || title.includes('Not Found') || urlAfterNav.includes('/error')) {
          continue;
        }
        
        // Get page content
        html = await page.content();
        
        // Verify we have fund data
        if (html.includes('NAV') || html.includes('mutual fund') || html.includes('scheme')) {
          workingUrl = url;
          logger.info(`Successfully loaded Moneycontrol page: ${url}`);
          break;
        }
      } catch (error) {
        logger.warn(`Failed to load ${url}`, error as Error);
        continue;
      }
    }
    
    if (!html || html.length < 1000) {
      throw new Error('Failed to load any Moneycontrol page');
    }
    
    // Extract data using enhanced parser
    const { scrapeMoneycontrolMFEnhanced } = await import('./enhanced-scrapers');
    
    // Use the HTML we got from browser
    const $ = require('cheerio').load(html);
    const data: any = { schemeCode };
    
    // Extract all data using comprehensive methods
    const { extractAllData } = await import('./moneycontrol-data-extractor');
    const extractedData = extractAllData(html);
    Object.assign(data, extractedData);
    
    // Also try to extract from page context (JavaScript variables)
    try {
      const pageData = await page.evaluate(() => {
        const data: any = {};
        
        // Try to get data from window objects
        if ((window as any).__NEXT_DATA__) {
          const nextData = (window as any).__NEXT_DATA__;
          if (nextData.props?.pageProps) {
            Object.assign(data, nextData.props.pageProps);
          }
        }
        
        // Try to get from global variables
        if ((window as any).fundData) {
          Object.assign(data, (window as any).fundData);
        }
        
        // Extract from DOM
        const navEl = document.querySelector('.nav-value, .nav_val, [class*="nav"]');
        if (navEl) {
          data.nav = parseFloat(navEl.textContent?.replace(/[₹,\s]/g, '') || '0');
        }
        
        return data;
      });
      
      Object.assign(data, pageData);
    } catch (error) {
      // Continue without page data
    }
    
    // Use enhanced extraction functions
    const {
      extractNAV, extractFundName, extractCategory, extractBenchmark, extractNAVDate,
      extractAUM, extractExpenseRatio, extractExitLoad, extractReturn, extractSIPReturn,
      extractRiskRatio, extractVolatility, extractMaximumDrawdown, extractInformationRatio,
      extractShareOfCategoryAUM, extractCaptureRatio, extractAllocation, extractTop10Concentration,
      extractTurnoverRatio, extractFundManager, extractLaunchDate, extractSectorAllocations,
      extractTopHoldings,
    } = await import('./enhanced-scrapers');
    
    // Extract all fields comprehensively
    if (!data.nav || data.nav === 0) data.nav = extractNAV($, html);
    if (!data.schemeName) data.schemeName = extractFundName($, html) || `MF ${schemeCode}`;
    if (!data.category) data.category = extractCategory($, html) || 'Unknown';
    if (!data.benchmark) data.benchmark = extractBenchmark($, html);
    if (!data.navDate) data.navDate = extractNAVDate($, html);
    if (!data.aum) data.aum = extractAUM($, html);
    if (!data.shareOfCategoryAUM) data.shareOfCategoryAUM = extractShareOfCategoryAUM($, html);
    if (!data.expenseRatio) data.expenseRatio = extractExpenseRatio($, html);
    if (!data.exitLoad) data.exitLoad = extractExitLoad($, html);
    
    // Returns
    if (!data.returns3Y) data.returns3Y = extractReturn($, html, '3Y');
    if (!data.returns5Y) data.returns5Y = extractReturn($, html, '5Y');
    if (!data.returns10Y) data.returns10Y = extractReturn($, html, '10Y');
    
    // SIP Returns
    if (!data.sipReturns3Y) data.sipReturns3Y = extractSIPReturn($, html, '3Y');
    if (!data.sipReturns5Y) data.sipReturns5Y = extractSIPReturn($, html, '5Y');
    if (!data.sipReturns10Y) data.sipReturns10Y = extractSIPReturn($, html, '10Y');
    
    // Risk Ratios
    if (!data.beta) data.beta = extractRiskRatio($, html, 'Beta');
    if (!data.sharpeRatio) data.sharpeRatio = extractRiskRatio($, html, 'Sharpe');
    if (!data.sortinoRatio) data.sortinoRatio = extractRiskRatio($, html, 'Sortino');
    if (!data.jensensAlpha) data.jensensAlpha = extractRiskRatio($, html, 'Alpha');
    if (!data.treynorRatio) data.treynorRatio = extractRiskRatio($, html, 'Treynor');
    if (!data.informationRatio) data.informationRatio = extractInformationRatio($, html);
    if (!data.volatility) data.volatility = extractVolatility($, html);
    if (!data.maximumDrawdown) data.maximumDrawdown = extractMaximumDrawdown($, html);
    
    // Capture Ratios
    if (!data.upsideCaptureRatio) data.upsideCaptureRatio = extractCaptureRatio($, html, 'Upside');
    if (!data.downsideCaptureRatio) data.downsideCaptureRatio = extractCaptureRatio($, html, 'Downside');
    
    // Allocations
    if (!data.largeCapAllocation) data.largeCapAllocation = extractAllocation($, html, 'Large Cap');
    if (!data.midCapAllocation) data.midCapAllocation = extractAllocation($, html, 'Mid Cap');
    if (!data.smallCapAllocation) data.smallCapAllocation = extractAllocation($, html, 'Small Cap');
    if (!data.top10HoldingsConcentration) data.top10HoldingsConcentration = extractTop10Concentration($, html);
    if (!data.turnoverRatio) data.turnoverRatio = extractTurnoverRatio($, html);
    
    // Additional
    if (!data.fundManager) data.fundManager = extractFundManager($, html);
    if (!data.launchDate) data.launchDate = extractLaunchDate($, html);
    if (!data.topSectors || data.topSectors.length === 0) data.topSectors = extractSectorAllocations($, html);
    if (!data.topHoldings || data.topHoldings.length === 0) data.topHoldings = extractTopHoldings($, html);
    
    // Map to CSV structure
    const { mapToCSVStructure } = await import('./enhanced-scrapers');
    const mappedData = mapToCSVStructure(data);
    
    logger.info(`Browser scraping completed for ${schemeCode}`, {
      schemeCode,
      url: workingUrl,
      dataPoints: Object.keys(mappedData).length,
      hasReturns: !!(mappedData.returns3Y || mappedData.returns5Y),
      hasRiskRatios: !!(mappedData.sharpeRatio || mappedData.beta),
    });
    
    return mappedData;
  } finally {
    await browser.close();
  }
}

/**
 * Fallback: Try to find Moneycontrol API endpoints
 */
export async function findMoneycontrolAPI(schemeCode: string): Promise<any> {
  // Moneycontrol might have internal APIs
  const apiUrls = [
    `https://www.moneycontrol.com/mcapi/v1/mutual-funds/${schemeCode}`,
    `https://api.moneycontrol.com/mf/${schemeCode}`,
    `https://www.moneycontrol.com/api/mf/${schemeCode}`,
  ];
  
  for (const url of apiUrls) {
    try {
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0',
          'Accept': 'application/json',
        },
        signal: AbortSignal.timeout(10000),
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data && Object.keys(data).length > 0) {
          return data;
        }
      }
    } catch (error) {
      continue;
    }
  }
  
  return null;
}

