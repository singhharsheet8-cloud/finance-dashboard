// Aggressive Moneycontrol scraper - uses multiple strategies to get data

import { logger } from './logger';
import { fetchWithRetry } from './retry';
import * as cheerio from 'cheerio';

/**
 * Get comprehensive MF data using multiple strategies
 * Priority: 1. Puppeteer (handles JavaScript), 2. Comprehensive scraper, 3. Aggressive HTTP scraping, 4. MFAPI.in fallback
 */
export async function getMFDataAggressive(schemeCode: string, fundName?: string): Promise<any> {
  const data: any = { schemeCode };
  
  // Strategy 1: Try Puppeteer FIRST (handles JavaScript-rendered content, gets ALL metrics)
  // Skip Puppeteer for now - it's timing out. Use HTTP scraping first.
  // TODO: Fix Puppeteer timeouts later
  /*
  try {
    const { scrapeMoneycontrolMFWithPuppeteer } = await import('./moneycontrol-puppeteer-scraper');
    const puppeteerData = await scrapeMoneycontrolMFWithPuppeteer(schemeCode, fundName);
    if (puppeteerData && (puppeteerData.nav || puppeteerData.schemeName)) {
      Object.assign(data, puppeteerData);
      logger.info(`✅ Got comprehensive data from Puppeteer for ${schemeCode} (${Object.keys(puppeteerData).length} metrics)`);
      return data; // Return early if Puppeteer succeeds
    }
  } catch (error) {
    logger.warn(`Puppeteer scraper failed, trying comprehensive scraper`, error as Error);
  }
  */
  
  // Strategy 2: Try comprehensive Moneycontrol scraper (has all detailed metrics)
  try {
    const { scrapeMoneycontrolComprehensive } = await import('./moneycontrol-comprehensive-scraper');
    const moneycontrolData = await scrapeMoneycontrolComprehensive(schemeCode, fundName);
    if (moneycontrolData && (moneycontrolData.nav || moneycontrolData.schemeName)) {
      // Merge Moneycontrol data (it has all detailed metrics)
      Object.assign(data, moneycontrolData);
      logger.info(`Got comprehensive data from Moneycontrol for ${schemeCode} (${Object.keys(moneycontrolData).length} metrics)`);
      // If we got good data, return it
      if (data.nav > 0 || (data.returns3Y !== undefined || data.returns5Y !== undefined)) {
        return data;
      }
    }
  } catch (error) {
    logger.warn(`Comprehensive scraper failed for ${schemeCode}:`, error as Error);
  }
  
  // Strategy 2.5: Try Morningstar (has comprehensive data including all CSV metrics)
  try {
    const { scrapeMorningstarMF } = await import('./morningstar-scraper');
    const morningstarData = await scrapeMorningstarMF(schemeCode, fundName);
    if (morningstarData && Object.keys(morningstarData).length > 1) {
      // Merge Morningstar data (fill in missing metrics)
      for (const [key, value] of Object.entries(morningstarData)) {
        if (value !== undefined && value !== null && !data[key]) {
          data[key] = value;
        }
      }
      logger.info(`Got data from Morningstar for ${schemeCode} (${Object.keys(morningstarData).length} metrics)`);
    }
  } catch (error) {
    logger.debug(`Morningstar scraper failed for ${schemeCode}:`, error as Error);
  }
  
  // Strategy 3: Try aggressive HTTP scraper as fallback
  try {
    const moneycontrolData = await scrapeMoneycontrolAggressive(schemeCode, fundName);
    if (moneycontrolData && (moneycontrolData.nav || moneycontrolData.schemeName)) {
      Object.assign(data, moneycontrolData);
      logger.info(`Got data from aggressive scraper for ${schemeCode} (${Object.keys(moneycontrolData).length} metrics)`);
      // If we got good data, return it
      if (data.nav > 0 || (data.returns3Y !== undefined || data.returns5Y !== undefined)) {
        return data;
      }
    }
  } catch (error) {
    logger.warn(`Aggressive scraper failed for ${schemeCode}:`, error as Error);
  }
  
  // Strategy 2: Try MFAPI.in as fallback (for basic data if Moneycontrol fails)
  if (!data.nav || data.nav === 0) {
    try {
      logger.info(`Fetching basic data from MFAPI.in for ${schemeCode}`);
      const mfapiResponse = await fetch(`https://api.mfapi.in/mf/${schemeCode}`, {
        signal: AbortSignal.timeout(10000),
      });
      
      if (mfapiResponse.ok) {
        const mfapiData = await mfapiResponse.json();
        if (!data.schemeName) data.schemeName = mfapiData.meta?.scheme_name || fundName || `MF ${schemeCode}`;
        if (!data.category) data.category = mfapiData.meta?.scheme_category || 'Unknown';
        if (!data.nav || data.nav === 0) data.nav = mfapiData.data?.[0] ? parseFloat(mfapiData.data[0].nav) : 0;
        if (!data.navDate) data.navDate = mfapiData.data?.[0]?.date || new Date().toISOString().split('T')[0];
      
      // Calculate returns from NAV history
      if (mfapiData.data && mfapiData.data.length > 0) {
        const navs = mfapiData.data.map((d: any) => parseFloat(d.nav)).filter((n: number) => !isNaN(n));
        if (navs.length > 0) {
          const currentNav = navs[0];
          
          // Find NAVs from different periods (approximate trading days)
          const oneMonthAgo = navs[21]; // ~21 trading days
          const threeMonthAgo = navs[63]; // ~63 trading days
          const sixMonthAgo = navs[126]; // ~126 trading days
          const oneYearAgo = navs[252]; // ~252 trading days
          const threeYearAgo = navs[756]; // ~756 trading days
          const fiveYearAgo = navs[1260]; // ~1260 trading days
          const tenYearAgo = navs[2520]; // ~2520 trading days
          
          if (oneMonthAgo) data.returns1M = ((currentNav / oneMonthAgo) - 1) * 100;
          if (threeMonthAgo) data.returns3M = ((currentNav / threeMonthAgo) - 1) * 100;
          if (sixMonthAgo) data.returns6M = ((currentNav / sixMonthAgo) - 1) * 100;
          if (oneYearAgo) data.returns1Y = ((currentNav / oneYearAgo) - 1) * 100;
          if (threeYearAgo) data.returns3Y = ((currentNav / threeYearAgo) - 1) * 100;
          if (fiveYearAgo) data.returns5Y = ((currentNav / fiveYearAgo) - 1) * 100;
          if (tenYearAgo) data.returns10Y = ((currentNav / tenYearAgo) - 1) * 100;
          
          // Calculate volatility (standard deviation of returns)
          if (navs.length > 30) {
            const returns = [];
            for (let i = 0; i < Math.min(252, navs.length - 1); i++) {
              if (navs[i + 1] > 0) {
                returns.push((navs[i] / navs[i + 1] - 1) * 100);
              }
            }
            if (returns.length > 0) {
              const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
              const variance = returns.reduce((sum, r) => sum + Math.pow(r - mean, 2), 0) / returns.length;
              data.volatility = Math.sqrt(variance) * Math.sqrt(252); // Annualized
            }
          }
        }
      }
      
      }
    } catch (error) {
      logger.warn(`MFAPI.in failed for ${schemeCode}`, error as Error);
    }
  }
  
  return data;
}

