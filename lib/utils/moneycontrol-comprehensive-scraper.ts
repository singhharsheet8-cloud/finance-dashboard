// Comprehensive Moneycontrol scraper - extracts ALL metrics from CSV

import { logger } from './logger';
import * as cheerio from 'cheerio';
import { extractAllMetricsFromIDBIStructure, extractRiskRatiosFromIDBIStructure, extractAllocationsFromIDBIStructure } from './moneycontrol-idbi-based-scraper';

/**
 * Comprehensive scraper that extracts ALL metrics from Moneycontrol
 * This is the main scraper that should be used for production
 */
export async function scrapeMoneycontrolComprehensive(
  schemeCode: string,
  fundName?: string
): Promise<any> {
  const data: any = { schemeCode };
  
  // Step 1: Get fund name if not provided (for alphanumeric codes)
  if (!fundName) {
    fundName = await getFundNameFromSchemeCode(schemeCode);
  }
  
  // Step 2: Generate correct URL using URL resolver (tries fund mapping first)
  const { getMoneycontrolURLs } = await import('./moneycontrol-url-resolver');
  let urls: string[] = [];
  try {
    urls = await getMoneycontrolURLs(schemeCode, fundName);
    logger.info(`Generated ${urls.length} URLs for ${schemeCode}`);
    if (urls.length > 0) {
      logger.info(`First URL to try: ${urls[0]}`);
    }
  } catch (error) {
    logger.warn(`URL resolver failed, using fallback`, error as Error);
    urls = [`https://www.moneycontrol.com/mutual-funds/nav/${schemeCode}`];
  }
  
  if (urls.length === 0) {
    throw new Error(`Could not generate URL for scheme code ${schemeCode}`);
  }
  
  // Step 3: Fetch the page - try each URL until one works
  let html: string | null = null;
  let workingUrl: string | null = null;
  
  for (const url of urls) {
    try {
      logger.info(`Trying URL: ${url}`);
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
      
      // Check response status and content
      if (response.status === 200 && response.data) {
        const responseHtml = response.data;
        // More lenient validation - just check it's not a clear error page
        if (responseHtml.length > 1000 && 
            !responseHtml.includes('404 Not Found') && 
            !responseHtml.includes('Page Not Found') &&
            !responseHtml.includes('/mc/error')) {
          html = responseHtml;
          workingUrl = url;
          logger.info(`Successfully fetched ${url} (${responseHtml.length} bytes)`);
          break;
        } else {
          logger.debug(`Invalid content from ${url}: status=${response.status}, length=${responseHtml.length}`);
        }
      } else {
        logger.debug(`HTTP ${response.status} from ${url}`);
      }
    } catch (error) {
      logger.debug(`Failed to fetch ${url}:`, error as Error);
      continue;
    }
  }
  
  if (!html || !workingUrl) {
    // Don't throw - return empty data and let fallback handle it
    logger.warn(`Could not fetch valid HTML from any URL for ${schemeCode}, returning empty data`);
    return data;
  }
  
  // Step 4: Parse ALL data comprehensively using IDBI structure patterns
  // First try IDBI-based extraction (most accurate based on real HTML)
  const idbiData = extractAllMetricsFromIDBIStructure(html, schemeCode);
  Object.assign(data, idbiData);
  logger.info(`After IDBI extraction: returns1M=${data.returns1M}, returns3M=${data.returns3M}, returns6M=${data.returns6M}, returns1Y=${data.returns1Y}`);
  
  // Also use comprehensive extraction as fallback
  const $ = cheerio.load(html);
  
  // Extract basic info
  extractBasicInfo($, html, data);
  
  // If we still don't have schemeName, try to get it from fund mapping
  if (!data.schemeName || data.schemeName === 'N/A' || data.schemeName.trim() === '') {
    try {
      const { loadFundMappingFromFile } = await import('./build-fund-mapping');
      const fundMap = loadFundMappingFromFile();
      if (fundMap) {
        const fundLink = fundMap.get(schemeCode);
        if (fundLink && fundLink.fundName) {
          data.schemeName = fundLink.fundName.replace(/\n\(/g, '').trim();
          if (fundLink.category && fundLink.category !== 'unknown') {
            data.category = fundLink.category;
          }
          logger.info(`Got schemeName from mapping: ${data.schemeName}`);
        }
      }
    } catch (error) {
      logger.debug('Could not get schemeName from mapping', error as Error);
    }
  }
  
  // Extract financial metrics
  extractFinancialMetrics($, html, data);
  
  // Extract returns (all periods) - IDBI extractor already did this, but keep as fallback
  // Always try to extract returns to ensure we get short-term returns (1M, 3M, 6M, 1Y)
  if (!data.returns1M || !data.returns3M || !data.returns6M || !data.returns1Y) {
    extractReturns($, html, data);
  }
  
  // Extract SIP returns - IDBI extractor already did this, but keep as fallback
  if (!data.sipReturns3Y && !data.sipReturns5Y) {
    extractSIPReturns($, html, data);
  }
  
  // Extract risk ratios from main page (may not be there, but try)
  extractRiskRatios($, html, data);
  
  // Also try IDBI risk ratios extractor (works on Risk Ratios page HTML)
  const idbiRiskRatios = extractRiskRatiosFromIDBIStructure(html);
  Object.assign(data, idbiRiskRatios);
  
  // Extract allocations from main page (may not be there, but try)
  extractAllocations($, html, data);
  
  // Also try IDBI allocations extractor (works on Portfolio page HTML)
  const idbiAllocations = extractAllocationsFromIDBIStructure(html);
  Object.assign(data, idbiAllocations);
  
  // Step 5: Try to fetch Returns page for missing short-term returns
  // URL pattern: https://www.moneycontrol.com/mutual-funds/nav/{slug}/returns/{schemeCode}
  const hasShortTermReturns = data.returns1M && data.returns1M !== 0 &&
                              data.returns3M && data.returns3M !== 0 &&
                              data.returns6M && data.returns6M !== 0 &&
                              data.returns1Y && data.returns1Y !== 0;
  
  if (!hasShortTermReturns) {
    logger.info(`Missing short-term returns (1M=${data.returns1M}, 3M=${data.returns3M}, 6M=${data.returns6M}, 1Y=${data.returns1Y}), fetching Returns page...`);
    try {
      // Extract slug from working URL
      const urlMatch = workingUrl.match(/\/nav\/([^\/]+)\/([^\/]+)$/);
      if (urlMatch) {
        const slug = urlMatch[1];
        const returnsUrl = `https://www.moneycontrol.com/mutual-funds/nav/${slug}/returns/${schemeCode}`;
        logger.info(`Fetching Returns page: ${returnsUrl}`);
        const axios = (await import('axios')).default;
        const returnsResponse = await axios.get(returnsUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.9',
            'Referer': workingUrl,
          },
          timeout: 20000,
          validateStatus: (status) => status < 500,
        });
        
        if (returnsResponse.status === 200 && returnsResponse.data && returnsResponse.data.length > 1000) {
          const returnsHtml = returnsResponse.data;
          const $returns = cheerio.load(returnsHtml);
          
          // Extract returns using IDBI structure (works on Returns page)
          const returnsData = extractAllMetricsFromIDBIStructure(returnsHtml, schemeCode);
          Object.assign(data, returnsData);
          
          // Also try comprehensive extraction
          extractReturns($returns, returnsHtml, data);
          
          logger.info(`Extracted returns from Returns page: 1M=${data.returns1M}, 3M=${data.returns3M}, 6M=${data.returns6M}, 1Y=${data.returns1Y}`);
        }
      }
    } catch (error) {
      logger.debug(`Failed to fetch Returns page:`, error as Error);
    }
  }
  
  // Step 6: Try to fetch Risk Ratios page for missing risk metrics
  // URL pattern: https://www.moneycontrol.com/mutual-funds/nav/{slug}/riskanalysis/{schemeCode}
  // Also fetch if Morningstar-typical metrics are missing (they might be on Risk Ratios page)
  const missingRiskMetrics = !data.sharpeRatio || !data.beta || !data.volatility ||
                             !data.sortinoRatio || !data.informationRatio || !data.maximumDrawdown ||
                             !data.upsideCaptureRatio || !data.downsideCaptureRatio;
  
  if (missingRiskMetrics) {
    try {
      // Extract slug from working URL
      const urlMatch = workingUrl.match(/\/nav\/([^\/]+)\/([^\/]+)$/);
      if (urlMatch) {
        const slug = urlMatch[1];
        // Try multiple URL patterns for Risk Ratios page
        const riskRatiosUrls = [
          `https://www.moneycontrol.com/mutual-funds/nav/${slug}/riskanalysis/${schemeCode}`,
          `https://www.moneycontrol.com/mutual-funds/${slug}/risk-analysis/${schemeCode}`,
          `https://www.moneycontrol.com/mutual-funds/nav/${slug}/risk-analysis/${schemeCode}`,
        ];
        
        const axios = (await import('axios')).default;
        
        // Try each URL pattern until one works
        let riskHtml = null;
        for (const riskRatiosUrl of riskRatiosUrls) {
          try {
            logger.info(`Trying Risk Ratios page: ${riskRatiosUrl}`);
            const riskResponse = await axios.get(riskRatiosUrl, {
              headers: {
                'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                'Accept-Language': 'en-US,en;q=0.9',
                'Referer': workingUrl,
              },
              timeout: 20000,
              validateStatus: (status) => status < 500,
            });
            
            if (riskResponse.status === 200 && riskResponse.data && riskResponse.data.length > 1000) {
              // Check if it's not an error page
              if (!riskResponse.data.includes('error') && !riskResponse.data.includes('404') && 
                  !riskResponse.data.includes('Not Found') && riskResponse.data.includes('Risk')) {
                riskHtml = riskResponse.data;
                logger.info(`✅ Successfully fetched Risk Ratios page from: ${riskRatiosUrl}`);
                break;
              }
            }
          } catch (error) {
            logger.debug(`Failed to fetch Risk Ratios from ${riskRatiosUrl}, trying next...`);
            continue;
          }
        }
        
        if (riskHtml) {
          const riskRatios = extractRiskRatiosFromIDBIStructure(riskHtml);
          Object.assign(data, riskRatios);
          
          // Also try comprehensive extraction from Risk Ratios page
          const $risk = cheerio.load(riskHtml);
          extractRiskRatios($risk, riskHtml, data);
          extractCaptureRatios($risk, riskHtml, data);
          
          logger.info(`Extracted ${Object.keys(riskRatios).length} risk ratios from Risk Ratios page: sortino=${data.sortinoRatio}, infoRatio=${data.informationRatio}, maxDrawdown=${data.maximumDrawdown}, upside=${data.upsideCaptureRatio}, downside=${data.downsideCaptureRatio}`);
        } else {
          logger.warn(`Could not fetch valid Risk Ratios page for ${schemeCode} - tried ${riskRatiosUrls.length} URL patterns`);
        }
      }
    } catch (error) {
      logger.debug(`Failed to fetch Risk Ratios page:`, error as Error);
    }
  }
  
  // Step 7: Try to fetch Investment Info page for additional fund details
  // URL pattern: https://www.moneycontrol.com/mutual-funds/{slug}/investment-info/{schemeCode}
  if (!data.fundManager || !data.launchDate || !data.isin || !data.exitLoad || !data.minimumSIPAmount || !data.minimumInvestmentAmount) {
    try {
      const urlMatch = workingUrl.match(/\/nav\/([^\/]+)\//);
      if (urlMatch) {
        const slug = urlMatch[1];
        const investmentInfoUrl = `https://www.moneycontrol.com/mutual-funds/${slug}/investment-info/${schemeCode}`;
        logger.info(`Fetching Investment Info page: ${investmentInfoUrl}`);
        const axios = (await import('axios')).default;
        const investmentResponse = await axios.get(investmentInfoUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.9',
            'Referer': workingUrl,
          },
          timeout: 20000,
          validateStatus: (status) => status < 500,
        });
        
        if (investmentResponse.status === 200 && investmentResponse.data && investmentResponse.data.length > 1000) {
          const investmentHtml = investmentResponse.data;
          const $investment = cheerio.load(investmentHtml);
          extractAdditionalInfo($investment, investmentHtml, data);
          logger.info(`Extracted additional info from Investment Info page: launchDate=${data.launchDate}, exitLoad=${data.exitLoad}, minimumSIPAmount=${data.minimumSIPAmount}, minimumInvestmentAmount=${data.minimumInvestmentAmount}`);
        }
      }
    } catch (error) {
      logger.debug(`Failed to fetch Investment Info page:`, error as Error);
    }
  }
  
  // Step 8: Try to fetch Portfolio page for missing allocation metrics
  // URL pattern: https://www.moneycontrol.com/mutual-funds/{slug}/portfolio-overview/{schemeCode}
  if (!data.largeCapAllocation || !data.midCapAllocation || !data.top10HoldingsConcentration || !data.turnoverRatio) {
    try {
      // Extract slug from working URL (note: portfolio URL doesn't have /nav/)
      const urlMatch = workingUrl.match(/\/nav\/([^\/]+)\//);
      if (urlMatch) {
        const slug = urlMatch[1];
        const portfolioUrl = `https://www.moneycontrol.com/mutual-funds/${slug}/portfolio-overview/${schemeCode}`;
        logger.info(`Fetching Portfolio page: ${portfolioUrl}`);
        const axios = (await import('axios')).default;
        const portfolioResponse = await axios.get(portfolioUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.9',
            'Referer': workingUrl,
          },
          timeout: 20000,
          validateStatus: (status) => status < 500,
        });
        
        if (portfolioResponse.status === 200 && portfolioResponse.data && portfolioResponse.data.length > 1000) {
          const portfolioHtml = portfolioResponse.data;
          const $portfolio = cheerio.load(portfolioHtml);
          const allocations = extractAllocationsFromIDBIStructure(portfolioHtml);
          Object.assign(data, allocations);
          
          // Extract turnover ratio if not found
          if (!data.turnoverRatio) {
            const turnoverMatch = portfolioHtml.match(/Turnover[:\s]*(?:Ratio)?[:\s]*([\d.]+)%/i);
            if (turnoverMatch) {
              data.turnoverRatio = parseFloat(turnoverMatch[1]);
            }
          }
          
          // Extract top holdings from Portfolio page if not already extracted
          if (!data.topHoldings || (Array.isArray(data.topHoldings) && data.topHoldings.length === 0)) {
            extractTopHoldings($portfolio, portfolioHtml, data);
          }
          
          logger.info(`Extracted ${Object.keys(allocations).length} allocations from Portfolio page`);
        }
      }
    } catch (error) {
      logger.debug(`Failed to fetch Portfolio page:`, error as Error);
    }
  }
  
  // Extract sector allocations
  extractSectorAllocations($, html, data);
  
  // Extract top holdings
  extractTopHoldings($, html, data);
  
  // Extract additional info from main page
  extractAdditionalInfo($, html, data);
  
  logger.info(`Extracted ${Object.keys(data).length} data points for ${schemeCode}`);
  
  return data;
}

