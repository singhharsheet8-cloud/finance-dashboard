// Comprehensive Moneycontrol Stock Scraper - extracts ALL stock metrics
// Similar to MF comprehensive scraper but for stocks

import { logger } from './logger';
import { fetchWithRetry } from './retry';
import { getStockURLFromMapping } from './stock-url-extractor';
import * as cheerio from 'cheerio';
import { scrapeMoneycontrolStockWithPuppeteer } from './moneycontrol-puppeteer-scraper';

/**
 * Comprehensive stock scraper that extracts ALL metrics from Moneycontrol stock pages
 * URL Format: https://www.moneycontrol.com/india/stockpricequote/{sector}/{company-name}/{symbol}
 * Example: https://www.moneycontrol.com/india/stockpricequote/chemicals/himadrispecialitychemical/HCI01
 */
export async function scrapeMoneycontrolStockComprehensive(
  symbol: string,
  companyName?: string,
  sector?: string
): Promise<any> {
  const data: any = { symbol: symbol.toUpperCase() };
  
  // Strategy 1: Try Puppeteer FIRST (handles JavaScript-rendered content, gets ALL metrics)
  try {
    const puppeteerData = await scrapeMoneycontrolStockWithPuppeteer(symbol, companyName, sector);
    if (puppeteerData && (puppeteerData.currentPrice || puppeteerData.name)) {
      Object.assign(data, puppeteerData);
      logger.info(`✅ Got comprehensive data from Puppeteer for stock ${symbol} (${Object.keys(puppeteerData).length} metrics)`);
      return data; // Return early if Puppeteer succeeds
    }
  } catch (error) {
    logger.warn(`Puppeteer stock scraper failed, trying HTTP scraper`, error as Error);
  }
  
  // Strategy 2: Fallback to HTTP scraping
  // Step 1: Try to get URL from mapping first (MOST RELIABLE)
  let url: string | null = null;
  try {
    url = await getStockURLFromMapping(symbol);
    if (url) {
      logger.info(`Found URL from stock mapping: ${url}`);
    }
  } catch (error) {
    logger.debug(`Stock mapping not available, using fallback URL generation`);
  }
  
  // Step 2: Generate URL if not found in mapping
  if (!url) {
    url = generateStockURL(symbol, companyName, sector);
  }
  
  logger.info(`Scraping Moneycontrol stock: ${url}`);
  
  // Step 2: Fetch the page
  let html: string;
  try {
    const axios = (await import('axios')).default;
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
        'Referer': 'https://www.google.com/',
      },
      timeout: 20000,
      maxRedirects: 5,
    });
    html = response.data;
  } catch (error) {
    logger.error(`Failed to fetch ${url}`, error as Error);
    throw error;
  }
  
  if (!html || html.length < 1000) {
    throw new Error('Invalid HTML response');
  }
  
  // Step 3: Parse ALL data comprehensively
  const $ = cheerio.load(html);
  
  // Extract basic info (price, name, exchange)
  extractBasicInfo($, html, data);
  
  // Extract price metrics
  extractPriceMetrics($, html, data);
  
  // Extract fundamental ratios
  extractFundamentalRatios($, html, data);
  
  // Extract financial ratios
  extractFinancialRatios($, html, data);
  
  // Extract ownership data
  extractOwnership($, html, data);
  
  // Extract company information
  extractCompanyInfo($, html, data);
  
  // Extract financials summary
  extractFinancialsSummary($, html, data);
  
  // Extract from JSON data (if available)
  extractFromJSON($, html, data);
  
  logger.info(`Extracted ${Object.keys(data).length} data points for ${symbol}`);
  
  return data;
}

/**
 * Generate Moneycontrol stock URL
 */
function generateStockURL(symbol: string, companyName?: string, sector?: string): string {
  // If we have all components, use them
  if (sector && companyName) {
    const sectorSlug = sector.toLowerCase().replace(/\s+/g, '-');
    const companySlug = companyName.toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
    return `https://www.moneycontrol.com/india/stockpricequote/${sectorSlug}/${companySlug}/${symbol.toUpperCase()}`;
  }
  
  // Fallback: try direct symbol URL
  return `https://www.moneycontrol.com/india/stockpricequote/${symbol.toLowerCase()}`;
}

