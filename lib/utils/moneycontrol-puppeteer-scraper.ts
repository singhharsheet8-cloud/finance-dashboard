// Comprehensive Puppeteer-based Moneycontrol scraper
// This scraper uses headless browser to handle JavaScript-rendered content

import { logger } from './logger';
import * as cheerio from 'cheerio';
import { getMoneycontrolURLs } from './moneycontrol-url-resolver';
import { getStockURLFromMapping } from './stock-url-extractor';

let puppeteer: any = null;

/**
 * Initialize Puppeteer (lazy load)
 */
async function getPuppeteer() {
  if (!puppeteer) {
    try {
      puppeteer = await import('puppeteer');
    } catch (error) {
      logger.warn('Puppeteer not available, falling back to static scraping', error as Error);
      return null;
    }
  }
  return puppeteer;
}

/**
 * Comprehensive MF scraper using Puppeteer
 * Extracts ALL metrics from Moneycontrol MF pages
 */
export async function scrapeMoneycontrolMFWithPuppeteer(
  schemeCode: string,
  fundName?: string
): Promise<any> {
  const data: any = { schemeCode };
  
  // Get Puppeteer
  const puppeteerModule = await getPuppeteer();
  if (!puppeteerModule) {
    throw new Error('Puppeteer not available');
  }
  
  // Get URLs to try
  const urls = await getMoneycontrolURLs(schemeCode, fundName);
  if (urls.length === 0) {
    throw new Error(`No URLs found for scheme code ${schemeCode}`);
  }
  
  let browser: any = null;
  let page: any = null;
  
  try {
    // Launch browser
    browser = await puppeteerModule.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--disable-gpu',
        '--window-size=1920,1080',
      ],
    });
    
    page = await browser.newPage();
    
    // Set viewport and user agent
    await page.setViewport({ width: 1920, height: 1080 });
    await page.setUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
    
    // Try each URL until one works
    let html: string | null = null;
    let workingUrl: string | null = null;
    
    for (const url of urls) {
      try {
        logger.info(`Trying URL: ${url}`);
        await page.goto(url, {
          waitUntil: 'networkidle2',
          timeout: 30000,
        });
        
        // Wait for content to load
        await page.waitForSelector('table, .scheme_per_amt, .prcntreturn', { timeout: 10000 }).catch(() => {});
        await page.waitForTimeout(2000); // Additional wait for dynamic content
        
        html = await page.content();
        
        // Verify it's not an error page
        if (html && html.length > 10000 && !html.includes('404') && !html.includes('Page Not Found')) {
          workingUrl = url;
          logger.info(`Successfully loaded: ${url}`);
          break;
        }
      } catch (error) {
        logger.debug(`Failed to load ${url}:`, error as Error);
        continue;
      }
    }
    
    if (!html || !workingUrl) {
      throw new Error(`Could not load any URL for scheme code ${schemeCode}`);
    }
    
    // Extract all data from the fully rendered HTML
    const $ = cheerio.load(html);
    
    // Extract basic info
    extractBasicInfo($, html, data);
    
    // Extract returns from tables
    extractReturnsFromTables($, data);
    
    // Extract SIP returns
    extractSIPReturnsFromTables($, data);
    
    // Extract from embedded data/scripts
    extractFromEmbeddedData($, html, data);
    
    // Extract from class-based selectors (Moneycontrol uses specific classes)
    extractFromClassSelectors($, data);
    
    // Navigate to Returns page and extract more data
    try {
      const returnsUrl = workingUrl.replace('/nav/', '/nav/').replace(/\/[^/]+$/, '/returns/') + schemeCode;
      await page.goto(returnsUrl, { waitUntil: 'networkidle2', timeout: 20000 }).catch(() => {});
      await page.waitForTimeout(2000);
      const returnsHtml = await page.content();
      const $returns = cheerio.load(returnsHtml);
      extractReturnsFromReturnsPage($returns, data);
    } catch (error) {
      logger.debug('Could not fetch returns page', error as Error);
    }
    
    // Navigate to Risk Ratios page
    try {
      const riskUrl = workingUrl.replace('/nav/', '/nav/').replace(/\/[^/]+$/, '/riskanalysis/') + schemeCode;
      await page.goto(riskUrl, { waitUntil: 'networkidle2', timeout: 20000 }).catch(() => {});
      await page.waitForTimeout(2000);
      const riskHtml = await page.content();
      const $risk = cheerio.load(riskHtml);
      extractRiskRatiosFromRiskPage($risk, data);
    } catch (error) {
      logger.debug('Could not fetch risk ratios page', error as Error);
    }
    
    // Navigate to Portfolio page
    try {
      const portfolioUrl = workingUrl.replace('/nav/', '/').replace(/\/[^/]+$/, '/portfolio-overview/') + schemeCode;
      await page.goto(portfolioUrl, { waitUntil: 'networkidle2', timeout: 20000 }).catch(() => {});
      await page.waitForTimeout(2000);
      const portfolioHtml = await page.content();
      const $portfolio = cheerio.load(portfolioHtml);
      extractAllocationsFromPortfolioPage($portfolio, data);
    } catch (error) {
      logger.debug('Could not fetch portfolio page', error as Error);
    }
    
    logger.info(`Extracted ${Object.keys(data).length} metrics for ${schemeCode}`);
    
    return data;
  } catch (error) {
    logger.error(`Puppeteer scraping failed for ${schemeCode}:`, error as Error);
    throw error;
  } finally {
    if (page) await page.close().catch(() => {});
    if (browser) await browser.close().catch(() => {});
  }
}