/**
 * Get fund name from scheme code using multiple strategies
 */
async function getFundNameFromSchemeCode(schemeCode: string): Promise<string | undefined> {
  // Try MFAPI.in first (for numeric codes)
  try {
    const response = await fetch(`https://api.mfapi.in/mf/${schemeCode}`, {
      signal: AbortSignal.timeout(5000),
    });
    if (response.ok) {
      const data = await response.json();
      return data.meta?.scheme_name;
    }
  } catch {
    // Continue
  }
  
  // For alphanumeric codes, we might need to search Moneycontrol
  // For now, return undefined and let URL generation handle it
  return undefined;
}

/**
 * Generate correct Moneycontrol URL
 */
async function generateMoneycontrolURL(schemeCode: string, fundName?: string): Promise<string | null> {
  // If we have fund name, generate slug
  if (fundName) {
    const slug = fundName
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/-growth-option?$/i, '')
      .replace(/-growth$/i, '')
      .replace(/-dividend-option?$/i, '')
      .replace(/-dividend$/i, '')
      .replace(/-idcw$/i, '')
      .replace(/-option$/i, '')
      .replace(/^-|-$/g, '');
    
    return `https://www.moneycontrol.com/mutual-funds/nav/${slug}/${schemeCode}`;
  }
  
  // Fallback: try direct URL (might work for some codes)
  return `https://www.moneycontrol.com/mutual-funds/nav/${schemeCode}`;
}

