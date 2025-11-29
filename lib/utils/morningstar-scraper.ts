// Morningstar scraper for Indian mutual funds
// Morningstar has comprehensive data including all CSV metrics

import { logger } from './logger';
import * as cheerio from 'cheerio';
import type { MutualFund } from '@/lib/types';

/**
 * Search for fund on Morningstar India
 */
async function searchMorningstarFund(schemeCode: string, fundName?: string): Promise<string | null> {
  try {
    const searchQuery = fundName || schemeCode;
    const searchUrl = `https://www.morningstar.in/mutual-funds/search?q=${encodeURIComponent(searchQuery)}`;
    
    const axios = (await import('axios')).default;
    const response = await axios.get(searchUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
      timeout: 15000,
    });
    
    if (response.status === 200 && response.data) {
      const $ = cheerio.load(response.data);
      
      // Find first result link
      const firstResult = $('a[href*="/mutual-funds/"]').first();
      if (firstResult.length) {
        const href = firstResult.attr('href');
        if (href) {
          // Make absolute URL if needed
          return href.startsWith('http') ? href : `https://www.morningstar.in${href}`;
        }
      }
    }
  } catch (error) {
    logger.debug('Morningstar search failed', error as Error);
  }
  
  return null;
}

/**
 * Scrape comprehensive MF data from Morningstar India
 * Morningstar has excellent coverage of all metrics
 */
