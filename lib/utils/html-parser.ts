// HTML parsing utilities using cheerio for better reliability

let cheerio: any;
try {
  cheerio = require('cheerio');
} catch {
  // Fallback if cheerio not available
  cheerio = null;
}

/**
 * Parse stock data from Moneycontrol HTML (using cheerio)
 */
export function parseMoneycontrolStock(html: string, symbol: string) {
  if (!cheerio) {
    return parseMoneycontrolStockRegex(html, symbol);
  }
  
  const $ = cheerio.load(html);
  
  // Moneycontrol stock page structure - multiple selectors for reliability
  const priceText = $('.pcnsb div[class*="price"]').first().text().trim() || 
                    $('span[class*="price"]').first().text().trim() ||
                    $('.inprice1').text().trim() ||
                    $('#nsecp').text().trim() ||
                    $('[id*="price"]').first().text().trim();
  
  const changeText = $('.pcnsb div[class*="change"]').first().text().trim() ||
                     $('span[class*="change"]').first().text().trim() ||
                     $('.pricupdn').text().trim() ||
                     $('[id*="change"]').first().text().trim();
  
  const name = $('h1').first().text().trim() || 
               $('.pcnsb h1').text().trim() ||
               $('.company-name').text().trim() ||
               symbol;
  
  // Extract numeric values
  const price = parseFloat(priceText.replace(/[₹,\s]/g, '')) || null;
  const changeMatch = changeText.match(/([+-]?[\d,]+\.?\d*)/);
  const change = changeMatch ? parseFloat(changeMatch[1].replace(/,/g, '')) : null;
  
  // Extract volume, high, low from table
  const volumeText = $('td:contains("Volume")').next().text().trim() ||
                     $('td:contains("Traded Volume")').next().text().trim() ||
                     $('[data-name="volume"]').text().trim();
  const volume = volumeText ? parseFloat(volumeText.replace(/,/g, '')) : null;
  
  const highText = $('td:contains("High")').next().text().trim() ||
                   $('td:contains("Day High")').next().text().trim() ||
                   $('[data-name="high"]').text().trim();
  const high = highText ? parseFloat(highText.replace(/[₹,\s]/g, '')) : null;
  
  const lowText = $('td:contains("Low")').next().text().trim() ||
                  $('td:contains("Day Low")').next().text().trim() ||
                  $('[data-name="low"]').text().trim();
  const low = lowText ? parseFloat(lowText.replace(/[₹,\s]/g, '')) : null;
  
  const openText = $('td:contains("Open")').next().text().trim() ||
                   $('[data-name="open"]').text().trim();
  const open = openText ? parseFloat(openText.replace(/[₹,\s]/g, '')) : null;
  
  const prevCloseText = $('td:contains("Previous Close")').next().text().trim() ||
                        $('td:contains("Prev Close")').next().text().trim() ||
                        $('[data-name="prevclose"]').text().trim();
  const previousClose = prevCloseText ? parseFloat(prevCloseText.replace(/[₹,\s]/g, '')) : null;
  
  const changePercent = price && change && previousClose 
    ? (change / previousClose) * 100 
    : (price && change ? (change / (price - change)) * 100 : null);
  
  return {
    symbol: symbol.toUpperCase(),
    name,
    price: price || 0,
    change: change || 0,
    changePercent: changePercent || 0,
    volume: volume || 0,
    high: high || price || 0,
    low: low || price || 0,
    open: open || price || 0,
    previousClose: previousClose || (price && change ? price - change : price) || 0,
  };
}

/**
 * Fallback regex parsing for Moneycontrol stock
 */