/**
 * Extract basic information (name, price, exchange, symbol)
 */
function extractBasicInfo($: any, html: string, data: any): void {
  // Company name from title or h1 - avoid JavaScript code
  const titleText = $('title').text() || '';
  // Extract name before first pipe or comma (avoid long descriptions)
  const nameMatch = titleText.match(/^([^|,]+)/);
  if (nameMatch) {
    let name = nameMatch[1].trim();
    // Remove common suffixes that are not part of company name
    name = name.replace(/\s*(Share Price|Stock Price|Ltd\.|Limited).*$/i, '');
    data.name = name;
  } else {
    // Try h1, but avoid script tags
    const h1Text = $('h1').not('script').first().text().trim();
    if (h1Text && !h1Text.includes('=') && !h1Text.includes('function')) {
      data.name = h1Text;
    } else {
      data.name = $('.pcnsb h1').not('script').first().text().trim() ||
                  $('.company-name').not('script').first().text().trim() ||
                  data.symbol; // Fallback to symbol
    }
  }
  
  // Current price - try multiple selectors
  let priceText: string | null = null;
  
  // Try common Moneycontrol price selectors
  const priceSelectors = [
    '.pcnsb div[class*="price"]',
    '.nseprice',
    '#nsecp',
    '#bsecp',
    '.inprice1',
    'span[class*="price"]',
    '[id*="price"]',
    '.stockprice',
    '.price',
  ];
  
  for (const selector of priceSelectors) {
    const element = $(selector).not('script').first();
    if (element.length > 0) {
      const text = element.text().trim();
      const match = text.match(/[\d,]+\.?\d*/);
      if (match) {
        priceText = match[0];
        break;
      }
    }
  }
  
  // Fallback: regex from HTML
  if (!priceText) {
    const priceRegex = /(?:₹|Rs\.?)\s*([\d,]+\.?\d*)/i;
    const match = html.match(priceRegex);
    if (match) {
      priceText = match[1];
    }
  }
  
  if (priceText) {
    data.currentPrice = parseFloat(priceText.replace(/[₹,\s]/g, ''));
  }
  
  // Exchange (NSE/BSE)
  const exchangeText = $('td:contains("Exchange")').next().text().trim() ||
                       html.match(/Exchange[:\s]*(NSE|BSE)/i)?.[1];
  if (exchangeText) {
    data.exchange = exchangeText.toUpperCase().includes('NSE') ? 'NSE' : 'BSE';
  }
  
  // Sector - avoid JavaScript code
  const sectorCell = $('td:contains("Sector")').not('script');
  const sectorText = sectorCell.length > 0 ? sectorCell.next().not('script').text().trim() : null;
  if (sectorText && !sectorText.includes('=') && !sectorText.includes('value.') && !/^\d+\.?\d*$/.test(sectorText)) {
    data.sector = sectorText;
  } else {
    // Try alternative selectors
    const altSector = $('[class*="sector"]').not('script').first().text().trim();
    if (altSector && !altSector.includes('=') && !altSector.includes('value.')) {
      data.sector = altSector;
    }
  }
  
  // Industry - avoid JavaScript code
  const industryCell = $('td:contains("Industry")').not('script');
  const industryText = industryCell.length > 0 ? industryCell.next().not('script').text().trim() : null;
  if (industryText && !industryText.includes('=') && !industryText.includes('value.') && !industryText.includes('function')) {
    data.industry = industryText;
  }
}

/**
 * Extract price metrics (change, volume, high, low, 52-week, etc.)
 */
