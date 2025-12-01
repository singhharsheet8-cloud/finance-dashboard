// Scraper for Moneycontrol Performance Tracker pages
// These pages contain links to all funds in each category with their scheme codes

import { logger } from './logger';
import { fetchWithRetry } from './retry';

let cheerio: any;
try {
  cheerio = require('cheerio');
} catch {
  cheerio = null;
}

/**
 * Fund link extracted from performance tracker page
 */
export interface FundLink {
  fundName: string;
  schemeCode: string;
  url: string;
  planType: 'Direct Plan' | 'Regular Plan' | 'Unknown';
  category: string;
  nav?: number;
  returns1M?: number;
  returns3M?: number;
  returns6M?: number;
  returns1Y?: number;
  returns3Y?: number;
  returns5Y?: number;
  returns10Y?: number;
}

/**
 * Performance tracker category URLs
 * Based on the "Historic Returns" PDFs provided
 * These match the actual PDF filenames we found
 */
export const PERFORMANCE_TRACKER_CATEGORIES = [
  'large-cap-fund',
  'mid-cap-fund',
  'small-cap-fund',
  'large-and-mid-cap-fund',
  'multi-cap-fund',
  'flexi-cap-fund',
  'sectoral-thematic',
  'elss',
  'value-fund',
  'dividend-yield-fund',
  'balanced-hybrid',
  'aggressive-hybrid',
  'conservative-hybrid',
  'debt-fund',
  'liquid-fund',
  'ultra-short-duration',
  'short-duration',
  'medium-duration',
  'long-duration',
  'gilt-fund',
  'corporate-bond-fund',
  'credit-risk-fund',
  'dynamic-bond-fund',
  'overnight-fund',
];

/**
 * Scrape a performance tracker page and extract all fund links
 */
