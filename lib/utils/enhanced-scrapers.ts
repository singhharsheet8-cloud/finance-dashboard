// Enhanced scrapers for multiple Indian financial websites

import { fetchWithRetry } from './retry';
import { logger } from './logger';

let cheerio: any;
try {
  cheerio = require('cheerio');
} catch {
  cheerio = null;
}

/**
 * Enhanced Moneycontrol MF scraper with comprehensive data extraction
 * Tries multiple URL patterns and extracts ALL available data
 */
export async function scrapeMoneycontrolMFEnhanced(schemeCode: string, fundName?: string): Promise<any> {
  let html = '';
  let workingUrl = '';
  let lastError: Error | null = null;
  
  // First, try to find API endpoint
  try {
    const { findMoneycontrolAPI } = await import('./moneycontrol-browser-scraper');
    const apiData = await findMoneycontrolAPI(schemeCode);
    if (apiData && Object.keys(apiData).length > 0) {
      logger.info(`Found Moneycontrol API data for ${schemeCode}`);
      return mapToCSVStructure(apiData);
    }
  } catch (error) {
    logger.debug(`API endpoint check failed for ${schemeCode}`);
  }
  
  // Try proxy scraping first (fastest)
  try {
    const { scrapeMoneycontrolViaProxy } = await import('./moneycontrol-proxy-scraper');
    const proxyHtml = await scrapeMoneycontrolViaProxy(schemeCode, fundName);
    if (proxyHtml && proxyHtml.length > 5000) {
      html = proxyHtml;
      workingUrl = 'via-proxy';
      logger.info(`Proxy scraping successful for ${schemeCode}`);
    }
  } catch (error) {
    logger.debug(`Proxy scraping failed for ${schemeCode}`);
  }
  
  // Try rotating headers if proxy didn't work
  if (!html) {
    try {
      const { scrapeMoneycontrolWithRotatingHeaders } = await import('./moneycontrol-proxy-scraper');
      const rotatedHtml = await scrapeMoneycontrolWithRotatingHeaders(schemeCode, fundName);
      if (rotatedHtml && rotatedHtml.length > 5000) {
        html = rotatedHtml;
        workingUrl = 'via-rotating-headers';
        logger.info(`Rotating headers successful for ${schemeCode}`);
      }
    } catch (error) {
      logger.debug(`Rotating headers failed for ${schemeCode}`);
    }
  }
  
  // Try browser scraping if Puppeteer is available (slower but most reliable)
  // Skip for now to avoid blocking - can enable if needed
  // if (!html) {
  //   try {
  //     const { scrapeMoneycontrolWithBrowser } = await import('./moneycontrol-browser-scraper');
  //     const browserData = await scrapeMoneycontrolWithBrowser(schemeCode, fundName);
  //     if (browserData && (browserData.nav || browserData.aum || browserData.schemeName)) {
  //       logger.info(`Browser scraping successful for ${schemeCode}`);
  //       return mapToCSVStructure(browserData);
  //     }
  //   } catch (error) {
  //     logger.warn(`Browser scraping failed for ${schemeCode}`, error as Error);
  //   }
  // }
  
  // Fallback to HTTP scraping
  if (!html) {
    const { getMoneycontrolURLs, resolveMoneycontrolURL } = await import('./moneycontrol-url-resolver');
    
    // Get all possible URLs (now async)
    let urlPatterns: string[] = [];
    try {
      urlPatterns = await getMoneycontrolURLs(schemeCode, fundName);
      if (!Array.isArray(urlPatterns)) {
        urlPatterns = [];
      }
    } catch (error) {
      logger.warn(`Failed to get URL patterns for ${schemeCode}`, error as Error);
      urlPatterns = [];
    }
    
    // Fallback URLs if empty
    if (urlPatterns.length === 0) {
      urlPatterns = [
        `https://www.moneycontrol.com/mutual-funds/nav/${schemeCode}`,
        `https://www.moneycontrol.com/mf/${schemeCode}`,
      ];
    }
    
    // Try to resolve best URL first
    try {
      const resolvedUrl = await resolveMoneycontrolURL(schemeCode, fundName);
      if (resolvedUrl && !urlPatterns.includes(resolvedUrl)) {
        urlPatterns.unshift(resolvedUrl); // Add resolved URL first
      }
    } catch (error) {
      // Continue with existing URLs
    }
    
    // Try each URL pattern
    for (const url of urlPatterns) {
      try {
        logger.debug(`Attempting to fetch: ${url}`);
        const response = await fetchWithRetry(url, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.9',
            'Accept-Encoding': 'gzip, deflate, br',
            'Referer': 'https://www.moneycontrol.com/',
            'Connection': 'keep-alive',
            'Upgrade-Insecure-Requests': '1',
            'Sec-Fetch-Dest': 'document',
            'Sec-Fetch-Mode': 'navigate',
            'Sec-Fetch-Site': 'same-origin',
          },
          signal: AbortSignal.timeout(20000), // 20 seconds
          retry: { maxRetries: 1, initialDelay: 1000 },
        });
        
        if (response.ok) {
          html = await response.text();
          logger.debug(`Fetched ${html.length} bytes from ${url}`);
          
          // Verify we got actual content (not error page)
          if (html.length > 5000 && 
              !html.includes('404') && 
              !html.includes('Not Found') &&
              !html.includes('Page Not Found') &&
              !html.includes('/mc/error') &&
              (html.includes('NAV') || html.includes('mutual fund') || html.includes('scheme') || html.includes('fund'))) {
            workingUrl = url;
            logger.info(`Successfully fetched from Moneycontrol: ${url}`);
            break;
          } else {
            logger.debug(`Invalid content from ${url}: length=${html.length}, hasNAV=${html.includes('NAV')}`);
            lastError = new Error('Invalid response or error page');
          }
        } else {
          logger.debug(`HTTP ${response.status} from ${url}`);
          lastError = new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : String(error);
        logger.debug(`Fetch failed for ${url}: ${errorMsg}`);
        lastError = error as Error;
        continue;
      }
    }
  }
  
  if (!html || html.length < 1000) {
    // Last resort: try to get basic data from MFAPI.in and construct what we can
    logger.warn(`All Moneycontrol scraping methods failed for ${schemeCode}, using fallback data`);
    try {
      const mfapiResponse = await fetch(`https://api.mfapi.in/mf/${schemeCode}`, {
        signal: AbortSignal.timeout(10000),
      });
      if (mfapiResponse.ok) {
        const mfapiData = await mfapiResponse.json();
        return mapToCSVStructure({
          schemeCode,
          schemeName: mfapiData.meta?.scheme_name || `MF ${schemeCode}`,
          category: mfapiData.meta?.scheme_category || 'Unknown',
          nav: mfapiData.data?.[0] ? parseFloat(mfapiData.data[0].nav) : 0,
          navDate: mfapiData.data?.[0]?.date || new Date().toISOString().split('T')[0],
        });
      }
    } catch (error) {
      // Final fallback
    }
    
    throw lastError || new Error(`Failed to fetch from all methods for scheme ${schemeCode}`);
  }
  
  try {
    if (!cheerio) {
      return parseMoneycontrolMFRegex(html, schemeCode);
    }
    
    const $ = cheerio.load(html);
    const data: any = { schemeCode };
    
    // First, try to extract from JSON/data attributes
    const { extractAllData } = await import('./moneycontrol-data-extractor');
    const extractedData = extractAllData(html);
    Object.assign(data, extractedData);
    
    // Then, comprehensive extraction using multiple strategies
    
    // 1. NAV and Basic Info
    data.nav = extractNAV($, html);
    data.schemeName = extractFundName($, html);
    data.category = extractCategory($, html);
    data.benchmark = extractBenchmark($, html);
    data.navDate = extractNAVDate($, html);
    
    // 2. Financial Metrics
    data.aum = extractAUM($, html);
    data.shareOfCategoryAUM = extractShareOfCategoryAUM($, html);
    data.expenseRatio = extractExpenseRatio($, html);
    data.exitLoad = extractExitLoad($, html);
    
    // 3. Returns
    data.returns = {
      returns1Y: extractReturn($, html, '1Y'),
      returns3Y: extractReturn($, html, '3Y'),
      returns5Y: extractReturn($, html, '5Y'),
      returns10Y: extractReturn($, html, '10Y'),
    };
    
    // 4. SIP Returns
    data.sipReturns = {
      sipReturns3Y: extractSIPReturn($, html, '3Y'),
      sipReturns5Y: extractSIPReturn($, html, '5Y'),
      sipReturns10Y: extractSIPReturn($, html, '10Y'),
    };
    
    // 5. Risk Ratios (all 3Y)
    data.beta = extractRiskRatio($, html, 'Beta');
    data.sharpeRatio = extractRiskRatio($, html, 'Sharpe');
    data.sortinoRatio = extractRiskRatio($, html, 'Sortino');
    data.jensensAlpha = extractRiskRatio($, html, 'Alpha');
    data.treynorRatio = extractRiskRatio($, html, 'Treynor');
    data.informationRatio = extractInformationRatio($, html);
    data.volatility = extractVolatility($, html);
    data.maximumDrawdown = extractMaximumDrawdown($, html);
    
    // 6. Capture Ratios
    data.upsideCaptureRatio = extractCaptureRatio($, html, 'Upside');
    data.downsideCaptureRatio = extractCaptureRatio($, html, 'Downside');
    
    // 7. Allocations
    data.largeCapAllocation = extractAllocation($, html, 'Large Cap');
    data.midCapAllocation = extractAllocation($, html, 'Mid Cap');
    data.smallCapAllocation = extractAllocation($, html, 'Small Cap');
    data.top10HoldingsConcentration = extractTop10Concentration($, html);
    
    // 8. Additional Metrics
    data.turnoverRatio = extractTurnoverRatio($, html);
    data.fundManager = extractFundManager($, html);
    data.launchDate = extractLaunchDate($, html);
    
    // 9. Sector Allocations (Top 5 with names and weights)
    data.topSectors = extractSectorAllocations($, html);
    
    // 10. Top Holdings
    data.topHoldings = extractTopHoldings($, html);
    
    // Map data to match CSV structure exactly
    const mappedData = mapToCSVStructure(data);
    
    logger.info(`Enhanced Moneycontrol scraping completed for ${schemeCode}`, {
      schemeCode,
      url: workingUrl,
      dataPointsExtracted: Object.keys(mappedData).length,
      hasReturns: !!(mappedData.returns3Y || mappedData.returns5Y),
      hasRiskRatios: !!(mappedData.sharpeRatio || mappedData.beta),
      hasAllocations: !!(mappedData.largeCapAllocation || mappedData.midCapAllocation),
    });
    
    return mappedData;
  } catch (error) {
    logger.error(`Enhanced Moneycontrol scraping failed for ${schemeCode}`, error as Error);
    throw error;
  }
}