function extractPriceMetrics($: any, html: string, data: any): void {
  // Change and change %
  const changeText = $('.pcnsb div[class*="change"]').first().text().trim() ||
                     $('span[class*="change"]').first().text().trim() ||
                     $('.pricupdn').text().trim() ||
                     $('[id*="change"]').first().text().trim();
  if (changeText) {
    const changeMatch = changeText.match(/([+-]?[\d,]+\.?\d*)\s*\(([+-]?[\d,]+\.?\d*)%\)/);
    if (changeMatch) {
      data.change = parseFloat(changeMatch[1].replace(/,/g, ''));
      data.changePercent = parseFloat(changeMatch[2].replace(/,/g, ''));
    }
  }
  
  // Volume
  const volumeText = $('td:contains("Volume")').next().text().trim() ||
                     $('td:contains("Traded Volume")').next().text().trim() ||
                     $('[data-name="volume"]').text().trim() ||
                     html.match(/Volume[:\s]*([\d,]+)/i)?.[1];
  if (volumeText) {
    data.volume = parseFloat(volumeText.replace(/,/g, ''));
  }
  
  // High
  const highText = $('td:contains("High")').next().text().trim() ||
                   $('td:contains("Day High")').next().text().trim() ||
                   $('[data-name="high"]').text().trim() ||
                   html.match(/High[:\s]*₹?\s*([\d,]+\.?\d*)/i)?.[1];
  if (highText) {
    data.high = parseFloat(highText.replace(/[₹,\s]/g, ''));
  }
  
  // Low
  const lowText = $('td:contains("Low")').next().text().trim() ||
                  $('td:contains("Day Low")').next().text().trim() ||
                  $('[data-name="low"]').text().trim() ||
                  html.match(/Low[:\s]*₹?\s*([\d,]+\.?\d*)/i)?.[1];
  if (lowText) {
    data.low = parseFloat(lowText.replace(/[₹,\s]/g, ''));
  }
  
  // Open
  const openText = $('td:contains("Open")').next().text().trim() ||
                   $('[data-name="open"]').text().trim() ||
                   html.match(/Open[:\s]*₹?\s*([\d,]+\.?\d*)/i)?.[1];
  if (openText) {
    data.open = parseFloat(openText.replace(/[₹,\s]/g, ''));
  }
  
  // Previous Close
  const prevCloseText = $('td:contains("Previous Close")').next().text().trim() ||
                        $('td:contains("Prev Close")').next().text().trim() ||
                        $('[data-name="prevclose"]').text().trim() ||
                        html.match(/Previous Close[:\s]*₹?\s*([\d,]+\.?\d*)/i)?.[1];
  if (prevCloseText) {
    data.previousClose = parseFloat(prevCloseText.replace(/[₹,\s]/g, ''));
  }
  
  // 52-week High
  const high52Text = $('td:contains("52W High")').next().text().trim() ||
                      $('td:contains("52 Week High")').next().text().trim() ||
                      html.match(/52[Ww]eek?[:\s]*High[:\s]*₹?\s*([\d,]+\.?\d*)/i)?.[1];
  if (high52Text) {
    data.high52Week = parseFloat(high52Text.replace(/[₹,\s]/g, ''));
  }
  
  // 52-week Low
  const low52Text = $('td:contains("52W Low")').next().text().trim() ||
                     $('td:contains("52 Week Low")').next().text().trim() ||
                     html.match(/52[Ww]eek?[:\s]*Low[:\s]*₹?\s*([\d,]+\.?\d*)/i)?.[1];
  if (low52Text) {
    data.low52Week = parseFloat(low52Text.replace(/[₹,\s]/g, ''));
  }
}

/**
 * Extract fundamental ratios (P/E, P/B, Dividend Yield, Market Cap, etc.)
 */