/**
 * Extract basic information (name, category, benchmark, NAV)
 */
function extractBasicInfo($: any, html: string, data: any): void {
  // NAV from title
  const titleMatch = html.match(/\[([\d.]+)\]/);
  if (titleMatch) {
    data.nav = parseFloat(titleMatch[1]);
  }
  
  // Scheme name from title
  const titleText = $('title').text() || '';
  const nameMatch = titleText.match(/^([^|]+)/);
  if (nameMatch) {
    data.schemeName = nameMatch[1].trim().replace(/\s*\[[\d.]+\]\s*/, '');
  }
  
  // Category from breadcrumb or page - only if not already set
  if (!data.category || data.category === 'Unknown') {
    const categoryLink = $('a[href*="performance-tracker"]').first();
    if (categoryLink.length) {
      data.category = categoryLink.text().trim();
    } else {
      const breadcrumbText = $('.bred_list, [class*="breadcrumb"]').text() || '';
      const categoryMatch = breadcrumbText.match(/(Large Cap|Mid Cap|Small Cap|Multi Cap|ELSS|Debt|Hybrid|Flexi Cap)/i);
      if (categoryMatch) {
        data.category = categoryMatch[0];
      }
    }
  }
  
  // Benchmark - extract from table or select, avoid input field HTML
  if (!data.benchmark || data.benchmark.includes('IndexId') || data.benchmark.includes('value=') || data.benchmark.includes('name=')) {
    // Method 1: Extract from table row
    $('table tr').each((_: any, row: any) => {
      const $row = $(row);
      const text = $row.text();
      if (text.includes('Benchmark') && !data.benchmark) {
        const cells = $row.find('td');
        const benchmarkCell = cells.last().text().trim() || cells.eq(1).text().trim();
        if (benchmarkCell && !benchmarkCell.includes('IndexId') && !benchmarkCell.includes('value=') && 
            benchmarkCell.length > 3 && benchmarkCell.length < 100) {
          data.benchmark = benchmarkCell;
        }
      }
    });
    
    // Method 2: Extract from select option text (not value)
    if (!data.benchmark || data.benchmark.includes('IndexId')) {
      const benchmarkSelect = $('select[name="sel_benchmarkIndex"]');
      if (benchmarkSelect.length > 0) {
        const selectedOption = benchmarkSelect.find('option[selected]').first();
        if (selectedOption.length === 0) {
          // Try first non-empty option
          const firstOption = benchmarkSelect.find('option').not('[value=""]').first();
          if (firstOption.length > 0) {
            const benchmarkText = firstOption.text().trim();
            if (benchmarkText && !benchmarkText.includes('Select') && benchmarkText.length > 3 && benchmarkText.length < 100) {
              data.benchmark = benchmarkText;
            }
          }
        } else {
          const benchmarkText = selectedOption.text().trim();
          if (benchmarkText && !benchmarkText.includes('Select') && benchmarkText.length > 3 && benchmarkText.length < 100) {
            data.benchmark = benchmarkText;
          }
        }
      }
    }
    
    // Method 3: Regex from HTML (but filter out script tags)
    if (!data.benchmark || data.benchmark.includes('IndexId')) {
      const htmlWithoutScripts = html.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '');
      const benchmarkMatch = htmlWithoutScripts.match(/Benchmark[:\s]*([^<\n]+)/i);
      if (benchmarkMatch) {
        const benchmark = benchmarkMatch[1].trim();
        if (benchmark && !benchmark.includes('IndexId') && !benchmark.includes('value=') && 
            benchmark.length > 3 && benchmark.length < 100) {
          data.benchmark = benchmark;
        }
      }
    }
  }
  
  // NAV Date - only if not already set
  if (!data.navDate) {
    const navDateText = $('td:contains("as on"), span:contains("as on")').text() ||
                        html.match(/as on\s*(\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4})/i)?.[1];
    if (navDateText) {
      data.navDate = navDateText.trim();
    }
  }
}

/**
 * Extract financial metrics (AUM, Expense Ratio, etc.)
 */