// Helper functions for extraction - Export for use in browser scraper

export function extractNAV($: any, html: string): number {
  // Try multiple selectors
  const selectors = [
    '.nav-value', '.nav_val', '.navvalue', '[class*="nav-value"]',
    '[class*="nav_val"]', '[id*="nav"]', '[data-name="nav"]',
    'td:contains("NAV")', 'th:contains("NAV")',
    '.fund-nav', '.mf-nav', '.scheme-nav',
  ];
  
  for (const selector of selectors) {
    try {
      const text = $(selector).first().text().trim();
      if (text) {
        const match = text.match(/[\d,]+\.?\d*/);
        if (match) {
          const value = parseFloat(match[0].replace(/,/g, ''));
          if (value > 0) return value;
        }
      }
    } catch (e) {
      continue;
    }
  }
  
  // Try regex patterns
  const regexPatterns = [
    /NAV[:\s]*₹?\s*([\d,]+\.?\d*)/i,
    /Net Asset Value[:\s]*₹?\s*([\d,]+\.?\d*)/i,
    /"nav"[:\s]*"([\d,]+\.?\d*)"/i,
    /nav[:\s]*([\d,]+\.?\d*)/i,
  ];
  
  for (const pattern of regexPatterns) {
    const match = html.match(pattern);
    if (match) {
      const value = parseFloat(match[1].replace(/,/g, ''));
      if (value > 0) return value;
    }
  }
  
  return 0;
}