function extractFundamentalRatios($: any, html: string, data: any): void {
  // Market Cap - extract from tables with better matching
  $('table tr, table tbody tr').each((_: any, row: any) => {
    const $row = $(row);
    const cells = $row.find('td, th');
    const rowText = $row.text();
    
    // Look for "Market Cap" in any cell
    cells.each((i: any, cell: any) => {
      const cellText = $(cell).text().trim();
      if (cellText.includes('Market Cap') || cellText.includes('Mkt Cap')) {
        // Get the value from next cell or last cell
        const valueCell = cells.eq(i + 1).length > 0 ? cells.eq(i + 1) : cells.last();
        const valueText = valueCell.text().trim();
        
        // Extract number and unit
        const match = valueText.match(/([\d,]+\.?\d*)\s*(Cr|Crore|Lakh|Thousand)/i);
        if (match && !data.marketCap) {
          const value = parseFloat(match[1].replace(/,/g, ''));
          const unit = match[2];
          data.marketCap = unit?.toLowerCase().includes('lakh') ? value / 100 : 
                          unit?.toLowerCase().includes('thousand') ? value / 10000 : value;
        }
      }
    });
  });
  
  // Fallback: direct selector
  if (!data.marketCap) {
    const marketCapCell = $('td:contains("Market Cap"), td:contains("Mkt Cap")').not('script');
    if (marketCapCell.length > 0) {
      const valueCell = marketCapCell.next().not('script');
      const valueText = valueCell.text().trim();
      const match = valueText.match(/([\d,]+\.?\d*)\s*(Cr|Crore|Lakh)/i);
      if (match) {
        const value = parseFloat(match[1].replace(/,/g, ''));
        const unit = match[2];
        data.marketCap = unit?.toLowerCase().includes('lakh') ? value / 100 : value;
      }
    }
  }
  
  // Fallback: regex from HTML
  if (!data.marketCap) {
    const regex = /Market Cap[:\s]*₹?\s*([\d,]+\.?\d*)\s*(Cr|Lakh|Crore)/i;
    const match = html.match(regex);
    if (match) {
      const value = parseFloat(match[1].replace(/,/g, ''));
      const unit = match[2];
      data.marketCap = unit?.toLowerCase().includes('lakh') ? value / 100 : value;
    }
  }
  
  // P/E Ratio
  const peText = $('td:contains("P/E")').next().text().trim() ||
                 $('td:contains("P/E Ratio")').next().text().trim() ||
                 $('[data-name="pe"]').text().trim() ||
                 html.match(/P\/E[:\s]*([\d,]+\.?\d*)/i)?.[1];
  if (peText) {
    data.peRatio = parseFloat(peText.replace(/[,\s]/g, ''));
  }
  
  // P/B Ratio
  const pbText = $('td:contains("P/B")').next().text().trim() ||
                 $('td:contains("P/B Ratio")').next().text().trim() ||
                 $('[data-name="pb"]').text().trim() ||
                 html.match(/P\/B[:\s]*([\d,]+\.?\d*)/i)?.[1];
  if (pbText) {
    data.pbRatio = parseFloat(pbText.replace(/[,\s]/g, ''));
  }
  
  // Dividend Yield
  const divYieldText = $('td:contains("Dividend Yield")').next().text().trim() ||
                       $('[data-name="dividend"]').text().trim() ||
                       html.match(/Dividend Yield[:\s]*([\d,]+\.?\d*)%/i)?.[1];
  if (divYieldText) {
    data.dividendYield = parseFloat(divYieldText.replace(/[%,\s]/g, ''));
  }
  
  // Book Value
  const bookValueText = $('td:contains("Book Value")').next().text().trim() ||
                        html.match(/Book Value[:\s]*₹?\s*([\d,]+\.?\d*)/i)?.[1];
  if (bookValueText) {
    data.bookValue = parseFloat(bookValueText.replace(/[₹,\s]/g, ''));
  }
  
  // Face Value
  const faceValueText = $('td:contains("Face Value")').next().text().trim() ||
                         html.match(/Face Value[:\s]*₹?\s*([\d,]+\.?\d*)/i)?.[1];
  if (faceValueText) {
    data.faceValue = parseFloat(faceValueText.replace(/[₹,\s]/g, ''));
  }
  
  // EPS
  const epsText = $('td:contains("EPS")').next().text().trim() ||
                  $('td:contains("Earnings Per Share")').next().text().trim() ||
                  html.match(/EPS[:\s]*₹?\s*([\d,]+\.?\d*)/i)?.[1];
  if (epsText) {
    data.eps = parseFloat(epsText.replace(/[₹,\s]/g, ''));
  }
  
  // PEG Ratio
  const pegText = $('td:contains("PEG")').next().text().trim() ||
                  html.match(/PEG[:\s]*([\d,]+\.?\d*)/i)?.[1];
  if (pegText) {
    data.pegRatio = parseFloat(pegText.replace(/[,\s]/g, ''));
  }
  
  // Price to Sales
  const priceToSalesText = $('td:contains("Price to Sales")').next().text().trim() ||
                           html.match(/Price to Sales[:\s]*([\d,]+\.?\d*)/i)?.[1];
  if (priceToSalesText) {
    data.priceToSales = parseFloat(priceToSalesText.replace(/[,\s]/g, ''));
  }
  
  // EV/EBITDA
  const evEbitdaText = $('td:contains("EV/EBITDA")').next().text().trim() ||
                       html.match(/EV\/EBITDA[:\s]*([\d,]+\.?\d*)/i)?.[1];
  if (evEbitdaText) {
    data.evEbitda = parseFloat(evEbitdaText.replace(/[,\s]/g, ''));
  }
}