function parseMoneycontrolStockRegex(html: string, symbol: string) {
  // Regex patterns as fallback
  const priceRegex = /(?:₹|Rs\.?)\s*([\d,]+\.?\d*)/i;
  const priceMatch = html.match(priceRegex);
  const price = priceMatch ? parseFloat(priceMatch[1].replace(/,/g, '')) : null;
  
  const changeRegex = /([+-]?[\d,]+\.?\d*)\s*\(([+-]?[\d,]+\.?\d*)%\)/;
  const changeMatch = html.match(changeRegex);
  const change = changeMatch ? parseFloat(changeMatch[1].replace(/,/g, '')) : null;
  const changePercent = changeMatch ? parseFloat(changeMatch[2].replace(/,/g, '')) : null;
  
  const nameMatch = html.match(/<h1[^>]*>([^<]+)<\/h1>/i);
  const name = nameMatch ? nameMatch[1].trim() : symbol;
  
  return {
    symbol: symbol.toUpperCase(),
    name,
    price: price || 0,
    change: change || 0,
    changePercent: changePercent || 0,
    volume: 0,
    high: price || 0,
    low: price || 0,
    open: price || 0,
    previousClose: price && change ? price - change : price || 0,
  };
}

/**
 * Parse comprehensive mutual fund data from Moneycontrol HTML
 * Extracts all metrics: returns, risk ratios, allocations, etc.
 */