export function extractFundName($: any, html: string): string {
  return $('h1').first().text().trim() ||
         $('.fund-name, .scheme-name').text().trim() ||
         $('title').text().split('|')[0].trim() ||
         'Unknown Fund';
}

export function extractCategory($: any, html: string): string {
  return $('td:contains("Category")').next().text().trim() ||
         $('.category').text().trim() ||
         html.match(/Category[:\s]*([^<\n]+)/i)?.[1]?.trim() ||
         'Unknown';
}

export function extractBenchmark($: any, html: string): string | undefined {
  return $('td:contains("Benchmark")').next().text().trim() ||
         html.match(/Benchmark[:\s]*([^<\n]+)/i)?.[1]?.trim();
}

export function extractNAVDate($: any, html: string): string {
  const dateText = $('td:contains("NAV Date")').next().text().trim() ||
                    html.match(/NAV Date[:\s]*([\d-]+)/i)?.[1];
  return dateText || new Date().toISOString().split('T')[0];
}

export function extractAUM($: any, html: string): number | undefined {
  // Try multiple selectors
  const selectors = [
    'td:contains("AUM")',
    'td:contains("Assets Under Management")',
    'th:contains("AUM")',
    '[data-name*="aum"]',
  ];
  
  for (const selector of selectors) {
    try {
      const $cell = $(selector);
      if ($cell.length > 0) {
        let text = $cell.next().text().trim();
        if (!text) {
          text = $cell.parent().find('td').eq($cell.index() + 1).text().trim();
        }
        if (text) {
          const match = text.match(/([\d,]+\.?\d*)\s*(Cr|Crore|Lakh)/i);
          if (match) {
            const value = parseFloat(match[1].replace(/,/g, ''));
            const unit = match[2].toLowerCase();
            if (unit.includes('lakh')) {
              return value / 100;
            }
            return value;
          }
        }
      }
    } catch (e) {
      continue;
    }
  }
  
  // Try regex patterns
  const regexPatterns = [
    /AUM[:\s]*₹?\s*([\d,]+\.?\d*)\s*(?:Cr|Crore|Lakh)/i,
    /Assets Under Management[:\s]*₹?\s*([\d,]+\.?\d*)\s*(?:Cr|Crore|Lakh)/i,
    /"aum"[:\s]*"([\d,]+\.?\d*)"/i,
  ];
  
  for (const pattern of regexPatterns) {
    const match = html.match(pattern);
    if (match) {
      const value = parseFloat(match[1].replace(/,/g, ''));
      const fullMatch = match[0];
      if (fullMatch.toLowerCase().includes('lakh')) {
        return value / 100;
      }
      return value;
    }
  }
  
  return undefined;
}