/**
 * Extract financial ratios (ROE, ROCE, Debt-to-Equity, Current Ratio, etc.)
 */
function extractFinancialRatios($: any, html: string, data: any): void {
  // ROE
  const roeText = $('td:contains("ROE")').next().text().trim() ||
                  $('td:contains("Return on Equity")').next().text().trim() ||
                  html.match(/ROE[:\s]*([\d,]+\.?\d*)%/i)?.[1];
  if (roeText) {
    data.roe = parseFloat(roeText.replace(/[%,\s]/g, ''));
  }
  
  // ROCE
  const roceText = $('td:contains("ROCE")').next().text().trim() ||
                   $('td:contains("Return on Capital Employed")').next().text().trim() ||
                   html.match(/ROCE[:\s]*([\d,]+\.?\d*)%/i)?.[1];
  if (roceText) {
    data.roce = parseFloat(roceText.replace(/[%,\s]/g, ''));
  }
  
  // Debt-to-Equity
  const debtEquityText = $('td:contains("Debt to Equity")').next().text().trim() ||
                         $('td:contains("Debt/Equity")').next().text().trim() ||
                         html.match(/Debt[-\s]?to[-\s]?Equity[:\s]*([\d,]+\.?\d*)/i)?.[1];
  if (debtEquityText) {
    data.debtToEquity = parseFloat(debtEquityText.replace(/[,\s]/g, ''));
  }
  
  // Current Ratio
  const currentRatioText = $('td:contains("Current Ratio")').next().text().trim() ||
                           html.match(/Current Ratio[:\s]*([\d,]+\.?\d*)/i)?.[1];
  if (currentRatioText) {
    data.currentRatio = parseFloat(currentRatioText.replace(/[,\s]/g, ''));
  }
  
  // Quick Ratio
  const quickRatioText = $('td:contains("Quick Ratio")').next().text().trim() ||
                          html.match(/Quick Ratio[:\s]*([\d,]+\.?\d*)/i)?.[1];
  if (quickRatioText) {
    data.quickRatio = parseFloat(quickRatioText.replace(/[,\s]/g, ''));
  }
  
  // Interest Coverage Ratio
  const interestCoverageText = $('td:contains("Interest Coverage")').next().text().trim() ||
                                html.match(/Interest Coverage[:\s]*([\d,]+\.?\d*)/i)?.[1];
  if (interestCoverageText) {
    data.interestCoverage = parseFloat(interestCoverageText.replace(/[,\s]/g, ''));
  }
  
  // Operating Margin
  const opMarginText = $('td:contains("Operating Margin")').next().text().trim() ||
                        html.match(/Operating Margin[:\s]*([\d,]+\.?\d*)%/i)?.[1];
  if (opMarginText) {
    data.operatingMargin = parseFloat(opMarginText.replace(/[%,\s]/g, ''));
  }
  
  // Net Margin
  const netMarginText = $('td:contains("Net Margin")').next().text().trim() ||
                         html.match(/Net Margin[:\s]*([\d,]+\.?\d*)%/i)?.[1];
  if (netMarginText) {
    data.netMargin = parseFloat(netMarginText.replace(/[%,\s]/g, ''));
  }
  
  // Asset Turnover
  const assetTurnoverText = $('td:contains("Asset Turnover")').next().text().trim() ||
                             html.match(/Asset Turnover[:\s]*([\d,]+\.?\d*)/i)?.[1];
  if (assetTurnoverText) {
    data.assetTurnover = parseFloat(assetTurnoverText.replace(/[,\s]/g, ''));
  }
}

/**
 * Extract ownership data (Promoter, FII, DII, Public holdings)
 */
