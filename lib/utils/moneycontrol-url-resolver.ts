// Moneycontrol URL resolver - finds correct URL for scheme codes

import { fetchWithRetry } from './retry';
import { logger } from './logger';

// Import logger if not available
if (typeof logger === 'undefined') {
  const { logger: log } = require('./logger');
}

/**
 * Known fund name mappings for common scheme codes
 * This helps us construct correct Moneycontrol URLs
 * Format: fund-name-slug
 */
const FUND_NAME_MAPPINGS: Record<string, string> = {
  '120503': 'icici-prudential-large-cap-fund-direct-plan-growth',
  '120504': 'nippon-india-large-cap-fund-direct-plan-growth',
  '120505': 'dsp-large-cap-fund-direct-plan-growth',
  '120506': 'axis-bluechip-fund-direct-plan-growth',
  '120507': 'kotak-bluechip-fund-direct-plan-growth',
  '120508': 'franklin-india-bluechip-fund-direct-plan-growth',
  '120509': 'dsp-top-100-equity-fund-direct-plan-growth',
  '120510': 'invesco-india-growth-opportunities-fund-direct-plan-growth',
  '120511': 'mirae-asset-large-cap-fund-direct-plan-growth',
  '120512': 'canara-robeco-bluechip-equity-fund-direct-plan-growth',
  'MIB092': 'idbi-india-top-100-equity-fund-direct-plan-growth', // IDBI India Top 100 Equity Fund
};

/**
 * Convert fund name to URL slug
 */
export function fundNameToSlug(fundName: string): string {
  let slug = fundName
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  
  // Remove common suffixes that might not be in URL
  // Moneycontrol URLs often don't include "growth", "dividend", "option" etc.
  slug = slug
    .replace(/-growth-option?$/i, '')
    .replace(/-growth$/i, '')
    .replace(/-dividend-option?$/i, '')
    .replace(/-dividend$/i, '')
    .replace(/-idcw$/i, '')
    .replace(/-option$/i, '')
    .replace(/-direct-plan$/i, '-direct-plan') // Keep this
    .replace(/-regular-plan$/i, '-regular-plan'); // Keep this
  
  return slug;
}

/**
 * Get fund name from MFAPI.in and convert to slug
 */
export async function getFundSlugFromName(schemeCode: string): Promise<string | null> {
  try {
    const response = await fetch(`https://api.mfapi.in/mf/${schemeCode}`, {
      signal: AbortSignal.timeout(10000),
    });
    
    if (response.ok) {
      const data = await response.json();
      const fundName = data.meta?.scheme_name;
      if (fundName) {
        // Remove common suffixes that might not be in URL
        let cleanName = fundName
          .replace(/\s*-\s*Direct Plan\s*-\s*Growth Option?/gi, '')
          .replace(/\s*-\s*Direct\s*-\s*Growth/gi, '')
          .replace(/\s*Direct Plan\s*/gi, '')
          .trim();
        
        return fundNameToSlug(cleanName);
      }
    }
  } catch (error) {
    // Silently fail
  }
  
  return null;
}

/**
 * Scheme code to Moneycontrol scheme code mapping
 * Some funds have different codes on Moneycontrol
 */
const SCHEME_CODE_MAPPINGS: Record<string, string> = {
  '120503': 'ICILC', // ICICI Prudential Large Cap
  '120504': 'NILC',  // Nippon India Large Cap
  '120505': 'DSPLC', // DSP Large Cap
};

/**
 * Get Moneycontrol URL for a scheme code
 * Tries multiple URL patterns, including performance tracker mapping
 */