export async function scrapePerformanceTrackerPage(
  category: string
): Promise<FundLink[]> {
  const url = `https://www.moneycontrol.com/mutual-funds/performance-tracker/returns/${category}.html`;
  
  logger.info(`Scraping performance tracker: ${url}`);
  
  try {
    const response = await fetchWithRetry(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
        'Referer': 'https://www.moneycontrol.com/',
      },
      signal: AbortSignal.timeout(20000),
      retry: { maxRetries: 3, initialDelay: 1000 },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const html = await response.text();
    
    if (!cheerio) {
      throw new Error('Cheerio not available');
    }

    const $ = cheerio.load(html);
    const funds: FundLink[] = [];

    // Find the table with fund data
    // The table structure: rows with fund links, plan type, category, returns, etc.
    // Try multiple table selectors
    const tableSelectors = [
      'table tbody tr',
      '.table tbody tr',
      '[class*="table"] tbody tr',
      'table tr',
      'tbody tr',
    ];

    let rows: any[] = [];
    for (const selector of tableSelectors) {
      rows = $(selector).toArray();
      if (rows.length > 5) {
        // Found a table with multiple rows
        break;
      }
    }

    rows.forEach((row: any) => {
      try {
        const $row = $(row);
        
        // Skip header rows and empty rows
        if ($row.find('th').length > 0 || $row.text().trim().length < 10) {
          return;
        }

        // Extract fund link (usually in first column or any column with a link)
        const $link = $row.find('a[href*="/mutual-funds/nav/"], a[href*="/mutual-funds/"], a[href*="/mf/"]').first();
        if (!$link.length) {
          return;
        }

        let href = $link.attr('href');
        if (!href) {
          return;
        }

        // Normalize href (remove query params, ensure it's a full path)
        if (href.includes('?')) {
          href = href.split('?')[0];
        }
        if (!href.startsWith('http')) {
          href = href.startsWith('/') ? `https://www.moneycontrol.com${href}` : `https://www.moneycontrol.com/${href}`;
        }

        // Extract scheme code from URL
        // URLs are like: /mutual-funds/nav/fund-name-slug/SCHEMECODE
        // Or: /mutual-funds/nav/fund-name-slug/SCHEMECODE/
        let schemeCode: string | null = null;
        
        // Pattern 1: Scheme code at the end: /nav/.../SCHEMECODE
        const schemeCodeMatch = href.match(/\/([A-Z0-9]{3,10})(?:\/|$)/);
        if (schemeCodeMatch) {
          schemeCode = schemeCodeMatch[1];
        }
        
        // Pattern 2: Try to extract from URL path segments
        if (!schemeCode) {
          const urlParts = href.split('/').filter(Boolean);
          // Look for alphanumeric codes in the URL
          for (const part of urlParts.reverse()) {
            if (/^[A-Z0-9]{3,10}$/i.test(part) && part !== 'nav' && part !== 'mutual-funds') {
              schemeCode = part.toUpperCase();
              break;
            }
          }
        }

        if (!schemeCode) {
          logger.debug(`Could not extract scheme code from URL: ${href}`);
          return;
        }

        // Extract fund name
        let fundName = $link.text().trim() || 
                      $link.find('strong').text().trim() ||
                      $link.attr('title') ||
                      '';
        
        // Clean up fund name
        fundName = fundName.replace(/\s+/g, ' ').trim();
        
        if (!fundName || fundName.length < 5) {
          // Try to get from parent cell
          fundName = $link.closest('td').text().trim() || '';
          fundName = fundName.replace(/\s+/g, ' ').trim();
        }
        
        if (!fundName || fundName.length < 5) {
          return;
        }

        // Extract plan type (Direct Plan / Regular Plan)
        const allText = $row.text();
        let planType: 'Direct Plan' | 'Regular Plan' | 'Unknown' = 'Unknown';
        if (allText.includes('Direct Plan') || allText.includes('Direct')) {
          planType = 'Direct Plan';
        } else if (allText.includes('Regular Plan') || allText.includes('Regular')) {
          planType = 'Regular Plan';
        }

        // Extract category from row or use provided category
        const categoryText = category || 'Unknown';

        // Extract NAV and returns from table cells
        const cells = $row.find('td').toArray();
        let nav: number | undefined;
        const returns: any = {};
        
        // Look for NAV (usually a number without %)
        cells.forEach((cell: any, index: number) => {
          const text = $(cell).text().trim();
          
          // Check for NAV (large number, no %)
          if (!nav && text && !text.includes('%') && !text.includes('-')) {
            const numMatch = text.match(/([\d,]+\.?\d*)/);
            if (numMatch) {
              const num = parseFloat(numMatch[1].replace(/,/g, ''));
              // NAV is typically between 10 and 100000
              if (num >= 10 && num <= 100000) {
                nav = num;
              }
            }
          }
          
          // Check for returns (percentages)
          const percentMatch = text.match(/([+-]?[\d,]+\.?\d*)%/);
          if (percentMatch) {
            const value = parseFloat(percentMatch[1].replace(/,/g, ''));
            
            // Try to infer return period based on column position and context
            // This is approximate - we'll need to verify with actual page structure
            const cellText = text.toLowerCase();
            if (cellText.includes('1m') || index === 4) returns.returns1M = value;
            else if (cellText.includes('3m') || index === 5) returns.returns3M = value;
            else if (cellText.includes('6m') || index === 6) returns.returns6M = value;
            else if (cellText.includes('1y') || cellText.includes('1 year') || index === 7) returns.returns1Y = value;
            else if (cellText.includes('3y') || cellText.includes('3 year') || index === 8) returns.returns3Y = value;
            else if (cellText.includes('5y') || cellText.includes('5 year') || index === 9) returns.returns5Y = value;
            else if (cellText.includes('10y') || cellText.includes('10 year') || index === 10) returns.returns10Y = value;
          }
        });

        const fund: FundLink = {
          fundName,
          schemeCode,
          url: href,
          planType,
          category: categoryText,
          nav,
          ...returns,
        };

        funds.push(fund);
      } catch (error) {
        logger.debug(`Error parsing fund row: ${error instanceof Error ? error.message : String(error)}`);
      }
    });

    // Alternative: Try to find links in a different structure (if table parsing fails)
    if (funds.length === 0) {
      logger.warn(`No funds found in table structure, trying alternative parsing for ${category}`);
      
      // Look for all links to mutual fund pages
      $('a[href*="/mutual-funds/nav/"], a[href*="/mutual-funds/"]').each((_: any, link: any) => {
        try {
          const $link = $(link);
          const href = $link.attr('href');
          if (!href || !href.includes('/nav/')) {
            return;
          }

          const schemeCodeMatch = href.match(/\/([A-Z0-9]{3,10})$/);
          const schemeCode = schemeCodeMatch ? schemeCodeMatch[1] : null;
          
          if (!schemeCode) {
            return;
          }

          const fundName = $link.text().trim();
          if (!fundName || fundName.length < 5) {
            return;
          }

          const fullUrl = href.startsWith('http') ? href : `https://www.moneycontrol.com${href}`;

          funds.push({
            fundName,
            schemeCode,
            url: fullUrl,
            planType: 'Unknown',
            category,
          });
        } catch (error) {
          // Skip this link
        }
      });
    }

    logger.info(`Extracted ${funds.length} funds from ${category} performance tracker`);
    return funds;
  } catch (error) {
    logger.error(`Failed to scrape performance tracker for ${category}`, error as Error);
    return [];
  }
}