function extractOwnership($: any, html: string, data: any): void {
  // Promoter Holding
  const promoterText = $('td:contains("Promoter")').next().text().trim() ||
                       html.match(/Promoter[:\s]*([\d,]+\.?\d*)%/i)?.[1];
  if (promoterText) {
    data.promoterHolding = parseFloat(promoterText.replace(/[%,\s]/g, ''));
  }
  
  // FII Holding
  const fiiText = $('td:contains("FII")').next().text().trim() ||
                  html.match(/FII[:\s]*([\d,]+\.?\d*)%/i)?.[1];
  if (fiiText) {
    data.fiiHolding = parseFloat(fiiText.replace(/[%,\s]/g, ''));
  }
  
  // DII Holding
  const diiText = $('td:contains("DII")').next().text().trim() ||
                  html.match(/DII[:\s]*([\d,]+\.?\d*)%/i)?.[1];
  if (diiText) {
    data.diiHolding = parseFloat(diiText.replace(/[%,\s]/g, ''));
  }
  
  // Public Holding
  const publicText = $('td:contains("Public")').next().text().trim() ||
                     html.match(/Public[:\s]*([\d,]+\.?\d*)%/i)?.[1];
  if (publicText) {
    data.publicHolding = parseFloat(publicText.replace(/[%,\s]/g, ''));
  }
}

/**
 * Extract company information
 */
function extractCompanyInfo($: any, html: string, data: any): void {
  // Company description
  const descText = $('.company-description, [class*="description"]').not('script').first().text().trim();
  if (descText && !descText.includes('=')) {
    data.description = descText;
  }
  
  // Extract from tables (more reliable) - iterate through all tables
  $('table tr, table tbody tr').each((_: any, row: any) => {
    const $row = $(row);
    const cells = $row.find('td, th');
    const rowText = $row.text();
    
    // Listing Date
    if (rowText.includes('Listing Date') && !data.listingDate && cells.length >= 2) {
      const dateCell = cells.last().text().trim();
      const dateMatch = dateCell.match(/(\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4})/);
      if (dateMatch) {
        data.listingDate = dateMatch[1];
      }
    }
    
    // ISIN
    if (rowText.includes('ISIN') && !data.isin && cells.length >= 2) {
      const isinCell = cells.last().text().trim();
      const isinMatch = isinCell.match(/([A-Z]{2}[A-Z0-9]{9}\d)/);
      if (isinMatch) {
        data.isin = isinMatch[1];
      }
    }
    
    // BSE Code
    if (rowText.includes('BSE') && !rowText.includes('BSE Code') && !data.bseCode && cells.length >= 2) {
      const bseCell = cells.last().text().trim();
      const bseMatch = bseCell.match(/(\d{5,6})/);
      if (bseMatch) {
        data.bseCode = bseMatch[1];
      }
    }
    
    // NSE Code - extract from table, avoid JavaScript
    if (rowText.includes('NSE') && !rowText.includes('NSE Code') && !data.nseCode && cells.length >= 2) {
      const nseCell = cells.last().text().trim();
      // Validate: should be alphanumeric, 2-10 chars, no special chars
      if (nseCell && /^[A-Z0-9]{2,10}$/.test(nseCell) && 
          !nseCell.includes('=') && !nseCell.includes('value.') && 
          !nseCell.includes('rtBefore') && !nseCell.includes('function') &&
          !nseCell.includes('script')) {
        data.nseCode = nseCell;
      }
    }
    
    // Sector - extract from table
    if (rowText.includes('Sector') && !data.sector && cells.length >= 2) {
      const sectorCell = cells.last().text().trim();
      if (sectorCell && !sectorCell.includes('=') && !sectorCell.includes('value.') && 
          !/^\d+\.?\d*$/.test(sectorCell) && sectorCell.length > 2 &&
          !sectorCell.includes('script')) {
        data.sector = sectorCell;
      }
    }
    
    // Industry - extract from table
    if (rowText.includes('Industry') && !data.industry && cells.length >= 2) {
      const industryCell = cells.last().text().trim();
      if (industryCell && !industryCell.includes('=') && !industryCell.includes('value.') && 
          !industryCell.includes('function') && industryCell.length > 2 &&
          !industryCell.includes('script')) {
        data.industry = industryCell;
      }
    }
  });
  
  // Fallback: regex from HTML (but filter out JavaScript)
  if (!data.nseCode) {
    // Remove script tags from HTML before regex matching
    const htmlWithoutScripts = html.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '');
    const nseMatches = htmlWithoutScripts.matchAll(/NSE[:\s]*([A-Z0-9]{2,10})/gi);
    for (const match of nseMatches) {
      const code = match[1];
      if (!code.includes('=') && !code.includes('value.') && 
          !code.includes('rtBefore') && /^[A-Z0-9]{2,10}$/.test(code)) {
        data.nseCode = code;
        break;
      }
    }
  }
  
  // Fallback for Sector/Industry if not found in tables
  if (!data.sector) {
    const sectorMatch = html.match(/Sector[:\s]*([^<\n]+)/i);
    if (sectorMatch) {
      const sector = sectorMatch[1].trim();
      if (!sector.includes('=') && !sector.includes('value.') && !/^\d+\.?\d*$/.test(sector)) {
        data.sector = sector;
      }
    }
  }
  
  if (!data.industry) {
    const industryMatch = html.match(/Industry[:\s]*([^<\n]+)/i);
    if (industryMatch) {
      const industry = industryMatch[1].trim();
      if (!industry.includes('=') && !industry.includes('value.') && !industry.includes('function')) {
        data.industry = industry;
      }
    }
  }
}

