// Extract stock URLs from Moneycontrol stock listing HTML

import { logger } from './logger';
import * as cheerio from 'cheerio';
import * as fs from 'fs';
import * as path from 'path';

export interface StockLink {
  symbol: string;
  companyName: string;
  url: string;
  sector?: string;
  exchange?: 'NSE' | 'BSE';
}

/**
 * Extract all stock URLs from the Moneycontrol stock listing HTML
 */
export function extractStockURLsFromHTML(html: string): StockLink[] {
  const stocks: StockLink[] = [];
  const $ = cheerio.load(html);
  
  // Pattern: <a href="https://www.moneycontrol.com/india/stockpricequote/{sector}/{company}/{symbol}" title="Company Name">
  $('a[href*="stockpricequote"]').each((i: any, element: any) => {
    const $link = $(element);
    const href = $link.attr('href');
    const title = $link.attr('title') || $link.text().trim();
    
    if (href && href.includes('/stockpricequote/')) {
      // Parse URL: /india/stockpricequote/{sector}/{company}/{symbol}
      const urlMatch = href.match(/stockpricequote\/([^\/]+)\/([^\/]+)\/([^\/]+)/);
      if (urlMatch) {
        const [, sector, companySlug, symbol] = urlMatch;
        stocks.push({
          symbol: symbol.toUpperCase(),
          companyName: title,
          url: href.startsWith('http') ? href : `https://www.moneycontrol.com${href}`,
          sector: sector.replace(/-/g, ' '),
        });
      }
    }
  });
  
  // Remove duplicates based on symbol
  const uniqueStocks = new Map<string, StockLink>();
  for (const stock of stocks) {
    if (!uniqueStocks.has(stock.symbol) || stock.url.includes('http')) {
      uniqueStocks.set(stock.symbol, stock);
    }
  }
  
  logger.info(`Extracted ${uniqueStocks.size} unique stocks from HTML`);
  return Array.from(uniqueStocks.values());
}

/**
 * Extract stock URLs from HTML file
 */
export async function extractStockURLsFromFile(filePath: string): Promise<StockLink[]> {
  logger.info(`Reading stock listing HTML from: ${filePath}`);
  const html = fs.readFileSync(filePath, 'utf-8');
  return extractStockURLsFromHTML(html);
}

/**
 * Build stock mapping (similar to fund mapping)
 */
export async function buildStockMapping(): Promise<Map<string, StockLink>> {
  const stockMap = new Map<string, StockLink>();
  
  // Find the HTML file
  const htmlFile = path.join(process.cwd(), 'Stock Quotes_Company Stock Price quotes_NSE_ BSE Listed Company Stocks_Indian Stock Market.html');
  
  if (fs.existsSync(htmlFile)) {
    const stocks = await extractStockURLsFromFile(htmlFile);
    for (const stock of stocks) {
      stockMap.set(stock.symbol, stock);
    }
    logger.info(`Built stock mapping with ${stockMap.size} stocks`);
  } else {
    logger.warn(`Stock listing HTML file not found: ${htmlFile}`);
  }
  
  return stockMap;
}

// Cache for stock mapping
let cachedStockMap: Map<string, StockLink> | null = null;
let cacheTimestamp: number = 0;
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

/**
 * Get stock mapping (with caching)
 */
export async function getStockMapping(): Promise<Map<string, StockLink>> {
  const now = Date.now();
  
  // Return cached mapping if still valid
  if (cachedStockMap && (now - cacheTimestamp) < CACHE_DURATION) {
    return cachedStockMap;
  }
  
  // Try to load from file first
  try {
    const fs = await import('fs');
    const path = await import('path');
    const mappingFile = path.join(process.cwd(), 'data', 'stock-mapping.json');
    
    if (fs.existsSync(mappingFile)) {
      const mappingData = JSON.parse(fs.readFileSync(mappingFile, 'utf-8'));
      cachedStockMap = new Map(Object.entries(mappingData));
      cacheTimestamp = now;
      logger.info(`Loaded stock mapping from file (${cachedStockMap.size} stocks)`);
      return cachedStockMap;
    }
  } catch (error) {
    logger.debug('Could not load stock mapping from file, building fresh', error as Error);
  }
  
  // Build fresh mapping
  cachedStockMap = await buildStockMapping();
  cacheTimestamp = now;
  return cachedStockMap;
}

/**
 * Get stock URL from mapping
 */
export async function getStockURLFromMapping(symbol: string): Promise<string | null> {
  const mapping = await getStockMapping();
  const stock = mapping.get(symbol.toUpperCase());
  return stock?.url || null;
}

