// Alternative Moneycontrol scraper using proxy services to bypass restrictions

import { fetchWithRetry } from './retry';
import { logger } from './logger';

/**
 * Scrape using proxy service (allorigins, corsproxy, etc.)
 */
export async function scrapeMoneycontrolViaProxy(
  schemeCode: string,
  fundName?: string
): Promise<string | null> {
  const { getMoneycontrolURLs } = await import('./moneycontrol-url-resolver');
  const urlPatterns = await getMoneycontrolURLs(schemeCode, fundName);
  
  const proxyServices = [
    'https://api.allorigins.win/raw?url=',
    'https://corsproxy.io/?',
    'https://api.codetabs.com/v1/proxy?quest=',
  ];
  
  for (const url of urlPatterns.slice(0, 3)) { // Try first 3 URLs
    for (const proxy of proxyServices) {
      try {
        const proxyUrl = `${proxy}${encodeURIComponent(url)}`;
        
        const response = await fetchWithRetry(proxyUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            'Accept': 'text/html',
          },
          signal: AbortSignal.timeout(15000),
          retry: { maxRetries: 1, initialDelay: 500 },
        });
        
        if (response.ok) {
          const html = await response.text();
          
          if (html.length > 5000 && 
              !html.includes('404') && 
              (html.includes('NAV') || html.includes('mutual fund'))) {
            logger.info(`Successfully fetched via proxy: ${proxy}`);
            return html;
          }
        }
      } catch (error) {
        continue;
      }
    }
  }
  
  return null;
}

/**
 * Try scraping with different user agents and headers
 */
export async function scrapeMoneycontrolWithRotatingHeaders(
  schemeCode: string,
  fundName?: string
): Promise<string | null> {
  const { getMoneycontrolURLs } = await import('./moneycontrol-url-resolver');
  const urlPatterns = await getMoneycontrolURLs(schemeCode, fundName);
  
  const userAgents = [
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0',
  ];
  
  for (const url of urlPatterns) {
    for (const ua of userAgents) {
      try {
        const response = await fetchWithRetry(url, {
          headers: {
            'User-Agent': ua,
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.9',
            'Accept-Encoding': 'gzip, deflate, br',
            'Referer': 'https://www.moneycontrol.com/',
            'Connection': 'keep-alive',
            'Upgrade-Insecure-Requests': '1',
            'Cache-Control': 'max-age=0',
            'Sec-Fetch-Dest': 'document',
            'Sec-Fetch-Mode': 'navigate',
            'Sec-Fetch-Site': 'same-origin',
            'Sec-Fetch-User': '?1',
          },
          signal: AbortSignal.timeout(20000),
          retry: { maxRetries: 1, initialDelay: 1000 },
        });
        
        if (response.ok) {
          const html = await response.text();
          
          if (html.length > 5000 && 
              !html.includes('404') && 
              !html.includes('Not Found') &&
              (html.includes('NAV') || html.includes('mutual fund') || html.includes('scheme'))) {
            logger.info(`Successfully fetched with rotating headers: ${url}`);
            return html;
          }
        }
      } catch (error) {
        continue;
      }
    }
  }
  
  return null;
}



import { fetchWithRetry } from './retry';
import { logger } from './logger';

/**
 * Scrape using proxy service (allorigins, corsproxy, etc.)
 */
export async function scrapeMoneycontrolViaProxy(
  schemeCode: string,
  fundName?: string
): Promise<string | null> {
  const { getMoneycontrolURLs } = await import('./moneycontrol-url-resolver');
  const urlPatterns = await getMoneycontrolURLs(schemeCode, fundName);
  
  const proxyServices = [
    'https://api.allorigins.win/raw?url=',
    'https://corsproxy.io/?',
    'https://api.codetabs.com/v1/proxy?quest=',
  ];
  
  for (const url of urlPatterns.slice(0, 3)) { // Try first 3 URLs
    for (const proxy of proxyServices) {
      try {
        const proxyUrl = `${proxy}${encodeURIComponent(url)}`;
        
        const response = await fetchWithRetry(proxyUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            'Accept': 'text/html',
          },
          signal: AbortSignal.timeout(15000),
          retry: { maxRetries: 1, initialDelay: 500 },
        });
        
        if (response.ok) {
          const html = await response.text();
          
          if (html.length > 5000 && 
              !html.includes('404') && 
              (html.includes('NAV') || html.includes('mutual fund'))) {
            logger.info(`Successfully fetched via proxy: ${proxy}`);
            return html;
          }
        }
      } catch (error) {
        continue;
      }
    }
  }
  
  return null;
}

/**
 * Try scraping with different user agents and headers
 */
export async function scrapeMoneycontrolWithRotatingHeaders(
  schemeCode: string,
  fundName?: string
): Promise<string | null> {
  const { getMoneycontrolURLs } = await import('./moneycontrol-url-resolver');
  const urlPatterns = await getMoneycontrolURLs(schemeCode, fundName);
  
  const userAgents = [
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0',
  ];
  
  for (const url of urlPatterns) {
    for (const ua of userAgents) {
      try {
        const response = await fetchWithRetry(url, {
          headers: {
            'User-Agent': ua,
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.9',
            'Accept-Encoding': 'gzip, deflate, br',
            'Referer': 'https://www.moneycontrol.com/',
            'Connection': 'keep-alive',
            'Upgrade-Insecure-Requests': '1',
            'Cache-Control': 'max-age=0',
            'Sec-Fetch-Dest': 'document',
            'Sec-Fetch-Mode': 'navigate',
            'Sec-Fetch-Site': 'same-origin',
            'Sec-Fetch-User': '?1',
          },
          signal: AbortSignal.timeout(20000),
          retry: { maxRetries: 1, initialDelay: 1000 },
        });
        
        if (response.ok) {
          const html = await response.text();
          
          if (html.length > 5000 && 
              !html.includes('404') && 
              !html.includes('Not Found') &&
              (html.includes('NAV') || html.includes('mutual fund') || html.includes('scheme'))) {
            logger.info(`Successfully fetched with rotating headers: ${url}`);
            return html;
          }
        }
      } catch (error) {
        continue;
      }
    }
  }
  
  return null;
}