/**
 * Comprehensive Stock scraper using Puppeteer
 */
export async function scrapeMoneycontrolStockWithPuppeteer(
  symbol: string,
  companyName?: string,
  sector?: string
): Promise<any> {
  const data: any = { symbol: symbol.toUpperCase() };
  
  const puppeteerModule = await getPuppeteer();
  if (!puppeteerModule) {
    throw new Error('Puppeteer not available');
  }
  
  // Get URL from mapping or generate
  let url: string | null = null;
  try {
    url = await getStockURLFromMapping(symbol);
  } catch (error) {
    logger.debug(`Could not get URL from mapping for ${symbol}`);
  }
  
  if (!url && companyName && sector) {
    const sectorSlug = sector.toLowerCase().replace(/\s+/g, '-');
    const companySlug = companyName.toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-');
    url = `https://www.moneycontrol.com/india/stockpricequote/${sectorSlug}/${companySlug}/${symbol.toUpperCase()}`;
  }
  
  if (!url) {
    throw new Error(`Could not determine URL for stock ${symbol}`);
  }
  
  let browser: any = null;
  let page: any = null;
  
  try {
    browser = await puppeteerModule.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--disable-gpu',
        '--window-size=1920,1080',
      ],
    });
    
    page = await browser.newPage();
    await page.setViewport({ width: 1920, height: 1080 });
    await page.setUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
    
    logger.info(`Scraping stock: ${url}`);
    await page.goto(url, {
      waitUntil: 'networkidle2',
      timeout: 30000,
    });
    
    await page.waitForSelector('table, .pcnsb, .nsestockprice', { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(2000);
    
    const html = await page.content();
    const $ = cheerio.load(html);
    
    // Extract all stock metrics
    extractStockBasicInfo($, html, data);
    extractStockPriceMetrics($, data);
    extractStockFundamentalRatios($, data);
    extractStockFinancialRatios($, data);
    extractStockOwnership($, data);
    extractStockCompanyInfo($, data);
    
    logger.info(`Extracted ${Object.keys(data).length} metrics for stock ${symbol}`);
    
    return data;
  } catch (error) {
    logger.error(`Puppeteer stock scraping failed for ${symbol}:`, error as Error);
    throw error;
  } finally {
    if (page) await page.close().catch(() => {});
    if (browser) await browser.close().catch(() => {});
  }
}

// ========== EXTRACTION FUNCTIONS ==========

function extractBasicInfo($: cheerio.CheerioAPI, html: string, data: any) {
  // Fund name
  const fundName = $('h1.page_heading, h1.navdetails_heading').first().text().trim();
  if (fundName) data.schemeName = fundName;
  
  // NAV
  const navText = $('.navprice, .pcnsb div:contains("NAV")').first().text();
  const navMatch = navText.match(/[\d.]+/);
  if (navMatch) data.nav = parseFloat(navMatch[0]);
  
  // Category
  const category = $('a[href*="performance-tracker"]').first().text().trim();
  if (category) data.category = category;
  
  // Benchmark
  const benchmark = $('input[name="sel_benchmarkIndex"]').val() as string || 
                    $('.scheme_heading:contains("Benchmark")').next().text().trim();
  if (benchmark) data.benchmark = benchmark;
  
  // AUM
  const aumText = $('td:contains("AUM"), td:contains("Asset Size")').first().text();
  const aumMatch = aumText.match(/[\d.]+/);
  if (aumMatch) {
    const aum = parseFloat(aumMatch[0]);
    data.aum = aum * 100; // Convert to crores if needed
  }
  
  // Expense Ratio
  const expenseText = $('td:contains("Expense Ratio"), td:contains("TER")').first().text();
  const expenseMatch = expenseText.match(/([\d.]+)%/);
  if (expenseMatch) data.expenseRatio = parseFloat(expenseMatch[1]);
}