function extractFinancialMetrics($: any, html: string, data: any): void {
  // AUM - extract from tables first
  if (!data.aum || data.aum === 0) {
    $('table tr').each((_: any, row: any) => {
      const $row = $(row);
      const text = $row.text();
      if ((text.includes('Asset Size') || text.includes('AUM') || text.includes('Fund Size')) && !data.aum) {
        const cells = $row.find('td');
        const aumCell = cells.last().text().trim() || cells.eq(1).text().trim();
        const aumMatch = aumCell.match(/([\d,]+\.?\d*)/);
        if (aumMatch) {
          const value = parseFloat(aumMatch[1].replace(/,/g, ''));
          const unit = aumCell.match(/(Cr|Crore|Lakh)/i)?.[1];
          data.aum = unit?.toLowerCase().includes('lakh') ? value / 100 : value;
        }
      }
    });
    
    // Fallback to direct selector
    if (!data.aum || data.aum === 0) {
      const aumText = $('td:contains("Asset Size"), td:contains("AUM"), td:contains("Fund Size")').next().text() ||
                      html.match(/Fund Size[:\s]*₹?\s*([\d,]+\.?\d*)\s*(Cr|Crore|Lakh)/i);
      if (aumText) {
        const match = typeof aumText === 'string' ? aumText.match(/([\d,]+\.?\d*)/) : aumText;
        if (match) {
          const value = parseFloat(match[1].replace(/,/g, ''));
          const unit = (typeof aumText === 'string' ? aumText : '').match(/(Cr|Crore|Lakh)/i)?.[1];
          data.aum = unit?.toLowerCase().includes('lakh') ? value / 100 : value;
        }
      }
    }
  }
  
  // Share of Category AUM
  if (!data.shareOfCategoryAUM) {
    $('table tr').each((_: any, row: any) => {
      const $row = $(row);
      const text = $row.text();
      if ((text.includes('% of Investment') || text.includes('Share')) && !data.shareOfCategoryAUM) {
        const cells = $row.find('td');
        const shareCell = cells.last().text().trim();
        const shareMatch = shareCell.match(/([\d.]+)%/);
        if (shareMatch) {
          data.shareOfCategoryAUM = parseFloat(shareMatch[1]);
        }
      }
    });
    
    // Fallback
    if (!data.shareOfCategoryAUM) {
      const shareText = $('td:contains("% of Investment"), td:contains("Share")').text() ||
                        html.match(/([\d.]+)%\s*of\s*(Investment|Category)/i)?.[1];
      if (shareText) {
        const match = typeof shareText === 'string' ? shareText.match(/([\d.]+)%/) : shareText;
        if (match) {
          data.shareOfCategoryAUM = parseFloat(match[1]);
        }
      }
    }
  }
  
  // Expense Ratio - extract from tables first
  if (!data.expenseRatio) {
    $('table tr').each((_: any, row: any) => {
      const $row = $(row);
      const text = $row.text();
      if ((text.includes('Expense Ratio') || text.includes('TER')) && !data.expenseRatio) {
        const cells = $row.find('td');
        const expenseCell = cells.last().text().trim() || cells.eq(1).text().trim();
        const expenseMatch = expenseCell.match(/([\d.]+)%/);
        if (expenseMatch) {
          data.expenseRatio = parseFloat(expenseMatch[1]);
        }
      }
    });
    
    // Fallback
    if (!data.expenseRatio) {
      const expenseText = $('td:contains("Expense Ratio"), td:contains("TER")').next().text() ||
                          html.match(/Expense Ratio[:\s]*([\d.]+)%/i)?.[1] ||
                          html.match(/TER[:\s]*([\d.]+)%/i)?.[1];
      if (expenseText) {
        data.expenseRatio = parseFloat(expenseText.replace(/[%,\s]/g, ''));
      }
    }
  }
  
  // Exit Load
  if (!data.exitLoad) {
    $('table tr').each((_: any, row: any) => {
      const $row = $(row);
      const text = $row.text();
      if (text.includes('Exit Load') && !data.exitLoad) {
        const cells = $row.find('td');
        const exitLoadCell = cells.last().text().trim();
        const exitLoadMatch = exitLoadCell.match(/([\d.]+)%/);
        if (exitLoadMatch) {
          data.exitLoad = parseFloat(exitLoadMatch[1]);
        }
      }
    });
    
    // Fallback
    if (!data.exitLoad) {
      const exitLoadText = $('td:contains("Exit Load")').next().text() ||
                           html.match(/Exit Load[:\s]*([\d.]+)%/i)?.[1];
      if (exitLoadText) {
        data.exitLoad = parseFloat(exitLoadText.replace(/[%,\s]/g, ''));
      }
    }
  }
}

/**
 * Extract returns (1M, 3M, 6M, 1Y, 3Y, 5Y, 10Y)
 */
function extractReturns($: any, html: string, data: any): void {
  // Look for returns table
  $('table tr').each((i: number, row: any) => {
    const $row = $(row);
    const text = $row.text();
    const cells = $row.find('td');
    
    // Match period patterns
    const periods = [
      { key: 'returns1M', patterns: ['1M', '1 Month', '1M Return'] },
      { key: 'returns3M', patterns: ['3M', '3 Month', '3M Return'] },
      { key: 'returns6M', patterns: ['6M', '6 Month', '6M Return'] },
      { key: 'returns1Y', patterns: ['1Y', '1 Year', '1Y Return', '1 Year Return'] },
      { key: 'returns3Y', patterns: ['3Y', '3 Year', '3Y Return', '3 Year Return'] },
      { key: 'returns5Y', patterns: ['5Y', '5 Year', '5Y Return', '5 Year Return'] },
      { key: 'returns10Y', patterns: ['10Y', '10 Year', '10Y Return', '10 Year Return'] },
    ];
    
    periods.forEach(({ key, patterns }) => {
      if (patterns.some(p => text.includes(p))) {
        const returnText = cells.last().text() || cells.eq(1).text();
        const match = returnText.match(/([+-]?[\d,]+\.?\d*)%/);
        if (match) {
          data[key] = parseFloat(match[1].replace(/[%,\s]/g, ''));
        }
      }
    });
  });
  
  // Also try regex patterns in HTML for all periods
  const periodPatterns = [
    { period: '1M', pattern: /1\s*(?:Month|M)[:\s]*([+-]?[\d,]+\.?\d*)%/i },
    { period: '3M', pattern: /3\s*(?:Month|M)[:\s]*([+-]?[\d,]+\.?\d*)%/i },
    { period: '6M', pattern: /6\s*(?:Month|M)[:\s]*([+-]?[\d,]+\.?\d*)%/i },
    { period: '1Y', pattern: /1\s*(?:Year|Y)[:\s]*([+-]?[\d,]+\.?\d*)%/i },
    { period: '3Y', pattern: /3\s*(?:Year|Y)[:\s]*([+-]?[\d,]+\.?\d*)%/i },
    { period: '5Y', pattern: /5\s*(?:Year|Y)[:\s]*([+-]?[\d,]+\.?\d*)%/i },
    { period: '10Y', pattern: /10\s*(?:Year|Y)[:\s]*([+-]?[\d,]+\.?\d*)%/i },
  ];
  
  periodPatterns.forEach(({ period, pattern }) => {
    if (!data[`returns${period}`]) {
      const match = html.match(pattern);
      if (match) {
        data[`returns${period}`] = parseFloat(match[1].replace(/[%,\s]/g, ''));
      }
    }
  });
}

/**
 * Extract SIP returns (3Y, 5Y, 10Y)
 */