/**
 * Scrape all performance tracker pages and build a comprehensive fund mapping
 */
export async function buildFundMapping(): Promise<Map<string, FundLink>> {
  const fundMap = new Map<string, FundLink>();
  
  logger.info('Building comprehensive fund mapping from performance tracker pages...');
  
  for (const category of PERFORMANCE_TRACKER_CATEGORIES) {
    try {
      const funds = await scrapePerformanceTrackerPage(category);
      
      for (const fund of funds) {
        // Use scheme code as key
        if (!fundMap.has(fund.schemeCode) || fund.planType === 'Direct Plan') {
          // Prefer Direct Plan if available
          fundMap.set(fund.schemeCode, fund);
        }
      }
      
      // Add delay between requests to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      logger.warn(`Failed to scrape category ${category}`, error as Error);
    }
  }
  
  logger.info(`Built fund mapping with ${fundMap.size} funds`);
  return fundMap;
}

/**
 * Get fund URL from scheme code using the performance tracker mapping
 */
export async function getFundURLFromMapping(schemeCode: string): Promise<string | null> {
  // This would ideally use a cached mapping
  // For now, we'll try to find it in a specific category
  const categories = ['large-cap-fund', 'mid-cap-fund', 'small-cap-fund', 'multi-cap-fund'];
  
  for (const category of categories) {
    const funds = await scrapePerformanceTrackerPage(category);
    const fund = funds.find(f => f.schemeCode === schemeCode);
    if (fund) {
      return fund.url;
    }
  }
  
  return null;
}

/**
 * Cache for fund mapping (to avoid re-scraping)
 */
let cachedFundMap: Map<string, FundLink> | null = null;
let cacheTimestamp: number = 0;
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

/**
 * Get cached or build new fund mapping
 * Now uses the comprehensive builder with file persistence
 */
export async function getFundMapping(): Promise<Map<string, FundLink>> {
  const now = Date.now();
  
  // Check in-memory cache first
  if (cachedFundMap && (now - cacheTimestamp) < CACHE_DURATION) {
    logger.debug('Using in-memory cached fund mapping');
    return cachedFundMap;
  }
  
  // Try to load from file
  try {
    const { loadFundMappingFromFile } = await import('./build-fund-mapping');
    const fileMap = loadFundMappingFromFile();
    if (fileMap && fileMap.size > 0) {
      cachedFundMap = fileMap;
      cacheTimestamp = now;
      logger.info(`Loaded ${fileMap.size} funds from file cache`);
      return fileMap;
    }
  } catch (error) {
    logger.debug('File cache not available, building new mapping');
  }
  
  // Build new mapping using comprehensive builder
  try {
    const { getOrBuildFundMapping } = await import('./build-fund-mapping');
    cachedFundMap = await getOrBuildFundMapping(false);
    cacheTimestamp = now;
    return cachedFundMap;
  } catch (error) {
    // Fallback to simple builder
    logger.warn('Comprehensive builder failed, using simple builder', error as Error);
    cachedFundMap = await buildFundMapping();
    cacheTimestamp = now;
    return cachedFundMap;
  }
}