function extractReturnsFromTables($: cheerio.CheerioAPI, data: any) {
  // Find returns table (from IDBI analysis: Table with headers like "1 M", "3 M", "1 Y", "3 Y", "5 Y")
  $('table').each((_: any, table: any) => {
    const $table = $(table);
    const headers: string[] = [];
    $table.find('th').each((_: any, th: any) => {
      headers.push($(th).text().trim());
    });
    
    // Check if this is the returns comparison table
    if (headers.some(h => /1\s*M|3\s*M|1\s*Y|3\s*Y|5\s*Y/i.test(h))) {
      $table.find('tr').each((_: any, row: any) => {
        const $row = $(row);
        const rowText = $row.text();
        
        // Look for "This Fund" row
        if (/This Fund|Fund/i.test(rowText)) {
          $row.find('td').each((j, cell: any) => {
            const header = headers[j] || '';
            const value = $(cell).text().trim();
            const match = value.match(/([+-]?[\d.]+)%/);
            if (!match) return;
            
            const numValue = parseFloat(match[1]);
            
            if (/1\s*M|1M/i.test(header) && !data.returns1M) data.returns1M = numValue;
            if (/3\s*M|3M/i.test(header) && !data.returns3M) data.returns3M = numValue;
            if (/6\s*M|6M/i.test(header) && !data.returns6M) data.returns6M = numValue;
            if (/1\s*Y|1Y/i.test(header) && !data.returns1Y) data.returns1Y = numValue;
            if (/2\s*Y|2Y/i.test(header) && !data.returns2Y) data.returns2Y = numValue;
            if (/3\s*Y|3Y/i.test(header) && !data.returns3Y) data.returns3Y = numValue;
            if (/5\s*Y|5Y/i.test(header) && !data.returns5Y) data.returns5Y = numValue;
            if (/10\s*Y|10Y/i.test(header) && !data.returns10Y) data.returns10Y = numValue;
          });
        }
      });
    }
  });
  
  // Also check for returns in divs with classes (from IDBI HTML)
  $('.prcntreturn, .scheme_per_amt').each((_: any, el: any) => {
    const $el = $(el);
    const text = $el.text();
    const match = text.match(/([+-]?[\d.]+)%/);
    if (!match) return;
    
    const numValue = parseFloat(match[1]);
    const classes = $el.attr('class') || '';
    
    if (/1M|1\s*M/i.test(classes) && !data.returns1M) data.returns1M = numValue;
    if (/3M|3\s*M/i.test(classes) && !data.returns3M) data.returns3M = numValue;
    if (/6M|6\s*M/i.test(classes) && !data.returns6M) data.returns6M = numValue;
    if (/1Y|1\s*Y/i.test(classes) && !data.returns1Y) data.returns1Y = numValue;
    if (/2Y|2\s*Y/i.test(classes) && !data.returns2Y) data.returns2Y = numValue;
    if (/3Y|3\s*Y/i.test(classes) && !data.returns3Y) data.returns3Y = numValue;
    if (/5Y|5\s*Y/i.test(classes) && !data.returns5Y) data.returns5Y = numValue;
    if (/10Y|10\s*Y/i.test(classes) && !data.returns10Y) data.returns10Y = numValue;
  });
}

function extractSIPReturnsFromTables($: cheerio.CheerioAPI, data: any) {
  // Find SIP returns table
  $('table tr').each((_: any, row: any) => {
    const $row = $(row);
    const rowText = $row.text();
    const cells = $row.find('td');
    
    if (/3\s*Year|3Y/i.test(rowText)) {
      const annualised = cells.filter((_, cell: any) => {
        const text = $(cell).text();
        return text.includes('%') && !text.includes('Rank');
      }).last().text();
      const match = annualised.match(/([+-]?[\d.]+)%/);
      if (match && !data.sipReturns3Y) data.sipReturns3Y = parseFloat(match[1]);
    }
    
    if (/5\s*Year|5Y/i.test(rowText)) {
      const annualised = cells.filter((_, cell: any) => {
        const text = $(cell).text();
        return text.includes('%') && !text.includes('Rank');
      }).last().text();
      const match = annualised.match(/([+-]?[\d.]+)%/);
      if (match && !data.sipReturns5Y) data.sipReturns5Y = parseFloat(match[1]);
    }
    
    if (/10\s*Year|10Y/i.test(rowText)) {
      const annualised = cells.filter((_, cell: any) => {
        const text = $(cell).text();
        return text.includes('%') && !text.includes('Rank');
      }).last().text();
      const match = annualised.match(/([+-]?[\d.]+)%/);
      if (match && !data.sipReturns10Y) data.sipReturns10Y = parseFloat(match[1]);
    }
  });
}