function extractSIPReturns($: any, html: string, data: any): void {
  // Look for SIP returns section
  $('table tr').each((i: number, row: any) => {
    const $row = $(row);
    const text = $row.text();
    
    if (text.includes('SIP') || text.includes('XIRR')) {
      const cells = $row.find('td');
      ['3Y', '5Y', '10Y'].forEach(period => {
        if (text.includes(period)) {
          const returnText = cells.last().text() || cells.eq(1).text();
          const match = returnText.match(/([+-]?[\d,]+\.?\d*)%/);
          if (match) {
            data[`sipReturns${period}`] = parseFloat(match[1].replace(/[%,\s]/g, ''));
          }
        }
      });
    }
  });
}

/**
 * Extract risk ratios (Beta, Sharpe, Sortino, Alpha, Treynor, Information Ratio, Volatility, Maximum Drawdown)
 */
function extractRiskRatios($: any, html: string, data: any): void {
  // Look in risk analysis section or tables
  $('table tr, div:contains("Risk")').each((i: number, row: any) => {
    const $row = $(row);
    const text = $row.text();
    const cells = $row.find('td');
    
    const ratios = [
      { key: 'beta', patterns: ['Beta', 'Beta (3Y)'] },
      { key: 'sharpeRatio', patterns: ['Sharpe', 'Sharpe Ratio', 'Sharpe (3Y)'] },
      { key: 'sortinoRatio', patterns: ['Sortino', 'Sortino Ratio', 'Sortino (3Y)'] },
      { key: 'jensensAlpha', patterns: ['Alpha', "Jensen's Alpha", 'Jensen Alpha', 'Alpha (3Y)'] },
      { key: 'treynorRatio', patterns: ['Treynor', "Treynor's Ratio", 'Treynor Ratio', 'Treynor (3Y)'] },
      { key: 'informationRatio', patterns: ['Information Ratio', 'Information Ratio (3Y)'] },
      { key: 'volatility', patterns: ['Volatility', 'Standard Deviation', 'Std Dev', 'Volatility (3Y)'] },
      { key: 'maximumDrawdown', patterns: ['Maximum Drawdown', 'Max Drawdown', 'Maximum Drawdown (3Y)'] },
    ];
    
    ratios.forEach(({ key, patterns }) => {
      if (patterns.some(p => text.includes(p))) {
        const ratioText = cells.last().text() || cells.eq(1).text();
        const match = ratioText.match(/([+-]?[\d,]+\.?\d*)/);
        if (match) {
          data[key] = parseFloat(match[1].replace(/[,\s]/g, ''));
        }
      }
    });
  });
  
  // Also try regex patterns
  const regexPatterns = [
    { key: 'beta', pattern: /Beta[:\s]*\(?3Y\)?[:\s]*([+-]?[\d.]+)/i },
    { key: 'sharpeRatio', pattern: /Sharpe[:\s]*\(?3Y\)?[:\s]*([+-]?[\d.]+)/i },
    { key: 'sortinoRatio', pattern: /Sortino[:\s]*\(?3Y\)?[:\s]*([+-]?[\d.]+)/i },
    { key: 'jensensAlpha', pattern: /Alpha[:\s]*\(?3Y\)?[:\s]*([+-]?[\d.]+)/i },
    { key: 'treynorRatio', pattern: /Treynor[:\s]*\(?3Y\)?[:\s]*([+-]?[\d.]+)/i },
    { key: 'volatility', pattern: /Volatility[:\s]*\(?3Y\)?[:\s]*([\d.]+)%/i },
  ];
  
  regexPatterns.forEach(({ key, pattern }) => {
    if (!data[key]) {
      const match = html.match(pattern);
      if (match) {
        data[key] = parseFloat(match[1]);
      }
    }
  });
}

/**
 * Extract capture ratios (Upside, Downside)
 */
function extractCaptureRatios($: any, html: string, data: any): void {
  $('table tr').each((i: number, row: any) => {
    const $row = $(row);
    const text = $row.text();
    
    if (text.includes('Capture')) {
      const cells = $row.find('td');
      if (text.includes('Upside')) {
        const match = cells.last().text().match(/([\d.]+)/);
        if (match) {
          data.upsideCaptureRatio = parseFloat(match[1]);
        }
      }
      if (text.includes('Downside')) {
        const match = cells.last().text().match(/([\d.]+)/);
        if (match) {
          data.downsideCaptureRatio = parseFloat(match[1]);
        }
      }
    }
  });
}

/**
 * Extract allocations (Large Cap, Mid Cap, Small Cap, Top 10 Concentration, Turnover)
 */
function extractAllocations($: any, html: string, data: any): void {
  // Large/Mid/Small Cap allocations
  const allocationText = html;
  const largeCapMatch = allocationText.match(/Large Cap[:\s]*([\d.]+)%/i);
  const midCapMatch = allocationText.match(/Mid Cap[:\s]*([\d.]+)%/i);
  const smallCapMatch = allocationText.match(/Small Cap[:\s]*([\d.]+)%/i);
  
  if (largeCapMatch) data.largeCapAllocation = parseFloat(largeCapMatch[1]);
  if (midCapMatch) data.midCapAllocation = parseFloat(midCapMatch[1]);
  if (smallCapMatch) data.smallCapAllocation = parseFloat(smallCapMatch[1]);
  
  // Top 10 Holdings Concentration
  const top10Match = html.match(/Top\s*10[:\s]*(Holdings|Stock)[:\s]*([\d.]+)%/i);
  if (top10Match) {
    data.top10HoldingsConcentration = parseFloat(top10Match[2]);
  }
  
  // Turnover Ratio
  const turnoverMatch = html.match(/Turnover[:\s]*Ratio[:\s]*([\d.]+)%/i);
  if (turnoverMatch) {
    data.turnoverRatio = parseFloat(turnoverMatch[1]);
  }
}

/**
 * Extract sector allocations (Top 5 sectors)
 */