export function extractExpenseRatio($: any, html: string): number | undefined {
  const text = $('td:contains("Expense Ratio")').next().text().trim() ||
                html.match(/Expense Ratio[:\s]*([\d.]+)%/i)?.[1];
  return text ? parseFloat(text.replace(/[%,\s]/g, '')) : undefined;
}

export function extractExitLoad($: any, html: string): number | undefined {
  const text = $('td:contains("Exit Load")').next().text().trim() ||
                html.match(/Exit Load[:\s]*([\d.]+)%/i)?.[1];
  return text ? parseFloat(text.replace(/[%,\s]/g, '')) : undefined;
}

export function extractReturn($: any, html: string, period: string): number | undefined {
  // Try table cells
  const tableSelectors = [
    `td:contains("${period}")`,
    `td:contains("${period}Y")`,
    `td:contains("${period} Year")`,
    `th:contains("${period}")`,
  ];
  
  for (const selector of tableSelectors) {
    try {
      const $cell = $(selector);
      if ($cell.length > 0) {
        // Try next sibling
        let text = $cell.next().text().trim();
        if (!text) {
          // Try parent row's next cell
          text = $cell.parent().find('td').eq($cell.index() + 1).text().trim();
        }
        if (text) {
          const match = text.match(/([+-]?[\d,]+\.?\d*)%/);
          if (match) {
            const value = parseFloat(match[1].replace(/[%,\s]/g, ''));
            if (!isNaN(value)) return value;
          }
        }
      }
    } catch (e) {
      continue;
    }
  }
  
  // Try regex patterns
  const regexPatterns = [
    new RegExp(`${period}[Yy]ear?[:\s]*([+-]?[\\d,]+\.?\\d*)%`, 'i'),
    new RegExp(`${period}[Yy][:\s]*([+-]?[\\d,]+\.?\\d*)%`, 'i'),
    new RegExp(`Return.*${period}[Yy][:\s]*([+-]?[\\d,]+\.?\\d*)%`, 'i'),
  ];
  
  for (const pattern of regexPatterns) {
    const match = html.match(pattern);
    if (match) {
      const value = parseFloat(match[1].replace(/[%,\s]/g, ''));
      if (!isNaN(value)) return value;
    }
  }
  
  return undefined;
}