function extractFromEmbeddedData($: cheerio.CheerioAPI, html: string, data: any) {
  // Look for JSON data in script tags
  $('script').each((_: any, script: any) => {
    const content = $(script).html() || '';
    if (content.includes('var') && content.includes('data')) {
      // Try to extract data from JavaScript variables
      const navMatch = content.match(/nav["\s:=]+([\d.]+)/i);
      if (navMatch && !data.nav) data.nav = parseFloat(navMatch[1]);
      
      const aumMatch = content.match(/aum["\s:=]+([\d.]+)/i);
      if (aumMatch && !data.aum) data.aum = parseFloat(aumMatch[1]);
    }
  });
}

function extractFromClassSelectors($: cheerio.CheerioAPI, data: any) {
  // Moneycontrol uses specific class patterns
  $('[class*="return"], [class*="nav"], [class*="aum"]').each((_: any, el: any) => {
    const $el = $(el);
    const text = $el.text();
    const classes = $el.attr('class') || '';
    
    // NAV
    if (/nav/i.test(classes) && !data.nav) {
      const match = text.match(/[\d.]+/);
      if (match) data.nav = parseFloat(match[0]);
    }
    
    // AUM
    if (/aum/i.test(classes) && !data.aum) {
      const match = text.match(/[\d.]+/);
      if (match) data.aum = parseFloat(match[0]);
    }
  });
}

function extractReturnsFromReturnsPage($: cheerio.CheerioAPI, data: any) {
  // Extract from Returns page tables
  extractReturnsFromTables($, data);
  extractSIPReturnsFromTables($, data);
}

function extractRiskRatiosFromRiskPage($: cheerio.CheerioAPI, data: any) {
  // Extract risk ratios from Risk Analysis page
  $('table tr, .risk_ratio').each((_: any, row: any) => {
    const $row = $(row);
    const rowText = $row.text();
    const cells = $row.find('td');
    
    const ratioMap: { [key: string]: string } = {
      'Beta': 'beta',
      'Sharpe': 'sharpeRatio',
      'Sortino': 'sortinoRatio',
      "Jensen's Alpha": 'jensensAlpha',
      'Alpha': 'jensensAlpha',
      'Treynor': 'treynorRatio',
      'Information Ratio': 'informationRatio',
      'Volatility': 'volatility',
      'Standard Deviation': 'volatility',
      'Maximum Drawdown': 'maximumDrawdown',
      'Upside Capture': 'upsideCaptureRatio',
      'Downside Capture': 'downsideCaptureRatio',
    };
    
    for (const [label, key] of Object.entries(ratioMap)) {
      if (rowText.includes(label)) {
        const valueCell = cells.eq(1).length > 0 ? cells.eq(1) : cells.last();
        const valueText = valueCell.text().trim();
        const match = valueText.match(/([+-]?[\d.]+)/);
        if (match && !data[key]) {
          data[key] = parseFloat(match[1]);
        }
      }
    }
  });
}

function extractAllocationsFromPortfolioPage($: cheerio.CheerioAPI, data: any) {
  // Extract allocations from Portfolio page
  $('table tr, .allocation').each((_: any, row: any) => {
    const $row = $(row);
    const rowText = $row.text();
    const cells = $row.find('td');
    
    const allocationMap: { [key: string]: string } = {
      'Large Cap': 'largeCapAllocation',
      'Mid Cap': 'midCapAllocation',
      'Small Cap': 'smallCapAllocation',
      'Top 10 Holdings': 'top10HoldingsConcentration',
      'Top 10': 'top10HoldingsConcentration',
      'Turnover': 'turnoverRatio',
      'Turnover Ratio': 'turnoverRatio',
    };
    
    for (const [label, key] of Object.entries(allocationMap)) {
      if (rowText.includes(label)) {
        const valueCell = cells.eq(1).length > 0 ? cells.eq(1) : cells.last();
        const valueText = valueCell.text().trim();
        const match = valueText.match(/([\d.]+)%?/);
        if (match && !data[key]) {
          data[key] = parseFloat(match[1]);
        }
      }
    }
  });
}

// Stock extraction functions
function extractStockBasicInfo($: cheerio.CheerioAPI, html: string, data: any) {
  const name = $('h1, .pcnsb h1').first().text().trim();
  if (name) data.name = name;
  
  const priceText = $('.pcnsb div, .nsestockprice').first().text();
  const priceMatch = priceText.match(/[\d.]+/);
  if (priceMatch) data.currentPrice = parseFloat(priceMatch[0]);
}

function extractStockPriceMetrics($: cheerio.CheerioAPI, data: any) {
  $('table tr').each((_: any, row: any) => {
    const $row = $(row);
    const rowText = $row.text();
    const cells = $row.find('td');
    
    if (/High|Low|Open|Previous/i.test(rowText)) {
      const label = rowText.match(/(High|Low|Open|Previous)/i)?.[1];
      const value = cells.eq(1).text().trim();
      const match = value.match(/[\d.]+/);
      if (match && label) {
        if (/High/i.test(label)) data.high = parseFloat(match[0]);
        if (/Low/i.test(label)) data.low = parseFloat(match[0]);
        if (/Open/i.test(label)) data.open = parseFloat(match[0]);
        if (/Previous/i.test(label)) data.previousClose = parseFloat(match[0]);
      }
    }
  });
}

function extractStockFundamentalRatios($: cheerio.CheerioAPI, data: any) {
  $('table tr').each((_: any, row: any) => {
    const $row = $(row);
    const rowText = $row.text();
    const cells = $row.find('td');
    
    if (/P\/E|P\/B|Dividend|Market Cap/i.test(rowText)) {
      const label = rowText.match(/(P\/E|P\/B|Dividend|Market Cap)/i)?.[1];
      const value = cells.eq(1).text().trim();
      const match = value.match(/[\d.]+/);
      if (match && label) {
        if (/P\/E/i.test(label)) data.peRatio = parseFloat(match[0]);
        if (/P\/B/i.test(label)) data.pbRatio = parseFloat(match[0]);
        if (/Dividend/i.test(label)) data.dividendYield = parseFloat(match[0]);
        if (/Market Cap/i.test(label)) data.marketCap = parseFloat(match[0]);
      }
    }
  });
}

function extractStockFinancialRatios($: cheerio.CheerioAPI, data: any) {
  $('table tr').each((_: any, row: any) => {
    const $row = $(row);
    const rowText = $row.text();
    const cells = $row.find('td');
    
    const ratioMap: { [key: string]: string } = {
      'ROE': 'roe',
      'ROCE': 'roce',
      'Debt to Equity': 'debtToEquity',
      'Current Ratio': 'currentRatio',
    };
    
    for (const [label, key] of Object.entries(ratioMap)) {
      if (rowText.includes(label)) {
        const value = cells.eq(1).text().trim();
        const match = value.match(/[\d.]+/);
        if (match && !data[key]) {
          data[key] = parseFloat(match[0]);
        }
      }
    }
  });
}

function extractStockOwnership($: cheerio.CheerioAPI, data: any) {
  $('table tr').each((_: any, row: any) => {
    const $row = $(row);
    const rowText = $row.text();
    const cells = $row.find('td');
    
    if (/Promoter|FII|DII|Public/i.test(rowText)) {
      const label = rowText.match(/(Promoter|FII|DII|Public)/i)?.[1];
      const value = cells.eq(1).text().trim();
      const match = value.match(/[\d.]+/);
      if (match && label) {
        if (/Promoter/i.test(label)) data.promoterHolding = parseFloat(match[0]);
        if (/FII/i.test(label)) data.fiiHolding = parseFloat(match[0]);
        if (/DII/i.test(label)) data.diiHolding = parseFloat(match[0]);
        if (/Public/i.test(label)) data.publicHolding = parseFloat(match[0]);
      }
    }
  });
}

function extractStockCompanyInfo($: cheerio.CheerioAPI, data: any) {
  const sector = $('a[href*="stockpricequote"]').first().text().trim();
  if (sector) data.sector = sector;
  
  const description = $('.company_info, .about_company').first().text().trim();
  if (description) data.description = description;
}