function extractSectorAllocations($: any, html: string, data: any): void {
  const sectors: Array<{ name: string; weight: number }> = [];
  
  // Method 1: Look for sector table (has "Sector" in header)
  $('table').each((_: any, table: any) => {
    const $table = $(table);
    const tableText = $table.text();
    
    // Check if this is a sector allocation table
    if (tableText.includes('Sector') && (tableText.includes('%') || tableText.includes('Total Holdings'))) {
      $table.find('tr').each((_: any, row: any) => {
        const $row = $(row);
        const cells = $row.find('td, th');
        
        // Skip header row
        const rowText = $row.text();
        if (rowText.includes('Sector') && rowText.includes('Value') && rowText.includes('%')) {
          return; // This is the header
        }
        
        if (cells.length >= 3 && sectors.length < 5) {
          // Try different column positions
          let sectorName = '';
          let sectorWeight = 0;
          
          // Column 0 or 1 usually has sector name
          for (let i = 0; i < Math.min(3, cells.length); i++) {
            const cellText = cells.eq(i).text().trim();
            // Check if it looks like a sector name (not a number, not empty, has letters)
            if (cellText && !/^[\d.%]+$/.test(cellText) && /[a-zA-Z]/.test(cellText) && cellText.length > 3) {
              sectorName = cellText;
              // Look for percentage in next cells
              for (let j = i + 1; j < cells.length; j++) {
                const weightText = cells.eq(j).text().trim();
                const weightMatch = weightText.match(/([\d.]+)%/);
                if (weightMatch) {
                  sectorWeight = parseFloat(weightMatch[1]);
                  break;
                }
              }
              break;
            }
          }
          
          if (sectorName && sectorWeight > 0) {
            sectors.push({ name: sectorName, weight: sectorWeight });
          }
        }
      });
    }
  });
  
  // Method 2: Look for sector rows in any table
  if (sectors.length === 0) {
    $('table tr').each((_: any, row: any) => {
      const $row = $(row);
      const cells = $row.find('td');
      const rowText = $row.text();
      
      // Skip if it's a header or doesn't look like data
      if (rowText.includes('Sector') && rowText.includes('Value') && rowText.includes('%')) {
        return;
      }
      
      if (cells.length >= 2 && sectors.length < 5) {
        const firstCell = cells.eq(0).text().trim();
        const secondCell = cells.eq(1).text().trim();
        
        // Check if first cell looks like sector name and second has percentage
        if (firstCell && /[a-zA-Z]/.test(firstCell) && firstCell.length > 3) {
          const percentMatch = secondCell.match(/([\d.]+)%/) || cells.eq(2).text().match(/([\d.]+)%/);
          if (percentMatch) {
            sectors.push({
              name: firstCell,
              weight: parseFloat(percentMatch[1]),
            });
          }
        }
      }
    });
  }
  
  if (sectors.length > 0) {
    // Sort by weight descending and take top 5
    sectors.sort((a, b) => b.weight - a.weight);
    data.topSectors = sectors.slice(0, 5);
  }
}

/**
 * Extract top holdings
 */
function extractTopHoldings($: any, html: string, data: any): void {
  const holdings: Array<{ name: string; weight: number }> = [];
  
  // Method 1: Look for stock holdings table (has "Stock Invested" or "% of Total Holdings")
  $('table').each((_: any, table: any) => {
    const $table = $(table);
    const tableText = $table.text();
    
    // Check if this is a stock holdings table
    if ((tableText.includes('Stock Invested') || tableText.includes('Stock') || tableText.includes('Holding')) && 
        (tableText.includes('% of Total Holdings') || tableText.includes('% of Total') || tableText.includes('%'))) {
      
      $table.find('tr').each((_: any, row: any) => {
        const $row = $(row);
        const cells = $row.find('td, th');
        const rowText = $row.text();
        
        // Skip header row
        if (rowText.includes('Stock Invested') || rowText.includes('Sector') || rowText.includes('% of Total')) {
          return;
        }
        
        if (cells.length >= 3 && holdings.length < 10) {
          // Find stock name (usually first column with company name)
          let stockName = '';
          let stockWeight = 0;
          
          // Look for company name (has letters, not just numbers/symbols)
          for (let i = 0; i < Math.min(3, cells.length); i++) {
            const cellText = cells.eq(i).text().trim();
            // Check if it looks like a company name
            if (cellText && /[a-zA-Z]/.test(cellText) && cellText.length > 3 && 
                !cellText.match(/^[\d.%]+$/) && !cellText.includes('Sector')) {
              stockName = cellText;
              // Look for percentage in remaining cells
              for (let j = i + 1; j < cells.length; j++) {
                const weightText = cells.eq(j).text().trim();
                const weightMatch = weightText.match(/([\d.]+)%/);
                if (weightMatch) {
                  stockWeight = parseFloat(weightMatch[1]);
                  break;
                }
              }
              break;
            }
          }
          
          if (stockName && stockWeight > 0) {
            holdings.push({ name: stockName, weight: stockWeight });
          }
        }
      });
    }
  });
  
  // Method 2: Fallback - look for any table with holdings
  if (holdings.length === 0) {
    $('table:contains("Holding"), table:contains("Stock")').find('tr').each((i: number, row: any) => {
      const $row = $(row);
      const cells = $row.find('td');
      const rowText = $row.text();
      
      // Skip header
      if (rowText.includes('Holding') || rowText.includes('Stock') || rowText.includes('Sector')) {
        return;
      }
      
      if (cells.length >= 2 && holdings.length < 10) {
        const name = cells.eq(0).text().trim();
        // Look for percentage in any cell
        let weight = 0;
        cells.each((_: any, cell: any) => {
          const cellText = $(cell).text().trim();
          const weightMatch = cellText.match(/([\d.]+)%/);
          if (weightMatch && parseFloat(weightMatch[1]) > 0.1) {
            weight = parseFloat(weightMatch[1]);
          }
        });
        
        if (name && weight > 0 && /[a-zA-Z]/.test(name)) {
          holdings.push({ name, weight });
        }
      }
    });
  }
  
  if (holdings.length > 0) {
    // Sort by weight descending and take top 10
    holdings.sort((a, b) => b.weight - a.weight);
    data.topHoldings = holdings.slice(0, 10);
    
    // Also calculate Top 10 concentration if not already set
    if (!data.top10HoldingsConcentration) {
      data.top10HoldingsConcentration = holdings.slice(0, 10).reduce((sum, h) => sum + h.weight, 0);
    }
  }
}

/**
 * Extract additional info (Fund Manager, Launch Date, AUM, Expense Ratio, Exit Load, Benchmark, etc.)
 */