export function extractSIPReturn($: any, html: string, period: string): number | undefined {
  const match = html.match(new RegExp(`${period}[Yy]ear?[:\s]*SIP[:\s]*([+-]?[\\d,]+\.?\\d*)%`, 'i'));
  return match ? parseFloat(match[1].replace(/[%,\s]/g, '')) : undefined;
}

export function extractRiskRatio($: any, html: string, ratio: string): number | undefined {
  // Try multiple selectors
  const selectors = [
    `td:contains("${ratio}")`,
    `td:contains("${ratio} Ratio")`,
    `th:contains("${ratio}")`,
    `[data-name*="${ratio.toLowerCase()}"]`,
  ];
  
  for (const selector of selectors) {
    try {
      const $cell = $(selector);
      if ($cell.length > 0) {
        let text = $cell.next().text().trim();
        if (!text) {
          text = $cell.parent().find('td').eq($cell.index() + 1).text().trim();
        }
        if (text) {
          const match = text.match(/([+-]?[\d.]+)/);
          if (match) {
            const value = parseFloat(match[1].replace(/[,\s]/g, ''));
            if (!isNaN(value)) return value;
          }
        }
      }
    } catch (e) {
      continue;
    }
  }
  
  // Try regex patterns
  const regexPatterns = [
    new RegExp(`${ratio}[:\s(]*([+-]?[\\d.]+)`, 'i'),
    new RegExp(`${ratio}\\s*Ratio[:\s(]*([+-]?[\\d.]+)`, 'i'),
    new RegExp(`"${ratio.toLowerCase()}"[:\s]*([+-]?[\\d.]+)`, 'i'),
  ];
  
  for (const pattern of regexPatterns) {
    const match = html.match(pattern);
    if (match) {
      const value = parseFloat(match[1].replace(/[,\s]/g, ''));
      if (!isNaN(value)) return value;
    }
  }
  
  return undefined;
}

export function extractVolatility($: any, html: string): number | undefined {
  const text = $('td:contains("Volatility")').next().text().trim() ||
                html.match(/Volatility[:\s]*([\d.]+)%/i)?.[1];
  return text ? parseFloat(text.replace(/[%,\s]/g, '')) : undefined;
}

export function extractMaximumDrawdown($: any, html: string): number | undefined {
  const text = $('td:contains("Drawdown")').next().text().trim() ||
                html.match(/Maximum Drawdown[:\s]*([+-]?[\d.]+)%/i)?.[1];
  return text ? parseFloat(text.replace(/[%,\s-]/g, '')) : undefined;
}