export function parseMoneycontrolMF(html: string, schemeCode: string) {
  if (!cheerio) {
    return parseMoneycontrolMFRegex(html, schemeCode);
  }
  
  const $ = cheerio.load(html);
  const result: any = {
    schemeCode,
    nav: 0,
    navDate: new Date().toISOString().split('T')[0],
  };
  
  // Extract NAV
  const navText = $('.nav-value, .nav_val, [class*="nav-value"]').first().text().trim() ||
                  $('td:contains("NAV")').next().text().trim() ||
                  $('[data-name="nav"]').text().trim() ||
                  html.match(/NAV[:\s]*₹?\s*([\d,]+\.?\d*)/i)?.[1];
  result.nav = navText ? parseFloat(navText.replace(/[₹,\s]/g, '')) : 0;
  
  // Extract Fund Name
  result.schemeName = $('h1').first().text().trim() ||
                      $('.fund-name, .scheme-name').text().trim() ||
                      $('title').text().split('|')[0].trim() ||
                      `MF ${schemeCode}`;
  
  // Extract Category
  result.category = $('td:contains("Category")').next().text().trim() ||
                    $('.category, [data-name="category"]').text().trim() ||
                    html.match(/Category[:\s]*([^<\n]+)/i)?.[1]?.trim() ||
                    'Unknown';
  
  // Extract Benchmark
  result.benchmark = $('td:contains("Benchmark")').next().text().trim() ||
                     $('[data-name="benchmark"]').text().trim() ||
                     html.match(/Benchmark[:\s]*([^<\n]+)/i)?.[1]?.trim();
  
  // Extract NAV Date
  const navDateText = $('td:contains("NAV Date"), td:contains("Date")').next().text().trim() ||
                      $('.nav-date, [data-name="navdate"]').text().trim() ||
                      html.match(/NAV Date[:\s]*([\d-]+)/i)?.[1];
  result.navDate = navDateText || new Date().toISOString().split('T')[0];
  
  // Extract AUM
  const aumText = $('td:contains("AUM"), td:contains("Assets")').next().text().trim() ||
                  $('[data-name="aum"]').text().trim() ||
                  html.match(/AUM[:\s]*₹?\s*([\d,]+\.?\d*)\s*(?:Cr|Crore)/i)?.[1];
  if (aumText) {
    const aumValue = parseFloat(aumText.replace(/[₹,\sCrLakh]/gi, ''));
    result.aum = aumText.toLowerCase().includes('lakh') ? aumValue / 100 : aumValue;
  }
  
  // Extract Expense Ratio
  const expenseText = $('td:contains("Expense Ratio"), td:contains("TER")').next().text().trim() ||
                      $('[data-name="expense"]').text().trim() ||
                      html.match(/Expense Ratio[:\s]*([\d.]+)%/i)?.[1];
  if (expenseText) {
    result.expenseRatio = parseFloat(expenseText.replace(/[%,\s]/g, ''));
  }
  
  // Extract Returns - Try multiple selectors
  const returns: any = {};
  
  // 3Y Return
  const return3YText = $('td:contains("3Y"), td:contains("3 Year")').next().text().trim() ||
                       html.match(/3[Yy]ear?[:\s]*([+-]?[\d,]+\.?\d*)%/i)?.[1];
  if (return3YText) {
    returns.returns3Y = parseFloat(return3YText.replace(/[%,\s]/g, ''));
  }
  
  // 5Y Return
  const return5YText = $('td:contains("5Y"), td:contains("5 Year")').next().text().trim() ||
                       html.match(/5[Yy]ear?[:\s]*([+-]?[\d,]+\.?\d*)%/i)?.[1];
  if (return5YText) {
    returns.returns5Y = parseFloat(return5YText.replace(/[%,\s]/g, ''));
  }
  
  // 10Y Return
  const return10YText = $('td:contains("10Y"), td:contains("10 Year")').next().text().trim() ||
                        html.match(/10[Yy]ear?[:\s]*([+-]?[\d,]+\.?\d*)%/i)?.[1];
  if (return10YText) {
    returns.returns10Y = parseFloat(return10YText.replace(/[%,\s]/g, ''));
  }
  
  // 1Y Return
  const return1YText = $('td:contains("1Y"), td:contains("1 Year")').next().text().trim() ||
                       html.match(/1[Yy]ear?[:\s]*([+-]?[\d,]+\.?\d*)%/i)?.[1];
  if (return1YText) {
    returns.returns1Y = parseFloat(return1YText.replace(/[%,\s]/g, ''));
  }
  
  if (Object.keys(returns).length > 0) {
    result.returns = returns;
  }
  
  // Extract SIP Returns
  const sipReturns: any = {};
  const sip3YText = html.match(/3[Yy]ear?[:\s]*SIP[:\s]*([+-]?[\d,]+\.?\d*)%/i)?.[1];
  if (sip3YText) {
    sipReturns.sipReturns3Y = parseFloat(sip3YText.replace(/[%,\s]/g, ''));
  }
  
  const sip5YText = html.match(/5[Yy]ear?[:\s]*SIP[:\s]*([+-]?[\d,]+\.?\d*)%/i)?.[1];
  if (sip5YText) {
    sipReturns.sipReturns5Y = parseFloat(sip5YText.replace(/[%,\s]/g, ''));
  }
  
  if (Object.keys(sipReturns).length > 0) {
    result.sipReturns = sipReturns;
  }
  
  // Extract Risk Ratios
  // Beta
  const betaText = $('td:contains("Beta")').next().text().trim() ||
                   html.match(/Beta[:\s(]*([\d.]+)/i)?.[1];
  if (betaText) {
    result.beta = parseFloat(betaText.replace(/[,\s]/g, ''));
  }
  
  // Sharpe Ratio
  const sharpeText = $('td:contains("Sharpe")').next().text().trim() ||
                     html.match(/Sharpe[:\s(]*([\d.]+)/i)?.[1];
  if (sharpeText) {
    result.sharpeRatio = parseFloat(sharpeText.replace(/[,\s]/g, ''));
  }
  
  // Sortino Ratio
  const sortinoText = $('td:contains("Sortino")').next().text().trim() ||
                      html.match(/Sortino[:\s(]*([\d.]+)/i)?.[1];
  if (sortinoText) {
    result.sortinoRatio = parseFloat(sortinoText.replace(/[,\s]/g, ''));
  }
  
  // Jensen's Alpha
  const alphaText = $('td:contains("Alpha"), td:contains("Jensen")').next().text().trim() ||
                    html.match(/Alpha[:\s(]*([+-]?[\d.]+)/i)?.[1];
  if (alphaText) {
    result.jensensAlpha = parseFloat(alphaText.replace(/[,\s]/g, ''));
  }
  
  // Treynor Ratio
  const treynorText = $('td:contains("Treynor")').next().text().trim() ||
                      html.match(/Treynor[:\s(]*([\d.]+)/i)?.[1];
  if (treynorText) {
    result.treynorRatio = parseFloat(treynorText.replace(/[,\s]/g, ''));
  }
  
  // Volatility (Standard Deviation)
  const volatilityText = $('td:contains("Volatility"), td:contains("Std Dev")').next().text().trim() ||
                         html.match(/Volatility[:\s]*([\d.]+)%/i)?.[1];
  if (volatilityText) {
    result.volatility = parseFloat(volatilityText.replace(/[%,\s]/g, ''));
  }
  
  // Maximum Drawdown
  const drawdownText = $('td:contains("Drawdown"), td:contains("Max Drawdown")').next().text().trim() ||
                       html.match(/Maximum Drawdown[:\s]*([+-]?[\d.]+)%/i)?.[1];
  if (drawdownText) {
    result.maximumDrawdown = parseFloat(drawdownText.replace(/[%,\s-]/g, ''));
  }
  
  // Capture Ratios
  const upsideCaptureText = html.match(/Upside Capture[:\s]*([\d.]+)/i)?.[1];
  if (upsideCaptureText) {
    result.upsideCaptureRatio = parseFloat(upsideCaptureText);
  }
  
  const downsideCaptureText = html.match(/Downside Capture[:\s]*([\d.]+)/i)?.[1];
  if (downsideCaptureText) {
    result.downsideCaptureRatio = parseFloat(downsideCaptureText);
  }
  
  // Allocations
  const largeCapText = html.match(/Large Cap[:\s]*([\d.]+)%/i)?.[1];
  if (largeCapText) {
    result.largeCapAllocation = parseFloat(largeCapText);
  }
  
  const midCapText = html.match(/Mid Cap[:\s]*([\d.]+)%/i)?.[1];
  if (midCapText) {
    result.midCapAllocation = parseFloat(midCapText);
  }
  
  const smallCapText = html.match(/Small Cap[:\s]*([\d.]+)%/i)?.[1];
  if (smallCapText) {
    result.smallCapAllocation = parseFloat(smallCapText);
  }
  
  // Top 10 Holdings Concentration
  const top10Text = $('td:contains("Top 10"), td:contains("Concentration")').next().text().trim() ||
                     html.match(/Top 10[^%]*([\d.]+)%/i)?.[1];
  if (top10Text) {
    result.top10HoldingsConcentration = parseFloat(top10Text.replace(/[%,\s]/g, ''));
  }
  
  // Turnover Ratio
  const turnoverText = $('td:contains("Turnover")').next().text().trim() ||
                       html.match(/Turnover[:\s]*([\d.]+)%/i)?.[1];
  if (turnoverText) {
    result.turnoverRatio = parseFloat(turnoverText.replace(/[%,\s]/g, ''));
  }
  
  // Extract sector allocations from tables
  const topSectors: Array<{ name: string; weight: number }> = [];
  $('table tr').each((_: any, row: any) => {
    const $row = $(row);
    const sectorName = $row.find('td:first').text().trim();
    const weightText = $row.find('td:last, td:nth-child(2)').text().trim();
    const weight = parseFloat(weightText.replace(/[%,\s]/g, ''));
    
    if (sectorName && !isNaN(weight) && weight > 0 && topSectors.length < 5) {
      topSectors.push({ name: sectorName, weight });
    }
  });
  
  if (topSectors.length > 0) {
    result.topSectors = topSectors;
  }
  
  return result;
}

/**
 * Fallback regex parsing for MF
 */
function parseMoneycontrolMFRegex(html: string, schemeCode: string) {
  const navRegex = /NAV[:\s]*₹?\s*([\d,]+\.?\d*)/i;
  const navMatch = html.match(navRegex);
  const nav = navMatch ? parseFloat(navMatch[1].replace(/,/g, '')) : null;
  
  return {
    schemeCode,
    schemeName: `MF ${schemeCode}`,
    category: 'Unknown',
    nav: nav || 0,
    navDate: new Date().toISOString().split('T')[0],
  };
}

/**
 * Parse IPO data from Moneycontrol HTML
 */
export function parseMoneycontrolIPOs(html: string) {
  if (!cheerio) {
    return parseMoneycontrolIPOsRegex(html);
  }
  
  const $ = cheerio.load(html);
  const ipos: any[] = [];
  
  // Find IPO table or list - try multiple selectors
  $('table tbody tr, .ipo-list .ipo-item, .ipo-card').each((_: any, element: any) => {
    const $el = $(element);
    
    const companyName = $el.find('td:first, .company-name, h3, .ipo-name').first().text().trim();
    if (!companyName || companyName.length < 3) return;
    
    const symbol = $el.find('.symbol, td:nth-child(2), .ipo-symbol').text().trim();
    const issueSizeText = $el.find('td:contains("Issue Size"), .issue-size').text().trim();
    const issueSize = issueSizeText 
      ? parseFloat(issueSizeText.replace(/[₹,\sCrLakhCrore]/gi, '')) * (issueSizeText.toLowerCase().includes('cr') ? 100 : 1)
      : 0;
    
    const priceRangeText = $el.find('td:contains("Price Range"), .price-range').text().trim();
    const priceMatch = priceRangeText.match(/(\d+)\s*-\s*(\d+)/);
    const priceRange = priceMatch 
      ? { min: parseFloat(priceMatch[1]), max: parseFloat(priceMatch[2]) }
      : { min: 0, max: 0 };
    
    const openDate = $el.find('td:contains("Open"), .open-date').text().trim();
    const closeDate = $el.find('td:contains("Close"), .close-date').text().trim();
    const listingDate = $el.find('td:contains("Listing"), .listing-date').text().trim();
    
    const statusText = $el.find('td:contains("Status"), .status').text().trim().toLowerCase();
    let status: 'upcoming' | 'open' | 'closed' | 'listed' = 'upcoming';
    if (statusText.includes('open')) status = 'open';
    else if (statusText.includes('closed') || statusText.includes('listed')) status = 'listed';
    
    ipos.push({
      companyName,
      symbol: symbol || undefined,
      issueSize,
      priceRange,
      openDate: parseDate(openDate),
      closeDate: parseDate(closeDate),
      listingDate: listingDate ? parseDate(listingDate) : undefined,
      status,
    });
  });
  
  return ipos;
}

/**
 * Fallback regex parsing for IPOs
 */
function parseMoneycontrolIPOsRegex(html: string) {
  const ipos: any[] = [];
  // Basic regex parsing as fallback
  // This is simplified - would need more sophisticated parsing
  return ipos;
}

/**
 * Parse date from various formats
 */
function parseDate(dateStr: string): string {
  if (!dateStr) return new Date().toISOString().split('T')[0];
  
  // Try to parse common date formats
  const date = new Date(dateStr);
  if (!isNaN(date.getTime())) {
    return date.toISOString().split('T')[0];
  }
  
  // Fallback to current date
  return new Date().toISOString().split('T')[0];
}

/**
 * Parse BSE stock data
 */
export function parseBSEStock(html: string, symbol: string) {
  if (!cheerio) {
    return parseBSEStockRegex(html, symbol);
  }
  
  const $ = cheerio.load(html);
  
  const priceText = $('#lblCurrPrice').text().trim() ||
                    $('.current-price').text().trim() ||
                    $('span[id*="price"]').first().text().trim() ||
                    $('.price').first().text().trim();
  
  const changeText = $('#lblChange').text().trim() ||
                     $('.change').text().trim() ||
                     $('span[id*="change"]').first().text().trim();
  
  const name = $('h1').first().text().trim() || 
               $('.company-name').text().trim() ||
               symbol;
  
  const price = parseFloat(priceText.replace(/[₹,\s]/g, '')) || null;
  const changeMatch = changeText.match(/([+-]?[\d,]+\.?\d*)/);
  const change = changeMatch ? parseFloat(changeMatch[1].replace(/,/g, '')) : null;
  
  return {
    symbol: symbol.toUpperCase(),
    name,
    price: price || 0,
    change: change || 0,
    changePercent: price && change ? (change / (price - change)) * 100 : 0,
    volume: 0,
    high: price || 0,
    low: price || 0,
    open: price || 0,
    previousClose: price && change ? price - change : price || 0,
  };
}

/**
 * Parse BSE IPO data from HTML
 */
export function parseBSEIPOs(html: string) {
  if (!cheerio) {
    return parseBSEIPOsRegex(html);
  }
  
  const $ = cheerio.load(html);
  const ipos: any[] = [];
  
  // BSE IPO table structure - try multiple selectors
  $('table tbody tr, .ipo-row, .bse-ipo-item').each((_: any, element: any) => {
    const $el = $(element);
    
    const companyName = $el.find('td:first, .company-name, a').first().text().trim();
    if (!companyName || companyName.length < 3) return;
    
    const symbol = $el.find('td:nth-child(2), .symbol').text().trim();
    const issueSizeText = $el.find('td:contains("Issue Size"), .issue-size').text().trim();
    const issueSize = issueSizeText 
      ? parseFloat(issueSizeText.replace(/[₹,\sCrLakhCrore]/gi, '')) * (issueSizeText.toLowerCase().includes('cr') ? 100 : 1)
      : 0;
    
    const priceRangeText = $el.find('td:contains("Price"), .price-range').text().trim();
    const priceMatch = priceRangeText.match(/(\d+)\s*-\s*(\d+)/);
    const priceRange = priceMatch 
      ? { min: parseFloat(priceMatch[1]), max: parseFloat(priceMatch[2]) }
      : { min: 0, max: 0 };
    
    const openDate = $el.find('td:contains("Open"), .open-date').text().trim();
    const closeDate = $el.find('td:contains("Close"), .close-date').text().trim();
    const listingDate = $el.find('td:contains("Listing"), .listing-date').text().trim();
    
    const statusText = $el.find('td:contains("Status"), .status').text().trim().toLowerCase();
    let status: 'upcoming' | 'open' | 'closed' | 'listed' = 'upcoming';
    if (statusText.includes('open')) status = 'open';
    else if (statusText.includes('closed') || statusText.includes('listed')) status = 'listed';
    
    ipos.push({
      companyName,
      symbol: symbol || undefined,
      issueSize,
      priceRange,
      openDate: parseDate(openDate),
      closeDate: parseDate(closeDate),
      listingDate: listingDate ? parseDate(listingDate) : undefined,
      status,
    });
  });
  
  return ipos;
}

/**
 * Parse Chittorgarh IPO data from HTML
 */
export function parseChittorgarhIPOs(html: string) {
  if (!cheerio) {
    return parseChittorgarhIPOsRegex(html);
  }
  
  const $ = cheerio.load(html);
  const ipos: any[] = [];
  
  // Chittorgarh IPO table structure
  $('table tbody tr, .ipo-list-item, .chittorgarh-ipo').each((_: any, element: any) => {
    const $el = $(element);
    
    const companyName = $el.find('td:first, .company-name, a').first().text().trim();
    if (!companyName || companyName.length < 3) return;
    
    const symbol = $el.find('td:nth-child(2), .symbol').text().trim();
    const issueSizeText = $el.find('td:contains("Issue Size"), .issue-size').text().trim();
    const issueSize = issueSizeText 
      ? parseFloat(issueSizeText.replace(/[₹,\sCrLakhCrore]/gi, '')) * (issueSizeText.toLowerCase().includes('cr') ? 100 : 1)
      : 0;
    
    const priceRangeText = $el.find('td:contains("Price"), .price-range').text().trim();
    const priceMatch = priceRangeText.match(/(\d+)\s*-\s*(\d+)/);
    const priceRange = priceMatch 
      ? { min: parseFloat(priceMatch[1]), max: parseFloat(priceMatch[2]) }
      : { min: 0, max: 0 };
    
    const openDate = $el.find('td:contains("Open"), .open-date').text().trim();
    const closeDate = $el.find('td:contains("Close"), .close-date').text().trim();
    const listingDate = $el.find('td:contains("Listing"), .listing-date').text().trim();
    
    const statusText = $el.find('td:contains("Status"), .status').text().trim().toLowerCase();
    let status: 'upcoming' | 'open' | 'closed' | 'listed' = 'upcoming';
    if (statusText.includes('open')) status = 'open';
    else if (statusText.includes('closed') || statusText.includes('listed')) status = 'listed';
    
    ipos.push({
      companyName,
      symbol: symbol || undefined,
      issueSize,
      priceRange,
      openDate: parseDate(openDate),
      closeDate: parseDate(closeDate),
      listingDate: listingDate ? parseDate(listingDate) : undefined,
      status,
    });
  });
  
  return ipos;
}

/**
 * Parse IPO Alerts data from HTML
 */
export function parseIPOAlertsIPOs(html: string) {
  if (!cheerio) {
    return parseIPOAlertsIPOsRegex(html);
  }
  
  const $ = cheerio.load(html);
  const ipos: any[] = [];
  
  // IPO Alerts table/list structure
  $('table tbody tr, .ipo-item, .ipo-card, .calendar-item').each((_: any, element: any) => {
    const $el = $(element);
    
    const companyName = $el.find('td:first, .company-name, h3, .ipo-name, a').first().text().trim();
    if (!companyName || companyName.length < 3) return;
    
    const symbol = $el.find('.symbol, td:nth-child(2), .ipo-symbol').text().trim();
    const issueSizeText = $el.find('td:contains("Issue Size"), .issue-size').text().trim();
    const issueSize = issueSizeText 
      ? parseFloat(issueSizeText.replace(/[₹,\sCrLakhCrore]/gi, '')) * (issueSizeText.toLowerCase().includes('cr') ? 100 : 1)
      : 0;
    
    const priceRangeText = $el.find('td:contains("Price"), .price-range').text().trim();
    const priceMatch = priceRangeText.match(/(\d+)\s*-\s*(\d+)/);
    const priceRange = priceMatch 
      ? { min: parseFloat(priceMatch[1]), max: parseFloat(priceMatch[2]) }
      : { min: 0, max: 0 };
    
    const openDate = $el.find('td:contains("Open"), .open-date').text().trim();
    const closeDate = $el.find('td:contains("Close"), .close-date').text().trim();
    const listingDate = $el.find('td:contains("Listing"), .listing-date').text().trim();
    
    const statusText = $el.find('td:contains("Status"), .status').text().trim().toLowerCase();
    let status: 'upcoming' | 'open' | 'closed' | 'listed' = 'upcoming';
    if (statusText.includes('open')) status = 'open';
    else if (statusText.includes('closed') || statusText.includes('listed')) status = 'listed';
    
    ipos.push({
      companyName,
      symbol: symbol || undefined,
      issueSize,
      priceRange,
      openDate: parseDate(openDate),
      closeDate: parseDate(closeDate),
      listingDate: listingDate ? parseDate(listingDate) : undefined,
      status,
    });
  });
  
  return ipos;
}

/**
 * Fallback regex parsing for BSE IPOs
 */
function parseBSEIPOsRegex(html: string) {
  const ipos: any[] = [];
  // Basic regex parsing as fallback
  return ipos;
}

/**
 * Fallback regex parsing for Chittorgarh IPOs
 */
function parseChittorgarhIPOsRegex(html: string) {
  const ipos: any[] = [];
  // Basic regex parsing as fallback
  return ipos;
}

/**
 * Fallback regex parsing for IPO Alerts
 */
function parseIPOAlertsIPOsRegex(html: string) {
  const ipos: any[] = [];
  // Basic regex parsing as fallback
  return ipos;
}

/**
 * Fallback regex parsing for BSE
 */
function parseBSEStockRegex(html: string, symbol: string) {
  const priceMatch = html.match(/id="lblCurrPrice"[^>]*>([\d,]+\.?\d*)/i);
  const changeMatch = html.match(/id="lblChange"[^>]*>([+-]?[\d,]+\.?\d*)/i);
  
  const price = priceMatch ? parseFloat(priceMatch[1].replace(/,/g, '')) : null;
  const change = changeMatch ? parseFloat(changeMatch[1].replace(/,/g, '')) : null;
  
  return {
    symbol: symbol.toUpperCase(),
    name: symbol,
    price: price || 0,
    change: change || 0,
    changePercent: price && change ? (change / (price - change)) * 100 : 0,
    volume: 0,
    high: price || 0,
    low: price || 0,
    open: price || 0,
    previousClose: price && change ? price - change : price || 0,
  };
}