function extractAdditionalInfo($: any, html: string, data: any): void {
  // Fund Manager - try multiple methods
  if (!data.fundManager) {
    // Method 1: From <li><strong>Fund manager(s)</strong>
    const managerLi = $('li:contains("Fund manager"), li:contains("Fund Manager")').first();
    if (managerLi.length > 0) {
      const managerLinks = managerLi.find('a');
      if (managerLinks.length > 0) {
        const managers = managerLinks.map((_: any, el: any) => $(el).text().trim()).get();
        data.fundManager = managers.join(', ');
      } else {
        const managerText = managerLi.text().replace(/Fund manager[^:]*:?\s*/i, '').trim();
        if (managerText && managerText.length < 200) {
          data.fundManager = managerText;
        }
      }
    }
    
    // Method 2: From table cells
    if (!data.fundManager) {
      const managerCell = $('td:contains("Fund Manager"), th:contains("Fund Manager")');
      if (managerCell.length > 0) {
        const managerText = managerCell.next().text().trim() || managerCell.parent().find('td').eq(1).text().trim();
        if (managerText && managerText.length < 200) {
          data.fundManager = managerText;
        }
      }
    }
    
    // Method 3: Regex fallback
    if (!data.fundManager) {
      const managerMatch = html.match(/Fund\s+manager[^<]*?([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/i);
      if (managerMatch) {
        data.fundManager = managerMatch[1].trim();
      }
    }
  }
  
  // Launch Date
  if (!data.launchDate) {
    // Method 1: From <li><span><strong>Launch date</strong> – 24-May-2013</span></li>
    const launchLi = $('li:contains("Launch date"), li:contains("Launch Date")').first();
    if (launchLi.length > 0) {
      const launchText = launchLi.text();
      // Match patterns like "Launch date – 24-May-2013" or "Launch date: 24-May-2013"
      const dateMatch = launchText.match(/Launch\s+date[^0-9]*(\d{1,2}[-\/]\w+[-\/]\d{2,4}|\d{4}[-\/]\d{1,2}[-\/]\d{1,2}|\d{1,2}\s+\w+\s+\d{4})/i);
      if (dateMatch) {
        data.launchDate = dateMatch[1];
      } else {
        // Try extracting just the date part after "Launch date"
        const afterLaunch = launchText.replace(/Launch\s+date[^0-9]*/i, '').trim();
        const dateMatch2 = afterLaunch.match(/(\d{1,2}[-\/]\w+[-\/]\d{2,4}|\d{4}[-\/]\d{1,2}[-\/]\d{1,2}|\d{1,2}\s+\w+\s+\d{4})/);
        if (dateMatch2) {
          data.launchDate = dateMatch2[1];
        }
      }
    }
    
    // Method 2: From table cells
    if (!data.launchDate) {
      $('table tr').each((_: any, row: any) => {
        const $row = $(row);
        const text = $row.text();
        if (text.includes('Launch date') || text.includes('Launch Date')) {
          const cells = $row.find('td');
          const dateCell = cells.last().text().trim() || cells.eq(1).text().trim();
          const dateMatch = dateCell.match(/(\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4})|(\d{4}[-\/]\d{1,2}[-\/]\d{1,2})|(\d{1,2}\s+\w+\s+\d{4})/);
          if (dateMatch) {
            data.launchDate = dateMatch[0];
            return false; // Break
          }
        }
      });
    }
    
    // Method 3: Regex fallback
    if (!data.launchDate) {
      const launchMatch = html.match(/Launch\s+date[:\s]*(\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4}|\d{4}[-\/]\d{1,2}[-\/]\d{1,2}|\d{1,2}\s+\w+\s+\d{4})/i);
      if (launchMatch) {
        data.launchDate = launchMatch[1];
      }
    }
  }
  
  // Expense Ratio - if not already extracted
  if (!data.expenseRatio) {
    const expenseLi = $('li:contains("Expense ratio"), li:contains("Expense Ratio")').first();
    if (expenseLi.length > 0) {
      const expenseText = expenseLi.text();
      const expenseMatch = expenseText.match(/([\d.]+)%/);
      if (expenseMatch) {
        data.expenseRatio = parseFloat(expenseMatch[1]);
      }
    }
  }
  
  // Benchmark - if not already extracted
  if (!data.benchmark) {
    const benchmarkLi = $('li:contains("Benchmark")').first();
    if (benchmarkLi.length > 0) {
      const benchmarkText = benchmarkLi.text().replace(/Benchmark[^:]*:?\s*/i, '').trim();
      if (benchmarkText && benchmarkText.length < 100) {
        data.benchmark = benchmarkText;
      }
    }
  }
  
  // Exit Load
  if (!data.exitLoad) {
    // Method 1: From table cells
    $('table tr').each((_: any, row: any) => {
      const $row = $(row);
      const text = $row.text();
      if (text.includes('Exit Load') || text.includes('Exit load')) {
        const cells = $row.find('td');
        const exitLoadCell = cells.last().text().trim() || cells.eq(1).text().trim();
        const exitLoadMatch = exitLoadCell.match(/([\d.]+)%/);
        if (exitLoadMatch) {
          data.exitLoad = parseFloat(exitLoadMatch[1]);
          return false; // Break
        }
      }
    });
    
    // Method 2: From list items
    if (!data.exitLoad) {
      const exitLoadLi = $('li:contains("Exit Load"), li:contains("Exit load")').first();
      if (exitLoadLi.length > 0) {
        const exitLoadText = exitLoadLi.text();
        const exitLoadMatch = exitLoadText.match(/([\d.]+)%/);
        if (exitLoadMatch) {
          data.exitLoad = parseFloat(exitLoadMatch[1]);
        }
      }
    }
    
    // Method 3: Look for exit load section
    if (!data.exitLoad) {
      const exitLoadSection = $('h2:contains("Exit Load"), h3:contains("Exit Load")').next('p, div');
      if (exitLoadSection.length > 0) {
        const exitLoadText = exitLoadSection.text();
        const exitLoadMatch = exitLoadText.match(/([\d.]+)%/);
        if (exitLoadMatch) {
          data.exitLoad = parseFloat(exitLoadMatch[1]);
        }
      }
    }
    
    // Method 4: Regex fallback
    if (!data.exitLoad) {
      const exitLoadMatch = html.match(/Exit\s+Load[:\s]*([\d.]+)%/i);
      if (exitLoadMatch) {
        data.exitLoad = parseFloat(exitLoadMatch[1]);
      }
    }
  }
  
  // AUM - if not already extracted, try from Asset Monitor table
  if (!data.aum) {
    const aumTable = $('table:contains("Total AUM"), table:contains("AUM")');
    if (aumTable.length > 0) {
      aumTable.find('tr').each((_: any, row: any) => {
        const $row = $(row);
        const cells = $row.find('td, th');
        const rowText = $row.text();
        
        if (rowText.includes('AUM') && cells.length >= 2) {
          const aumText = cells.eq(1).text().trim();
          const aumMatch = aumText.match(/([\d,]+\.?\d*)/);
          if (aumMatch) {
            const aumValue = parseFloat(aumMatch[1].replace(/,/g, ''));
            if (aumValue > 0) {
              data.aum = aumValue;
              return false; // Break
            }
          }
        }
      });
    }
  }
  
  // Minimum SIP Amount
  if (!data.minimumSIPAmount) {
    // Method 1: From list items with structure: <li><span><strong>Min SIP amount</strong> - ₹500</span></li>
    const minSipLi = $('li:contains("Min SIP"), li:contains("Minimum SIP"), li:contains("SIP amount")').first();
    if (minSipLi.length > 0) {
      const minSipText = minSipLi.text();
      // Try to find amount after rupee symbol or dash
      const sipMatch = minSipText.match(/[₹\-–]\s*([\d,]+)|Min\s+SIP[^0-9]*([\d,]+)/i);
      if (sipMatch) {
        const amount = parseFloat((sipMatch[1] || sipMatch[2]).replace(/,/g, ''));
        if (!isNaN(amount) && amount >= 100 && amount <= 10000) {
          data.minimumSIPAmount = amount;
        }
      }
    }
    
    // Method 2: From table cells
    if (!data.minimumSIPAmount) {
      $('table tr').each((_: any, row: any) => {
        const $row = $(row);
        const text = $row.text();
        if ((text.includes('Min SIP') || text.includes('Minimum SIP') || text.includes('SIP Amount')) && !data.minimumSIPAmount) {
          const cells = $row.find('td');
          const sipCell = cells.last().text().trim() || cells.eq(1).text().trim();
          const sipMatch = sipCell.match(/₹?\s*([\d,]+)/);
          if (sipMatch) {
            const amount = parseFloat(sipMatch[1].replace(/,/g, ''));
            if (!isNaN(amount) && amount >= 100 && amount <= 10000) {
              data.minimumSIPAmount = amount;
              return false; // Break
            }
          }
        }
      });
    }
    
    // Method 3: Try from meta description or page text
    if (!data.minimumSIPAmount || isNaN(data.minimumSIPAmount)) {
      // Try from meta description
      const metaDesc = $('meta[name="description"]').attr('content') || '';
      if (metaDesc.includes('Minimum SIP') || metaDesc.includes('SIP investment')) {
        const sipMatch = metaDesc.match(/(?:Minimum\s+)?SIP[^0-9]*([\d,]+)/i);
        if (sipMatch) {
          const amount = parseFloat(sipMatch[1].replace(/,/g, ''));
          if (!isNaN(amount) && amount >= 100 && amount <= 10000) {
            data.minimumSIPAmount = amount;
          }
        }
      }
    }
    
    // Method 4: Regex fallback in full HTML
    if (!data.minimumSIPAmount) {
      const sipMatch = html.match(/(?:Min|Minimum)\s+SIP[:\s]*₹?\s*([\d,]+)/i);
      if (sipMatch) {
        data.minimumSIPAmount = parseFloat(sipMatch[1].replace(/,/g, ''));
      }
    }
    
    // Method 5: Try common values (500, 1000, 2000)
    if (!data.minimumSIPAmount || isNaN(data.minimumSIPAmount)) {
      // If page mentions SIP but no amount found, try to find any amount near "SIP"
      const sipContext = html.match(/SIP[^<]{0,100}([\d,]+)/i);
      if (sipContext) {
        const amount = parseFloat(sipContext[1].replace(/,/g, ''));
        if (!isNaN(amount) && amount >= 100 && amount <= 10000) {
          data.minimumSIPAmount = amount;
        }
      }
    }
    
    // Clean up NaN values
    if (data.minimumSIPAmount && isNaN(data.minimumSIPAmount)) {
      delete data.minimumSIPAmount;
    }
  }
  
  // Minimum Investment Amount
  if (!data.minimumInvestmentAmount) {
    // Method 1: From list items with structure: <li><span><strong>Min investment amount</strong> - ₹5000</span></li>
    const minInvLi = $('li:contains("Min investment"), li:contains("Minimum investment"), li:contains("investment amount")').first();
    if (minInvLi.length > 0) {
      const minInvText = minInvLi.text();
      // Try to find amount after rupee symbol or dash, or "one time" or "first time"
      const invMatch = minInvText.match(/[₹\-–]\s*([\d,]+)|Min\s+investment[^0-9]*([\d,]+)|one\s+time[^0-9]*([\d,]+)/i);
      if (invMatch) {
        const amount = parseFloat((invMatch[1] || invMatch[2] || invMatch[3]).replace(/,/g, ''));
        if (!isNaN(amount) && amount >= 500 && amount <= 100000) {
          data.minimumInvestmentAmount = amount;
        }
      }
    }
    
    // Method 2: From table cells
    if (!data.minimumInvestmentAmount) {
      $('table tr').each((_: any, row: any) => {
        const $row = $(row);
        const text = $row.text();
        if ((text.includes('Min investment') || text.includes('Minimum investment') || text.includes('Lump Sum')) && !data.minimumInvestmentAmount) {
          const cells = $row.find('td');
          const invCell = cells.last().text().trim() || cells.eq(1).text().trim();
          const invMatch = invCell.match(/₹?\s*([\d,]+)/);
          if (invMatch) {
            const amount = parseFloat(invMatch[1].replace(/,/g, ''));
            if (!isNaN(amount) && amount >= 500 && amount <= 100000) {
              data.minimumInvestmentAmount = amount;
              return false; // Break
            }
          }
        }
      });
    }
    
    // Method 3: Try from meta description or page text
    if (!data.minimumInvestmentAmount || isNaN(data.minimumInvestmentAmount)) {
      // Try from meta description
      const metaDesc = $('meta[name="description"]').attr('content') || '';
      if (metaDesc.includes('investment')) {
        const invMatch = metaDesc.match(/investment[^0-9]*([\d,]+)/i);
        if (invMatch) {
          const amount = parseFloat(invMatch[1].replace(/,/g, ''));
          if (!isNaN(amount) && amount >= 100 && amount <= 100000) {
            data.minimumInvestmentAmount = amount;
          }
        }
      }
      
      // Try from page text - look for "Minimum investment" or "Lump sum"
      if (!data.minimumInvestmentAmount || isNaN(data.minimumInvestmentAmount)) {
        const invText = html.match(/(?:Min|Minimum)[^0-9]{0,50}investment[^0-9]{0,50}(\d{1,5})/i) ||
                       html.match(/Lump\s+sum[^0-9]{0,50}(\d{1,5})/i);
        if (invText) {
          const amount = parseFloat(invText[1]);
          if (!isNaN(amount) && amount >= 500 && amount <= 100000) {
            data.minimumInvestmentAmount = amount;
          }
        }
      }
    }
    
    // Method 4: Regex fallback in full HTML
    if (!data.minimumInvestmentAmount) {
      const invMatch = html.match(/(?:Min|Minimum)\s+investment[:\s]*₹?\s*([\d,]+)/i);
      if (invMatch) {
        data.minimumInvestmentAmount = parseFloat(invMatch[1].replace(/,/g, ''));
      }
    }
    
    // Method 5: Try common values (1000, 5000, 10000)
    if (!data.minimumInvestmentAmount || isNaN(data.minimumInvestmentAmount)) {
      // If page mentions investment but no amount found, try to find any amount near "investment"
      const invContext = html.match(/investment[^<]{0,100}([\d,]+)/i);
      if (invContext) {
        const amount = parseFloat(invContext[1].replace(/,/g, ''));
        if (!isNaN(amount) && amount >= 500 && amount <= 100000) {
          data.minimumInvestmentAmount = amount;
        }
      }
    }
    
    // Clean up NaN values
    if (data.minimumInvestmentAmount && isNaN(data.minimumInvestmentAmount)) {
      delete data.minimumInvestmentAmount;
    }
  }
  
  // Fund Type (Open Ended, Close Ended, etc.)
  const typeLi = $('li:contains("Type :"), li:contains("Type:")').first();
  if (typeLi.length > 0) {
    const typeText = typeLi.text();
    if (typeText.includes('Open Ended')) {
      data.fundType = 'Open Ended';
    } else if (typeText.includes('Close Ended')) {
      data.fundType = 'Close Ended';
    }
  }
  
  // ISIN Code
  const isinInput = $('input[name="isin"], input[id="isin"]');
  if (isinInput.length > 0) {
    const isinValue = isinInput.attr('value');
    if (isinValue) {
      data.isin = isinValue;
    }
  }
  
  // Share of Category AUM - from Asset Monitor table
  if (!data.shareOfCategoryAUM) {
    const shareCell = $('th:contains("% of Assets"), td:contains("% of Assets")');
    if (shareCell.length > 0) {
      const shareText = shareCell.next().text().trim() || shareCell.parent().find('td').last().text().trim();
      const shareMatch = shareText.match(/([\d.]+)%/);
      if (shareMatch) {
        data.shareOfCategoryAUM = parseFloat(shareMatch[1]);
      }
    }
  }
}


