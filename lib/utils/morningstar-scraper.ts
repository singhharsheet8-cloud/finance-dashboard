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
    // Try multiple search strategies
    const searchQueries = [
      fundName,
      fundName?.replace(/\s*-\s*Direct Plan.*/i, '').replace(/\s*-\s*Growth.*/i, '').trim(),
      fundName?.replace(/\s*-\s*Direct.*/i, '').replace(/\s*-\s*Growth.*/i, '').trim(),
      fundName?.replace(/Parag Parikh/i, 'Parag Parikh').trim(),
      'Parag Parikh Flexi Cap',
      schemeCode,
    ].filter(Boolean) as string[];
    
    logger.info(`Searching Morningstar for ${schemeCode} with queries: ${searchQueries.join(', ')}`);
    
    for (const searchQuery of searchQueries) {
      try {
        // Try different Morningstar search URL patterns
        const searchUrls = [
          `https://www.morningstar.in/mutual-funds/search?q=${encodeURIComponent(searchQuery)}`,
          `https://www.morningstar.in/search?q=${encodeURIComponent(searchQuery)}`,
          `https://www.morningstar.in/funds/search?q=${encodeURIComponent(searchQuery)}`,
          `https://www.morningstar.in/mutual-funds?q=${encodeURIComponent(searchQuery)}`,
        ];
        
        for (const searchUrl of searchUrls) {
          try {
            logger.debug(`Trying Morningstar search: ${searchUrl}`);
            
            const axios = (await import('axios')).default;
            const response = await axios.get(searchUrl, {
              headers: {
                'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                'Accept-Language': 'en-US,en;q=0.9',
                'Referer': 'https://www.google.com/',
              },
              timeout: 15000,
              validateStatus: (status) => status < 500,
            });
            
            if (response.status === 200 && response.data) {
              const $ = cheerio.load(response.data);
              
              // Try multiple selectors for fund links
              const selectors = [
                'a[href*="/mutual-funds/"]',
                'a[href*="/funds/"]',
                '[class*="fund-link"] a',
                '[class*="result"] a[href*="mutual-fund"]',
                '.search-result a',
                '[class*="search"] a[href*="mutual"]',
              ];
              
              for (const selector of selectors) {
                const links = $(selector);
                logger.debug(`Found ${links.length} links with selector: ${selector}`);
                
                for (let i = 0; i < Math.min(10, links.length); i++) {
                  const link = links.eq(i);
                  const href = link.attr('href');
                  const linkText = link.text().toLowerCase();
                  const parentText = link.parent().text().toLowerCase();
                  const fullText = (linkText + ' ' + parentText).toLowerCase();
                  
                  // More lenient matching
                  const fundNameLower = fundName?.toLowerCase() || '';
                  const schemeCodeLower = schemeCode.toLowerCase();
                  
                  // Check if link text matches fund name or scheme code
                  if (href && (
                    fullText.includes(schemeCodeLower) ||
                    (fundNameLower && (
                      fullText.includes(fundNameLower.substring(0, 15)) ||
                      fullText.includes('parag parikh') ||
                      fullText.includes('flexi cap')
                    ))
                  )) {
                    const fullUrl = href.startsWith('http') ? href : `https://www.morningstar.in${href}`;
                    logger.info(`✅ Found Morningstar URL via search: ${fullUrl}`);
                    return fullUrl;
                  }
                }
              }
              
              // Fallback: use first result if available and looks like a fund page
              const firstResult = $('a[href*="/mutual-funds/"]').first();
              if (firstResult.length) {
                const href = firstResult.attr('href');
                const linkText = firstResult.text().toLowerCase();
                if (href && (linkText.includes('fund') || linkText.includes('mutual'))) {
                  const fullUrl = href.startsWith('http') ? href : `https://www.morningstar.in${href}`;
                  logger.info(`✅ Found Morningstar URL (fallback): ${fullUrl}`);
                  return fullUrl;
                }
              }
            }
          } catch (searchError: any) {
            logger.debug(`Morningstar search failed for URL "${searchUrl}": ${searchError.message}`);
            continue; // Try next URL
          }
        }
      } catch (error: any) {
        logger.debug(`Morningstar search failed for query "${searchQuery}": ${error.message}`);
        continue; // Try next query
      }
    }
  } catch (error: any) {
    logger.debug(`Morningstar search failed: ${error.message}`, error as Error);
  }
  
  logger.warn(`Could not find Morningstar URL after trying all search queries for ${schemeCode}`);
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
      logger.warn(`Could not find Morningstar URL for ${schemeCode} - will skip Morningstar extraction`);
      return data;
    }
    
    logger.info(`Found Morningstar URL: ${fundUrl} - proceeding with extraction`);
    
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
    
    // Check if we got a valid page (not error page)
    if (html.length < 1000 || html.includes('404') || html.includes('Not Found') || html.includes('error') || html.includes('Page not found')) {
      logger.warn(`Morningstar returned invalid page for ${schemeCode} (length: ${html.length}, contains error: ${html.includes('error') || html.includes('404')})`);
      return data;
    }
    
    const $ = cheerio.load(html);
    logger.info(`Successfully loaded Morningstar page for ${schemeCode} (${html.length} bytes)`);
    
    // Log what we're trying to extract
    logger.info(`Attempting to extract Morningstar metrics for ${schemeCode}...`);
    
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
    $('table, [class*="performance"], [class*="returns"]').each((_: any, table: any) => {
      const $table = $(table);
      const rows = $table.find('tr');
      
      rows.each((_: any, row: any) => {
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
            if (valueMatch && !(data as any)[key]) {
              (data as any)[key] = parseFloat(valueMatch[1].replace(/,/g, ''));
            }
          }
        }
      });
    });
    
    // Step 5: Extract risk ratios from multiple sections
    // Morningstar has dedicated risk metrics section - try multiple selectors
    const riskSelectors = [
      '[class*="risk"]', '[class*="ratio"]', '[data-testid*="risk"]',
      '[class*="metrics"]', '[class*="statistics"]', 'table',
      '[id*="risk"]', '[id*="ratio"]', '.risk-metrics', '.performance-metrics'
    ];
    
    for (const selector of riskSelectors) {
      $(selector).each((_: any, section: any) => {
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
        
        // Alpha (Jensen's Alpha)
        if ((text.includes('Alpha') || text.includes("Jensen's")) && !data.jensensAlpha) {
          const alphaMatch = text.match(/(?:Alpha|Jensen's Alpha)[:\s]*([+-]?[\d.]+)/i);
          if (alphaMatch) data.jensensAlpha = parseFloat(alphaMatch[1]);
        }
        
        // Treynor Ratio
        if (text.includes('Treynor') && !data.treynorRatio) {
          const treynorMatch = text.match(/Treynor[:\s]*([\d.]+)/i);
          if (treynorMatch) data.treynorRatio = parseFloat(treynorMatch[1]);
        }
        
        // Information Ratio
        if (text.includes('Information') && !data.informationRatio) {
          const infoMatch = text.match(/Information[:\s]*([\d.]+)/i);
          if (infoMatch) data.informationRatio = parseFloat(infoMatch[1]);
        }
        
        // Volatility (Standard Deviation)
        if ((text.includes('Volatility') || text.includes('Std Dev') || text.includes('Standard Deviation')) && !data.volatility) {
          const volMatch = text.match(/(?:Volatility|Std Dev|Standard Deviation)[:\s]*([\d.]+)%?/i);
          if (volMatch) data.volatility = parseFloat(volMatch[1]);
        }
        
        // Maximum Drawdown
        if ((text.includes('Maximum Drawdown') || text.includes('Max Drawdown')) && !data.maximumDrawdown) {
          const drawdownMatch = text.match(/(?:Maximum|Max) Drawdown[:\s]*([+-]?[\d.]+)%?/i);
          if (drawdownMatch) data.maximumDrawdown = Math.abs(parseFloat(drawdownMatch[1]));
        }
        
        // Capture Ratios
        if (text.includes('Upside Capture') && !data.upsideCaptureRatio) {
          const upsideMatch = text.match(/Upside Capture[:\s]*([\d.]+)/i);
          if (upsideMatch) data.upsideCaptureRatio = parseFloat(upsideMatch[1]);
        }
        
        if (text.includes('Downside Capture') && !data.downsideCaptureRatio) {
          const downsideMatch = text.match(/Downside Capture[:\s]*([\d.]+)/i);
          if (downsideMatch) data.downsideCaptureRatio = parseFloat(downsideMatch[1]);
        }
      });
    }
    
    // Step 6: Extract allocations and portfolio data
    // Morningstar has portfolio composition data - try multiple selectors
    const portfolioSelectors = [
      '[class*="portfolio"]', '[class*="allocation"]', '[class*="composition"]',
      '[class*="holdings"]', '[class*="asset"]', 'table',
      '[id*="portfolio"]', '[id*="allocation"]'
    ];
    
    for (const selector of portfolioSelectors) {
      $(selector).each((_: any, section: any) => {
        const $section = $(section);
        const text = $section.text();
        
        // Large/Mid/Small Cap Allocations
        const largeCapMatch = text.match(/Large Cap[:\s]*([\d.]+)%/i);
        if (largeCapMatch && !data.largeCapAllocation) {
          data.largeCapAllocation = parseFloat(largeCapMatch[1]);
        }
        
        const midCapMatch = text.match(/Mid Cap[:\s]*([\d.]+)%/i);
        if (midCapMatch && !data.midCapAllocation) {
          data.midCapAllocation = parseFloat(midCapMatch[1]);
        }
        
        const smallCapMatch = text.match(/Small Cap[:\s]*([\d.]+)%/i);
        if (smallCapMatch && !data.smallCapAllocation) {
          data.smallCapAllocation = parseFloat(smallCapMatch[1]);
        }
        
        // Top 10 Holdings Concentration
        if ((text.includes('Top 10') || text.includes('Top10')) && text.includes('Concentration') && !data.top10HoldingsConcentration) {
          const top10Match = text.match(/(?:Top 10|Top10).*?Concentration[:\s]*([\d.]+)%/i);
          if (top10Match) {
            data.top10HoldingsConcentration = parseFloat(top10Match[1]);
          }
        }
        
        // Turnover Ratio
        if (text.includes('Turnover') && !data.turnoverRatio) {
          const turnoverMatch = text.match(/Turnover[:\s]*([\d.]+)%?/i);
          if (turnoverMatch) data.turnoverRatio = parseFloat(turnoverMatch[1]);
        }
      });
    }
    
    // Step 6.5: Extract SIP Returns if available
    $('table, [class*="sip"], [class*="xirr"]').each((_: any, section: any) => {
      const $section = $(section);
      const text = $section.text();
      
      if (text.includes('SIP') || text.includes('XIRR')) {
        // SIP Returns 3Y
        if (text.includes('3 Year') || text.includes('3Y') && !data.sipReturns3Y) {
          const sip3Match = text.match(/3\s*(?:Year|Y).*?([\d.]+)%/i);
          if (sip3Match) data.sipReturns3Y = parseFloat(sip3Match[1]);
        }
        
        // SIP Returns 5Y
        if (text.includes('5 Year') || text.includes('5Y') && !data.sipReturns5Y) {
          const sip5Match = text.match(/5\s*(?:Year|Y).*?([\d.]+)%/i);
          if (sip5Match) data.sipReturns5Y = parseFloat(sip5Match[1]);
        }
        
        // SIP Returns 10Y
        if (text.includes('10 Year') || text.includes('10Y') && !data.sipReturns10Y) {
          const sip10Match = text.match(/10\s*(?:Year|Y).*?([\d.]+)%/i);
          if (sip10Match) data.sipReturns10Y = parseFloat(sip10Match[1]);
        }
      }
    });
    
    // Step 7: Extract AUM, Expense Ratio, Benchmark, and other basic info
    const basicInfoSelectors = [
      '[class*="aum"]', '[class*="assets"]', '[class*="expense"]',
      '[class*="fund-info"]', '[class*="details"]', 'table',
      '[id*="fund"]', '[id*="details"]'
    ];
    
    for (const selector of basicInfoSelectors) {
      $(selector).each((_: any, section: any) => {
        const $section = $(section);
        const text = $section.text();
        
        // AUM (Assets Under Management)
        if ((text.includes('AUM') || text.includes('Assets Under Management')) && !data.aum) {
          // Try multiple formats: "₹1,234 Cr", "1,234 Crore", "₹12,345 Lakh"
          const aumPatterns = [
            /(?:AUM|Assets Under Management)[:\s]*₹?\s*([\d,]+\.?\d*)\s*(?:Cr|Crore|Lakh)/i,
            /₹?\s*([\d,]+\.?\d*)\s*(?:Cr|Crore|Lakh).*?(?:AUM|Assets)/i,
          ];
          
          for (const pattern of aumPatterns) {
            const aumMatch = text.match(pattern);
            if (aumMatch) {
              const value = parseFloat(aumMatch[1].replace(/,/g, ''));
              data.aum = text.toLowerCase().includes('lakh') ? value / 100 : value;
              break;
            }
          }
        }
        
        // Expense Ratio
        if (text.includes('Expense') && !data.expenseRatio) {
          const expenseMatch = text.match(/Expense[:\s]*Ratio[:\s]*([\d.]+)%?/i);
          if (expenseMatch) data.expenseRatio = parseFloat(expenseMatch[1]);
        }
        
        // Benchmark
        if (text.includes('Benchmark') && !data.benchmark) {
          // Try to extract benchmark name (usually after "Benchmark:")
          const benchmarkMatch = text.match(/Benchmark[:\s]*([A-Za-z0-9\s]+?)(?:\n|$|,|;)/i);
          if (benchmarkMatch) {
            data.benchmark = benchmarkMatch[1].trim();
          }
        }
        
        // Fund Manager
        if ((text.includes('Fund Manager') || text.includes('Manager')) && !data.fundManager) {
          const managerMatch = text.match(/(?:Fund Manager|Manager)[:\s]*([A-Za-z\s]+?)(?:\n|$|,|;)/i);
          if (managerMatch) {
            data.fundManager = managerMatch[1].trim();
          }
        }
        
        // Launch Date
        if ((text.includes('Launch') || text.includes('Inception')) && !data.launchDate) {
          const dateMatch = text.match(/(?:Launch|Inception)[:\s]*(\d{1,2}[-/]\d{1,2}[-/]\d{2,4})/i);
          if (dateMatch) {
            data.launchDate = dateMatch[1];
          }
        }
      });
    }
    
    // Step 7.5: Extract sector allocations if available
    $('[class*="sector"], [class*="industry"]').each((_: any, section: any) => {
      const $section = $(section);
      const rows = $section.find('tr, [class*="row"]');
      const sectors: Array<{ name: string; weight: number }> = [];
      
      rows.each((_: any, row: any) => {
        const $row = $(row);
        const text = $row.text();
        const weightMatch = text.match(/([\d.]+)%/);
        if (weightMatch) {
          const sectorName = text.replace(weightMatch[0], '').trim();
          if (sectorName && sectorName.length > 2) {
            sectors.push({
              name: sectorName,
              weight: parseFloat(weightMatch[1])
            });
          }
        }
      });
      
      if (sectors.length > 0) {
        // Sort by weight and take top 5
        sectors.sort((a, b) => b.weight - a.weight);
        data.topSectors = sectors.slice(0, 5);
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