/**
 * Aggressive Moneycontrol scraper with multiple URL patterns and better headers
 */
async function scrapeMoneycontrolAggressive(schemeCode: string, fundName?: string): Promise<any> {
  // Use URL resolver to get correct URLs
  const { getMoneycontrolURLs } = await import('./moneycontrol-url-resolver');
  let urls: string[] = [];
  
  try {
    urls = await getMoneycontrolURLs(schemeCode, fundName);
  } catch (error) {
    logger.warn('Failed to get URLs from resolver, using defaults', error as Error);
  }
  
  // Fallback URLs if resolver fails
  if (urls.length === 0) {
    urls = [
      `https://www.moneycontrol.com/mutual-funds/nav/${schemeCode}`,
      `https://www.moneycontrol.com/mf/${schemeCode}`,
    ];
    
    // Add fund name based URLs if available
    if (fundName) {
      const slug = fundName.toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');
      urls.unshift(
        `https://www.moneycontrol.com/mutual-funds/nav/${slug}/${schemeCode}`,
        `https://www.moneycontrol.com/mutual-funds/nav/${slug}`
      );
    }
  }
  
  // Try axios first (better error handling)
  let axios: any = null;
  try {
    axios = (await import('axios')).default;
  } catch {
    try {
      axios = require('axios');
    } catch {
      // Fallback to fetch
    }
  }
  
  for (const url of urls) {
    try {
      logger.debug(`Trying Moneycontrol URL: ${url}`);
      
      let response: any;
      let html: string;
      
      if (axios) {
        // Use axios with better configuration
        response = await axios.get(url, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.9',
            'Accept-Encoding': 'gzip, deflate, br',
            'Referer': 'https://www.google.com/',
            'Connection': 'keep-alive',
            'Upgrade-Insecure-Requests': '1',
            'Cache-Control': 'max-age=0',
            'Sec-Fetch-Dest': 'document',
            'Sec-Fetch-Mode': 'navigate',
            'Sec-Fetch-Site': 'cross-site',
            'Sec-Fetch-User': '?1',
          },
          timeout: 15000,
          maxRedirects: 5,
          validateStatus: (status: number) => status < 500, // Don't throw on 4xx
        });
        
        html = response.data;
      } else {
        // Fallback to fetch
        const fetchResponse = await fetch(url, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
            'Referer': 'https://www.google.com/',
          },
          signal: AbortSignal.timeout(15000),
        });
        
        if (!fetchResponse.ok) {
          continue;
        }
        
        html = await fetchResponse.text();
      }
      
      if (!html || html.length < 1000) {
        continue;
      }
      
      // Check if it's an error page
      if (html.includes('404') || html.includes('Not Found') || html.includes('Page Not Found')) {
        continue;
      }
      
      // Parse with Cheerio
      const $ = cheerio.load(html);
      const parsed = parseMoneycontrolHTML($, html, schemeCode);
      
      if (parsed && (parsed.nav || parsed.aum || parsed.schemeName)) {
        logger.info(`Successfully scraped Moneycontrol for ${schemeCode}`);
        return parsed;
      }
    } catch (error) {
      logger.debug(`Failed to scrape ${url}: ${error instanceof Error ? error.message : String(error)}`);
      continue;
    }
  }
  
  return null;
}