export function extractInformationRatio($: any, html: string): number | undefined {
  const text = $('td:contains("Information Ratio")').next().text().trim() ||
                html.match(/Information Ratio[:\s(]*([+-]?[\d.]+)/i)?.[1];
  return text ? parseFloat(text.replace(/[,\s]/g, '')) : undefined;
}

export function extractShareOfCategoryAUM($: any, html: string): number | undefined {
  const text = $('td:contains("Share of Category"), td:contains("% Share")').next().text().trim() ||
                html.match(/%\s*Share\s*of\s*Category[:\s]*([\d.]+)%/i)?.[1];
  return text ? parseFloat(text.replace(/[%,\s]/g, '')) : undefined;
}

export function extractCaptureRatio($: any, html: string, type: string): number | undefined {
  const match = html.match(new RegExp(`${type} Capture[:\s]*([\\d.]+)`, 'i'));
  return match ? parseFloat(match[1]) : undefined;
}

export function extractAllocation($: any, html: string, capType: string): number | undefined {
  // Try table cells first
  const selectors = [
    `td:contains("${capType}")`,
    `td:contains("${capType} Allocation")`,
    `th:contains("${capType}")`,
  ];
  
  for (const selector of selectors) {
    try {
      const $cell = $(selector);
      if ($cell.length > 0) {
        let text = $cell.next().text().trim();
        if (!text) {
          text = $cell.parent().find('td').eq($cell.index() + 1).text().trim();
        }
        if (text) {
          const match = text.match(/([\d.]+)%/);
          if (match) {
            const value = parseFloat(match[1]);
            if (!isNaN(value) && value >= 0 && value <= 100) return value;
          }
        }
      }
    } catch (e) {
      continue;
    }
  }
  
  // Try regex patterns
  const regexPatterns = [
    new RegExp(`${capType}[:\s]*([\\d.]+)%`, 'i'),
    new RegExp(`${capType}\\s*Allocation[:\s]*([\\d.]+)%`, 'i'),
    new RegExp(`"${capType.toLowerCase().replace(/\s+/g, '-')}"[:\s]*([\\d.]+)`, 'i'),
  ];
  
  for (const pattern of regexPatterns) {
    const match = html.match(pattern);
    if (match) {
      const value = parseFloat(match[1]);
      if (!isNaN(value) && value >= 0 && value <= 100) return value;
    }
  }
  
  return undefined;
}

export function extractTop10Concentration($: any, html: string): number | undefined {
  const text = $('td:contains("Top 10")').next().text().trim() ||
                html.match(/Top 10[^%]*([\d.]+)%/i)?.[1];
  return text ? parseFloat(text.replace(/[%,\s]/g, '')) : undefined;
}

export function extractTurnoverRatio($: any, html: string): number | undefined {
  const text = $('td:contains("Turnover")').next().text().trim() ||
                html.match(/Turnover[:\s]*([\d.]+)%/i)?.[1];
  return text ? parseFloat(text.replace(/[%,\s]/g, '')) : undefined;
}

export function extractFundManager($: any, html: string): string | undefined {
  return $('td:contains("Fund Manager")').next().text().trim() ||
         html.match(/Fund Manager[:\s]*([^<\n]+)/i)?.[1]?.trim();
}

export function extractLaunchDate($: any, html: string): string | undefined {
  const text = $('td:contains("Launch Date")').next().text().trim() ||
                html.match(/Launch Date[:\s]*([\d-]+)/i)?.[1];
  return text;
}

export function extractSectorAllocations($: any, html: string): Array<{ name: string; weight: number }> {
  const sectors: Array<{ name: string; weight: number }> = [];
  const seen = new Set<string>();
  
  // Try multiple table selectors
  const tableSelectors = [
    'table.sector-allocation tr',
    'table.holdings tr',
    'table[class*="sector"] tr',
    'table[class*="allocation"] tr',
    'table tr',
  ];
  
  for (const selector of tableSelectors) {
    $(selector).each((_: any, row: any) => {
      if (sectors.length >= 5) return false; // Stop if we have 5
      
      const $row = $(row);
      const cells = $row.find('td');
      
      if (cells.length >= 2) {
        const name = cells.eq(0).text().trim();
        const weightText = cells.eq(1).text().trim() || cells.last().text().trim();
        const weight = parseFloat(weightText.replace(/[%,\s]/g, ''));
        
        // Validate sector name (should not be a header or empty)
        if (name && 
            name.length > 2 && 
            !name.match(/^(Sector|Name|Weight|Allocation|%)$/i) &&
            !isNaN(weight) && 
            weight > 0 && 
            weight <= 100 &&
            !seen.has(name.toLowerCase())) {
          sectors.push({ name, weight });
          seen.add(name.toLowerCase());
        }
      }
    });
    
    if (sectors.length >= 5) break;
  }
  
  // Sort by weight descending and take top 5
  return sectors.sort((a, b) => b.weight - a.weight).slice(0, 5);
}

export function extractTopHoldings($: any, html: string): Array<{ name: string; weight: number }> {
  const holdings: Array<{ name: string; weight: number }> = [];
  
  $('table.holdings tr, .holdings-table tr').each((_: any, row: any) => {
    const $row = $(row);
    const name = $row.find('td:first').text().trim();
    const weightText = $row.find('td:nth-child(2)').text().trim();
    const weight = parseFloat(weightText.replace(/[%,\s]/g, ''));
    
    if (name && !isNaN(weight) && weight > 0 && holdings.length < 10) {
      holdings.push({ name, weight });
    }
  });
  
  return holdings;
}

/**
 * Map extracted data to match CSV structure exactly
 */
export function mapToCSVStructure(data: any): any {
  return {
    // Entity Info
    entityType: 'Fund',
    entityName: data.schemeName,
    categoryName: data.category,
    benchmarkName: data.benchmark,
    
    // Financial Metrics
    aum: data.aum, // AUM (₹ Cr)
    shareOfCategoryAUM: data.shareOfCategoryAUM, // % Share of Category AUM
    expenseRatio: data.expenseRatio, // Expense Ratio (TER %)
    
    // Returns (Annualized)
    returns3Y: data.returns?.returns3Y, // 3Y Return (Ann.)
    returns5Y: data.returns?.returns5Y, // 5Y Return (Ann.)
    returns10Y: data.returns?.returns10Y, // 10Y Return (Ann.)
    
    // SIP Returns (XIRR %)
    sipReturns3Y: data.sipReturns?.sipReturns3Y, // 3Y SIP Return (XIRR %)
    sipReturns5Y: data.sipReturns?.sipReturns5Y, // 5Y SIP Return (XIRR %)
    sipReturns10Y: data.sipReturns?.sipReturns10Y, // 10Y SIP Return (XIRR %)
    
    // Risk Ratios (3Y)
    beta: data.beta, // Beta (3Y)
    volatility: data.volatility, // Volatility (Std Dev %) (3Y)
    sharpeRatio: data.sharpeRatio, // Sharpe Ratio (3Y)
    sortinoRatio: data.sortinoRatio, // Sortino Ratio (3Y)
    jensensAlpha: data.jensensAlpha, // Jensen's Alpha (3Y)
    treynorRatio: data.treynorRatio, // Treynor Ratio (3Y)
    informationRatio: data.informationRatio, // Information Ratio (3Y)
    maximumDrawdown: data.maximumDrawdown, // Maximum Drawdown (3Y %)
    
    // Capture Ratios (3Y)
    upsideCaptureRatio: data.upsideCaptureRatio, // Upside Capture Ratio (3Y)
    downsideCaptureRatio: data.downsideCaptureRatio, // Downside Capture Ratio (3Y)
    
    // Allocations
    largeCapAllocation: data.largeCapAllocation, // Large Cap Allocation (%)
    midCapAllocation: data.midCapAllocation, // Mid Cap Allocation (%)
    smallCapAllocation: data.smallCapAllocation, // Small Cap Allocation (%)
    top10HoldingsConcentration: data.top10HoldingsConcentration, // Top 10 Holdings Concentration (%)
    turnoverRatio: data.turnoverRatio, // Turnover Ratio (%)
    
    // Sector Allocations (Top 5)
    topSectors: data.topSectors, // Array of { name, weight } for top 5 sectors
    
    // Additional fields for compatibility
    schemeCode: data.schemeCode,
    nav: data.nav,
    navDate: data.navDate,
    fundManager: data.fundManager,
    launchDate: data.launchDate,
    exitLoad: data.exitLoad,
  };
}

// Fallback regex parser
function parseMoneycontrolMFRegex(html: string, schemeCode: string): any {
  const data: any = { schemeCode };
  
  // Basic regex extraction as fallback
  const navMatch = html.match(/NAV[:\s]*₹?\s*([\d,]+\.?\d*)/i);
  data.nav = navMatch ? parseFloat(navMatch[1].replace(/,/g, '')) : 0;
  
  return mapToCSVStructure(data);
}

/**
 * Scrape Value Research Online for MF data
 */
export async function scrapeValueResearchMF(schemeCode: string): Promise<any> {
  const url = `https://www.valueresearchonline.com/funds/${schemeCode}`;
  
  try {
    const response = await fetchWithRetry(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
      signal: AbortSignal.timeout(15000),
      retry: { maxRetries: 2, initialDelay: 1000 },
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    
    const html = await response.text();
    
    if (!cheerio) {
      return { schemeCode, error: 'Cheerio not available' };
    }
    
    const $ = cheerio.load(html);
    const data: any = { schemeCode, source: 'Value Research' };
    
    // Value Research specific extraction
    data.nav = extractNAV($, html);
    data.schemeName = $('h1').first().text().trim() || 'Unknown';
    data.sharpeRatio = extractRiskRatio($, html, 'Sharpe');
    data.sortinoRatio = extractRiskRatio($, html, 'Sortino');
    data.beta = extractRiskRatio($, html, 'Beta');
    data.jensensAlpha = extractRiskRatio($, html, 'Alpha');
    data.volatility = extractVolatility($, html);
    
    return data;
  } catch (error) {
    logger.error(`Value Research scraping failed for ${schemeCode}`, error as Error);
    throw error;
  }
}