export async function getMoneycontrolURLs(schemeCode: string, fundName?: string): Promise<string[]> {
  const urls: string[] = [];
  
  // Strategy 1: Try to get URL from file mapping (FASTEST - synchronous, no async needed)
  try {
    // Import synchronously if possible, or use dynamic import
    const buildMapping = await import('./build-fund-mapping');
    const fundMap = buildMapping.loadFundMappingFromFile();
    
    if (fundMap && fundMap.size > 0) {
      logger.info(`📋 Fund mapping loaded: ${fundMap.size} funds available`);
      const fundLink = fundMap.get(schemeCode);
      
      if (fundLink && fundLink.url) {
        // Add mapping URL as FIRST priority (this is the PRIMARY method)
        urls.unshift(fundLink.url);
        logger.info(`✅ PRIORITY: Found URL from fund mapping: ${fundLink.url}`);
        
        // Also add URL variations
        const urlWithoutCode = fundLink.url.replace(`/${schemeCode}`, '').replace(`/${schemeCode}/`, '/');
        if (urlWithoutCode !== fundLink.url && !urls.includes(urlWithoutCode)) {
          urls.push(urlWithoutCode);
        }
        
        // Add URL with trailing slash
        const urlWithSlash = fundLink.url.endsWith('/') ? fundLink.url : `${fundLink.url}/`;
        if (!urls.includes(urlWithSlash)) {
          urls.push(urlWithSlash);
        }
      } else {
        logger.debug(`Scheme code ${schemeCode} not found in fund mapping (${fundMap.size} funds available)`);
      }
    } else {
      logger.debug(`Fund mapping is empty or null`);
    }
  } catch (error) {
    logger.debug(`Fund mapping not available:`, error as Error);
  }
  
  // Also try getFundMapping as fallback
  try {
    const { getFundMapping } = await import('./moneycontrol-performance-tracker-scraper');
    const fundMap = await getFundMapping();
    const fundLink = fundMap.get(schemeCode);
    if (fundLink && fundLink.url && !urls.includes(fundLink.url)) {
      urls.unshift(fundLink.url); // Add to front for priority
      logger.info(`✅ Found URL from performance tracker: ${fundLink.url}`);
    }
  } catch (error) {
    logger.debug(`Performance tracker mapping not available`, error as Error);
  }
  
  // Strategy 2: Try to get fund slug from mappings
  let fundSlug = FUND_NAME_MAPPINGS[schemeCode];
  
  // If not in mapping, try to get from fund name or API
  if (!fundSlug) {
    if (fundName) {
      fundSlug = fundNameToSlug(fundName);
    } else {
      // Try to fetch from MFAPI.in
      fundSlug = await getFundSlugFromName(schemeCode) || null;
    }
  }
  
  const mcSchemeCode = SCHEME_CODE_MAPPINGS[schemeCode] || schemeCode;
  
  // Pattern 1: With fund slug + scheme code (MOST RELIABLE - confirmed working pattern)
  // Format: /mutual-funds/nav/{fund-slug}/{scheme-code}
  if (fundSlug) {
    urls.push(`https://www.moneycontrol.com/mutual-funds/nav/${fundSlug}/${mcSchemeCode}`);
    urls.push(`https://www.moneycontrol.com/mutual-funds/nav/${fundSlug}/${schemeCode}`);
  }
  
  // Pattern 2: Direct with scheme code (fallback)
  urls.push(`https://www.moneycontrol.com/mutual-funds/nav/${schemeCode}`);
  urls.push(`https://www.moneycontrol.com/mutual-funds/nav/${schemeCode}/`);
  
  // Pattern 3: Alternative patterns
  urls.push(`https://www.moneycontrol.com/mf/${schemeCode}`);
  urls.push(`https://www.moneycontrol.com/mutual-funds/${schemeCode}`);
  
  // Pattern 4: With fund slug only (less reliable)
  if (fundSlug) {
    urls.push(`https://www.moneycontrol.com/mutual-funds/nav/${fundSlug}`);
    urls.push(`https://www.moneycontrol.com/mutual-funds/${fundSlug}`);
  }
  
  // Pattern 5: Try with different scheme code formats
  if (mcSchemeCode !== schemeCode) {
    urls.push(`https://www.moneycontrol.com/mutual-funds/nav/${mcSchemeCode}`);
  }
  
  // Pattern 5: Try with different scheme code formats
  if (mcSchemeCode !== schemeCode) {
    urls.push(`https://www.moneycontrol.com/mutual-funds/nav/${mcSchemeCode}`);
  }

  // Remove duplicates and return
  return [...new Set(urls)];
  
  return urls;
}

/**
 * Search for fund on Moneycontrol to get correct URL
 */
export async function searchMoneycontrolFund(schemeCode: string, fundName?: string): Promise<string | null> {
  try {
    // Try searching Moneycontrol
    const searchQuery = fundName || schemeCode;
    const searchUrl = `https://www.moneycontrol.com/mutual-funds/search?q=${encodeURIComponent(searchQuery)}`;
    
    const response = await fetchWithRetry(searchUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'text/html',
      },
      signal: AbortSignal.timeout(10000),
      retry: { maxRetries: 1, initialDelay: 500 },
    });
    
    if (response.ok) {
      const html = await response.text();
      // Extract fund URL from search results
      const urlMatch = html.match(/href="(\/mutual-funds\/nav\/[^"]+)"/i);
      if (urlMatch) {
        return `https://www.moneycontrol.com${urlMatch[1]}`;
      }
    }
  } catch (error) {
    // Silently fail - this is just a helper
  }
  
  return null;
}

/**
 * Get best URL for a scheme code, trying multiple strategies
 */
export async function resolveMoneycontrolURL(schemeCode: string, fundName?: string): Promise<string | null> {
  // First, try known mappings
  const urls = await getMoneycontrolURLs(schemeCode, fundName);
  
  // Test each URL to see which one works
  for (const url of urls) {
    try {
      const response = await fetch(url, {
        method: 'HEAD',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        },
        signal: AbortSignal.timeout(5000),
      });
      
      if (response.ok || response.status === 200) {
        return url;
      }
    } catch (error) {
      continue;
    }
  }
  
  // If direct URLs don't work, try search
  const searchUrl = await searchMoneycontrolFund(schemeCode, fundName);
  if (searchUrl) {
    return searchUrl;
  }
  
  // Return first URL as fallback (will be tried in scraper)
  return urls[0];
}