/**
 * Extract financials summary (Revenue, Profit, Growth)
 */
function extractFinancialsSummary($: any, html: string, data: any): void {
  // Revenue (from financials table)
  const revenueText = $('td:contains("Revenue")').next().text().trim() ||
                      html.match(/Revenue[:\s]*₹?\s*([\d,]+\.?\d*)\s*(Cr|Lakh)/i);
  if (revenueText) {
    const match = typeof revenueText === 'string' ? revenueText.match(/([\d,]+\.?\d*)/) : revenueText;
    if (match) {
      const value = parseFloat(match[1].replace(/,/g, ''));
      const unit = (typeof revenueText === 'string' ? revenueText : '').match(/(Cr|Crore|Lakh)/i)?.[1];
      data.revenue = unit?.toLowerCase().includes('lakh') ? value / 100 : value;
    }
  }
  
  // Profit
  const profitText = $('td:contains("Profit")').next().text().trim() ||
                     html.match(/Profit[:\s]*₹?\s*([\d,]+\.?\d*)\s*(Cr|Lakh)/i);
  if (profitText) {
    const match = typeof profitText === 'string' ? profitText.match(/([\d,]+\.?\d*)/) : profitText;
    if (match) {
      const value = parseFloat(match[1].replace(/,/g, ''));
      const unit = (typeof profitText === 'string' ? profitText : '').match(/(Cr|Crore|Lakh)/i)?.[1];
      data.profit = unit?.toLowerCase().includes('lakh') ? value / 100 : value;
    }
  }
}

/**
 * Extract data from JSON embedded in page
 */
function extractFromJSON($: any, html: string, data: any): void {
  try {
    // Look for JSON data in script tags
    const scriptTags = $('script').toArray();
    for (const script of scriptTags) {
      const scriptContent = $(script).html() || '';
      
      // Try to find stock data JSON
      const jsonMatch = scriptContent.match(/window\.__INITIAL_STATE__\s*=\s*({.+?});/);
      if (jsonMatch) {
        try {
          const jsonData = JSON.parse(jsonMatch[1]);
          if (jsonData.stockData || jsonData.quote) {
            Object.assign(data, jsonData.stockData || jsonData.quote);
          }
        } catch {
          // Ignore JSON parsing errors
        }
      }
      
      // Try other JSON patterns
      const otherJsonMatch = scriptContent.match(/var\s+stockData\s*=\s*({.+?});/);
      if (otherJsonMatch) {
        try {
          const jsonData = JSON.parse(otherJsonMatch[1]);
          Object.assign(data, jsonData);
        } catch {
          // Ignore
        }
      }
    }
  } catch (error) {
    logger.debug('Failed to extract JSON data', error as Error);
  }
}