/**
 * Parse Moneycontrol HTML comprehensively
 */
function parseMoneycontrolHTML($: any, html: string, schemeCode: string): any {
  const data: any = { schemeCode };
  
  // Extract NAV
  const navText = $('.nav-value, .nav_val, [class*="nav-value"]').first().text() ||
                  $('td:contains("NAV")').next().text() ||
                  html.match(/NAV[:\s]*₹?\s*([\d,]+\.?\d*)/i)?.[1];
  if (navText) {
    data.nav = parseFloat(navText.replace(/[₹,\s]/g, ''));
  }
  
  // Extract scheme name
  data.schemeName = $('h1').first().text().trim() ||
                    $('.fund-name, [class*="fund-name"]').first().text().trim() ||
                    $('title').text().split('|')[0].trim();
  
  // Extract category
  data.category = $('td:contains("Category")').next().text().trim() ||
                  $('[class*="category"]').first().text().trim() ||
                  html.match(/Category[:\s]*([^<\n]+)/i)?.[1]?.trim();
  
  // Extract AUM
  const aumText = $('td:contains("AUM")').next().text() ||
                  $('[class*="aum"]').first().text() ||
                  html.match(/AUM[:\s]*₹?\s*([\d,]+\.?\d*)\s*(Cr|Crore|Lakh)/i);
  if (aumText) {
    const match = typeof aumText === 'string' ? aumText.match(/([\d,]+\.?\d*)/) : aumText;
    if (match) {
      const value = parseFloat(match[1].replace(/,/g, ''));
      const unit = (typeof aumText === 'string' ? aumText : '').match(/(Cr|Crore|Lakh)/i)?.[1];
      data.aum = unit?.toLowerCase().includes('lakh') ? value / 100 : value; // Convert lakh to crore
    }
  }
  
  // Extract expense ratio
  const expenseText = $('td:contains("Expense Ratio")').next().text() ||
                      html.match(/Expense Ratio[:\s]*([\d.]+)%/i)?.[1];
  if (expenseText) {
    data.expenseRatio = parseFloat(expenseText.replace(/[%,\s]/g, ''));
  }
  
  // Extract returns from tables
  $('table tr').each((i: number, row: any) => {
    const $row = $(row);
    const text = $row.text();
    const cells = $row.find('td');
    
    // Extract all return periods
    const periods = ['1M', '3M', '6M', '1Y', '3Y', '5Y', '10Y'];
    periods.forEach(period => {
      if (text.includes(period) || text.includes(`${period} Year`) || text.includes(`${period} Month`)) {
        const returnText = cells.last().text() || cells.eq(1).text();
        const match = returnText.match(/([+-]?[\d,]+\.?\d*)%/);
        if (match) {
          const key = `returns${period}`;
          data[key] = parseFloat(match[1].replace(/[%,\s]/g, ''));
        }
      }
    });
    
    // Extract SIP returns
    if (text.includes('SIP') || text.includes('XIRR')) {
      ['3Y', '5Y', '10Y'].forEach(period => {
        if (text.includes(period)) {
          const returnText = cells.last().text() || cells.eq(1).text();
          const match = returnText.match(/([+-]?[\d,]+\.?\d*)%/);
          if (match) {
            const key = `sipReturns${period}`;
            data[key] = parseFloat(match[1].replace(/[%,\s]/g, ''));
          }
        }
      });
    }
    
    // Extract risk ratios
    const riskRatios = ['Beta', 'Sharpe', 'Sortino', 'Alpha', 'Treynor', 'Information Ratio'];
    riskRatios.forEach(ratio => {
      if (text.includes(ratio)) {
        const ratioText = cells.last().text() || cells.eq(1).text();
        const match = ratioText.match(/([+-]?[\d,]+\.?\d*)/);
        if (match) {
          const key = ratio === 'Sharpe' ? 'sharpeRatio' :
                     ratio === 'Sortino' ? 'sortinoRatio' :
                     ratio === 'Alpha' ? 'jensensAlpha' :
                     ratio === 'Information Ratio' ? 'informationRatio' :
                     ratio === 'Treynor' ? 'treynorRatio' :
                     ratio.toLowerCase();
          data[key] = parseFloat(match[1].replace(/[,\s]/g, ''));
        }
      }
    });
  });
  
  // Extract allocations
  const allocationText = $('td:contains("Large Cap"), td:contains("Mid Cap"), td:contains("Small Cap")').text();
  if (allocationText) {
    const largeCapMatch = html.match(/Large Cap[:\s]*([\d.]+)%/i);
    const midCapMatch = html.match(/Mid Cap[:\s]*([\d.]+)%/i);
    const smallCapMatch = html.match(/Small Cap[:\s]*([\d.]+)%/i);
    if (largeCapMatch) data.largeCapAllocation = parseFloat(largeCapMatch[1]);
    if (midCapMatch) data.midCapAllocation = parseFloat(midCapMatch[1]);
    if (smallCapMatch) data.smallCapAllocation = parseFloat(smallCapMatch[1]);
  }
  
  // Extract from JSON data embedded in page
  try {
    const jsonMatch = html.match(/window\.__INITIAL_STATE__\s*=\s*({.+?});/);
    if (jsonMatch) {
      const jsonData = JSON.parse(jsonMatch[1]);
      // Extract relevant data from JSON
      if (jsonData.fundData) {
        Object.assign(data, jsonData.fundData);
      }
    }
  } catch {
    // Ignore JSON parsing errors
  }
  
  return data;
}