export async function scrapeMorningstarMF(
  schemeCode: string,
  fundName?: string
): Promise<Partial<MutualFund>> {
  const data: Partial<MutualFund> = { schemeCode };
  
  try {
    // Step 1: Find fund URL
    const fundUrl = await searchMorningstarFund(schemeCode, fundName);
    
    if (!fundUrl) {
      logger.warn(`Could not find Morningstar URL for ${schemeCode}`);
      return data;
    }
    
    logger.info(`Found Morningstar URL: ${fundUrl}`);
    
    // Step 2: Fetch fund page
    const axios = (await import('axios')).default;
    const response = await axios.get(fundUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      timeout: 20000,
    });
    
    if (response.status !== 200 || !response.data) {
      logger.warn(`Morningstar returned ${response.status} for ${schemeCode}`);
      return data;
    }
    
    const html = response.data;
    const $ = cheerio.load(html);
    
    // Step 3: Extract basic info
    // Fund name
    const name = $('h1, .fund-name, [class*="fund-name"]').first().text().trim();
    if (name) data.schemeName = name;
    
    // Category
    const category = $('[class*="category"], [class*="fund-category"]').first().text().trim();
    if (category) data.category = category;
    
    // NAV
    const navText = $('[class*="nav"], [class*="price"], [data-testid*="nav"]').first().text();
    const navMatch = navText.match(/[\d,]+\.?\d*/);
    if (navMatch) {
      data.nav = parseFloat(navMatch[0].replace(/,/g, ''));
    }
    
    // Step 4: Extract returns from performance table
    // Morningstar typically has a comprehensive performance table
    $('table, [class*="performance"], [class*="returns"]').each((_, table) => {
      const $table = $(table);
      const rows = $table.find('tr');
      
      rows.each((_, row) => {
        const $row = $(row);
        const cells = $row.find('td, th');
        const rowText = $row.text();
        
        // Match period patterns
        const periodMap: { [key: string]: keyof MutualFund } = {
          '1 Month': 'returns1M',
          '1M': 'returns1M',
          '3 Month': 'returns3M',
          '3M': 'returns3M',
          '6 Month': 'returns6M',
          '6M': 'returns6M',
          '1 Year': 'returns1Y',
          '1Y': 'returns1Y',
          '3 Year': 'returns3Y',
          '3Y': 'returns3Y',
          '5 Year': 'returns5Y',
          '5Y': 'returns5Y',
          '10 Year': 'returns10Y',
          '10Y': 'returns10Y',
        };
        
        for (const [period, key] of Object.entries(periodMap)) {
          if (rowText.includes(period)) {
            // Find percentage value in row
            const valueMatch = rowText.match(/([+-]?[\d,]+\.?\d*)%/);
            if (valueMatch && !data[key]) {
              data[key] = parseFloat(valueMatch[1].replace(/,/g, ''));
            }
          }
        }
      });
    });
    
    // Step 5: Extract risk ratios
    // Morningstar has dedicated risk metrics section
    $('[class*="risk"], [class*="ratio"], [data-testid*="risk"]').each((_, section) => {
      const $section = $(section);
      const text = $section.text();
      
      // Beta
      if (text.includes('Beta') && !data.beta) {
        const betaMatch = text.match(/Beta[:\s]*([\d.]+)/i);
        if (betaMatch) data.beta = parseFloat(betaMatch[1]);
      }
      
      // Sharpe Ratio
      if (text.includes('Sharpe') && !data.sharpeRatio) {
        const sharpeMatch = text.match(/Sharpe[:\s]*([\d.]+)/i);
        if (sharpeMatch) data.sharpeRatio = parseFloat(sharpeMatch[1]);
      }
      
      // Sortino Ratio
      if (text.includes('Sortino') && !data.sortinoRatio) {
        const sortinoMatch = text.match(/Sortino[:\s]*([\d.]+)/i);
        if (sortinoMatch) data.sortinoRatio = parseFloat(sortinoMatch[1]);
      }
      
      // Alpha
      if (text.includes('Alpha') && !data.jensensAlpha) {
        const alphaMatch = text.match(/Alpha[:\s]*([+-]?[\d.]+)/i);
        if (alphaMatch) data.jensensAlpha = parseFloat(alphaMatch[1]);
      }
      
      // Volatility
      if (text.includes('Volatility') || text.includes('Std Dev') && !data.volatility) {
        const volMatch = text.match(/(?:Volatility|Std Dev)[:\s]*([\d.]+)%/i);
        if (volMatch) data.volatility = parseFloat(volMatch[1]);
      }
    });
    
    // Step 6: Extract allocations
    // Morningstar has portfolio composition data
    $('[class*="portfolio"], [class*="allocation"], [class*="composition"]').each((_, section) => {
      const $section = $(section);
      const text = $section.text();
      
      // Large/Mid/Small Cap
      const largeCapMatch = text.match(/Large Cap[:\s]*([\d.]+)%/i);
      if (largeCapMatch) data.largeCapAllocation = parseFloat(largeCapMatch[1]);
      
      const midCapMatch = text.match(/Mid Cap[:\s]*([\d.]+)%/i);
      if (midCapMatch) data.midCapAllocation = parseFloat(midCapMatch[1]);
      
      const smallCapMatch = text.match(/Small Cap[:\s]*([\d.]+)%/i);
      if (smallCapMatch) data.smallCapAllocation = parseFloat(smallCapMatch[1]);
    });
    
    // Step 7: Extract AUM and Expense Ratio
    $('[class*="aum"], [class*="assets"], [class*="expense"]').each((_, section) => {
      const $section = $(section);
      const text = $section.text();
      
      // AUM
      if (text.includes('AUM') || text.includes('Assets') && !data.aum) {
        const aumMatch = text.match(/([\d,]+\.?\d*)\s*(?:Cr|Crore|Lakh)/i);
        if (aumMatch) {
          const value = parseFloat(aumMatch[1].replace(/,/g, ''));
          data.aum = text.toLowerCase().includes('lakh') ? value / 100 : value;
        }
      }
      
      // Expense Ratio
      if (text.includes('Expense') && !data.expenseRatio) {
        const expenseMatch = text.match(/Expense[:\s]*([\d.]+)%/i);
        if (expenseMatch) data.expenseRatio = parseFloat(expenseMatch[1]);
      }
    });
    
    logger.info(`Extracted ${Object.keys(data).length} metrics from Morningstar for ${schemeCode}`);
    
  } catch (error) {
    logger.warn(`Morningstar scraping failed for ${schemeCode}:`, error as Error);
  }
  
  return data;
}

/**
 * Alternative: Use Morningstar API if available
 * Note: Morningstar may have API access, but we'll use scraping for now
 */
export async function getMorningstarData(
  schemeCode: string,
  fundName?: string
): Promise<Partial<MutualFund>> {
  return scrapeMorningstarMF(schemeCode, fundName);
}

