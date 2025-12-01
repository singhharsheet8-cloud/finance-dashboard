// IDBI-based scraper - uses exact structure from IDBI HTML analysis
// This is the most accurate scraper based on real HTML structure

import { logger } from './logger';
import * as cheerio from 'cheerio';

/**
 * Extract ALL metrics using IDBI HTML structure patterns
 * Based on analysis of IDBI Returns, Risk Ratios, and Portfolio pages
 */
export function extractAllMetricsFromIDBIStructure(html: string, schemeCode: string): any {
  const $ = cheerio.load(html);
  const data: any = { schemeCode };
  
  // ========== BASIC INFO ==========
  
  // NAV from title [49.62]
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
  
  // Category from breadcrumb
  const categoryLink = $('a[href*="performance-tracker"]').first();
  if (categoryLink.length) {
    data.category = categoryLink.text().trim();
  }
  
  // Benchmark from input field or page
  const benchmarkInput = $('input[name="sel_benchmarkIndex"]').val() as string;
  if (benchmarkInput) {
    data.benchmark = benchmarkInput;
  }
  
  // ========== RETURNS TABLE (Table index 3 from analysis) ==========
  // Headers: Category, 1 D, 1 M, 3 M, 6 M, YTD, 1 Y, 2 Y, 3 Y, 5 Y
  $('table').each((_: any, table: any) => {
    const $table = $(table);
    const headers: string[] = [];
    $table.find('th').each((_: any, th: any) => {
      headers.push($(th).text().trim());
    });
    
    // Check if this is the returns comparison table
    if (headers.some(h => /1\s*M|3\s*M|1\s*Y|3\s*Y|5\s*Y/i.test(h))) {
      $table.find('tr').each((_: any, row: any) => {
        const $row = $(row);
        const rowText = $row.text();
        
        // Look for "This Fund" row
        if (/This Fund|Fund/i.test(rowText) && !/Category|Benchmark|Nifty/i.test(rowText)) {
          $row.find('td').each((j, cell: any) => {
            const header = headers[j] || '';
            const value = $(cell).text().trim();
            const match = value.match(/([+-]?[\d.]+)%/);
            if (!match) return;
            
            const numValue = parseFloat(match[1]);
            
            // Map headers to returns
            if (/1\s*M|1M/i.test(header) && !data.returns1M) data.returns1M = numValue;
            if (/3\s*M|3M/i.test(header) && !data.returns3M) data.returns3M = numValue;
            if (/6\s*M|6M/i.test(header) && !data.returns6M) data.returns6M = numValue;
            if (/1\s*Y|1Y/i.test(header) && !data.returns1Y) data.returns1Y = numValue;
            if (/2\s*Y|2Y/i.test(header) && !data.returns2Y) data.returns2Y = numValue;
            if (/3\s*Y|3Y/i.test(header) && !data.returns3Y) data.returns3Y = numValue;
            if (/5\s*Y|5Y/i.test(header) && !data.returns5Y) data.returns5Y = numValue;
            if (/10\s*Y|10Y/i.test(header) && !data.returns10Y) data.returns10Y = numValue;
          });
        }
      });
    }
  });
  
  // ========== SIP RETURNS TABLE (Table index 2 from analysis) ==========
  // Headers: Period Invested for, Annualised Returns
  $('table').each((_: any, table: any) => {
    const $table = $(table);
    const headers: string[] = [];
    $table.find('th').each((_: any, th: any) => {
      headers.push($(th).text().trim());
    });
    
    // Check if this is the SIP returns table
    if (headers.some(h => /SIP|Annualised|Period Invested/i.test(h))) {
      $table.find('tr').each((_: any, row: any) => {
        const $row = $(row);
        const rowText = $row.text();
        const cells = $row.find('td');
        
        // Look for period rows
        if (/3\s*Year|3Y/i.test(rowText)) {
          // Find Annualised Returns column
          const annualisedIdx = headers.findIndex(h => /Annualised/i.test(h));
          const annualisedCell = annualisedIdx >= 0 ? cells.eq(annualisedIdx) : cells.last();
          const match = annualisedCell.text().match(/([+-]?[\d.]+)%/);
          if (match && !data.sipReturns3Y) data.sipReturns3Y = parseFloat(match[1]);
        }
        
        if (/5\s*Year|5Y/i.test(rowText)) {
          const annualisedIdx = headers.findIndex(h => /Annualised/i.test(h));
          const annualisedCell = annualisedIdx >= 0 ? cells.eq(annualisedIdx) : cells.last();
          const match = annualisedCell.text().match(/([+-]?[\d.]+)%/);
          if (match && !data.sipReturns5Y) data.sipReturns5Y = parseFloat(match[1]);
        }
        
        if (/10\s*Year|10Y/i.test(rowText)) {
          const annualisedIdx = headers.findIndex(h => /Annualised/i.test(h));
          const annualisedCell = annualisedIdx >= 0 ? cells.eq(annualisedIdx) : cells.last();
          const match = annualisedCell.text().match(/([+-]?[\d.]+)%/);
          if (match && !data.sipReturns10Y) data.sipReturns10Y = parseFloat(match[1]);
        }
      });
    }
  });
  
  // ========== ABSOLUTE RETURNS TABLE (Table index 1) ==========
  // Headers: Period Invested for, Annualised Returns
  $('table tr').each((_: any, row: any) => {
    const $row = $(row);
    const cells = $row.find('td');
    const rowText = $row.text();
    
    // Match periods
    const periodMap: { [key: string]: string } = {
      '1 Month': 'returns1M',
      '3 Month': 'returns3M',
      '6 Month': 'returns6M',
      '1 Year': 'returns1Y',
      '3 Year': 'returns3Y',
      '5 Year': 'returns5Y',
      '10 Year': 'returns10Y',
    };
    
    for (const [period, key] of Object.entries(periodMap)) {
      if (rowText.includes(period)) {
        // Look for Annualised Returns column (usually last column)
        const annualisedText = cells.filter((_, cell: any) => {
          const text = $(cell).text();
          return text.includes('%') && !text.includes('Rank');
        }).last().text();
        const match = annualisedText.match(/([+-]?[\d.]+)%/);
        if (match && !data[key]) {
          data[key] = parseFloat(match[1]);
        }
      }
    }
  });
  
  // ========== RETURNS FROM CLASS SELECTORS (from IDBI HTML) ==========
  // Classes like: .prcntreturn, .scheme_per_amt with period classes
  $('.prcntreturn, .scheme_per_amt').each((_: any, el: any) => {
    const $el = $(el);
    const text = $el.text();
    const match = text.match(/([+-]?[\d.]+)%/);
    if (!match) return;
    
    const numValue = parseFloat(match[1]);
    const classes = $el.attr('class') || '';
    
    if (/1M|1\s*M/i.test(classes) && !data.returns1M) data.returns1M = numValue;
    if (/3M|3\s*M/i.test(classes) && !data.returns3M) data.returns3M = numValue;
    if (/6M|6\s*M/i.test(classes) && !data.returns6M) data.returns6M = numValue;
    if (/1Y|1\s*Y/i.test(classes) && !data.returns1Y) data.returns1Y = numValue;
    if (/2Y|2\s*Y/i.test(classes) && !data.returns2Y) data.returns2Y = numValue;
    if (/3Y|3\s*Y/i.test(classes) && !data.returns3Y) data.returns3Y = numValue;
    if (/5Y|5\s*Y/i.test(classes) && !data.returns5Y) data.returns5Y = numValue;
    if (/10Y|10\s*Y/i.test(classes) && !data.returns10Y) data.returns10Y = numValue;
  });
  
  // ========== AUM ==========
  const aumText = $('td:contains("Asset Size"), td:contains("AUM"), td:contains("Fund Size")').first().text();
  const aumMatch = aumText.match(/[\d,]+\.?\d*/);
  if (aumMatch) {
    const aum = parseFloat(aumMatch[0].replace(/,/g, ''));
    // Check if it's in lakhs or crores
    if (aumText.toLowerCase().includes('lakh')) {
      data.aum = aum / 100;
    } else {
      data.aum = aum;
    }
  }
  
  // ========== EXPENSE RATIO ==========
  const expenseText = $('td:contains("Expense Ratio"), td:contains("TER")').first().text();
  const expenseMatch = expenseText.match(/([\d.]+)%/);
  if (expenseMatch) {
    data.expenseRatio = parseFloat(expenseMatch[1]);
  }
  
  return data;
}

/**
 * Extract risk ratios from Risk Ratios page
 * Based on IDBI Risk Ratios page structure
 */
export function extractRiskRatiosFromIDBIStructure(html: string): any {
  const $ = cheerio.load(html);
  const data: any = {};
  
  // Method 1: Extract from ul.risk_ratios (common structure on Moneycontrol)
  // Structure: <ul class="risk_ratios"><li><h3>Label</h3><div class="percentage"><span>value</span>...</div></li></ul>
  $('ul.risk_ratios li, ul[class*="risk"] li').each((_: any, li: any) => {
    const $li = $(li);
    
    // Get label from h3 element
    const $h3 = $li.find('h3');
    const labelText = $h3.text().trim();
    
    // Get value from div.percentage > span:first-child
    const $percentage = $li.find('div.percentage');
    if ($percentage.length > 0) {
      const $firstSpan = $percentage.find('span').first();
      const valueText = $firstSpan.text().trim();
      const valueMatch = valueText.match(/([+-]?[\d.]+)/);
      
      if (valueMatch) {
        const value = parseFloat(valueMatch[1]);
        
        // Risk ratio mappings
        const ratioMap: { [key: string]: string } = {
          'Beta': 'beta',
          'Sharpe': 'sharpeRatio',
          'Sortino': 'sortinoRatio',
          "Jensen's Alpha": 'jensensAlpha',
          "Jensen Alpha": 'jensensAlpha',
          'Alpha': 'jensensAlpha',
          "Treynor's": 'treynorRatio',
          'Treynor': 'treynorRatio',
          'Information Ratio': 'informationRatio',
          'Volatility': 'volatility',
          'Standard Deviation': 'volatility',
          'Maximum Drawdown': 'maximumDrawdown',
          'Max Drawdown': 'maximumDrawdown',
          'Upside Capture': 'upsideCaptureRatio',
          'Downside Capture': 'downsideCaptureRatio',
        };
        
        for (const [label, key] of Object.entries(ratioMap)) {
          if (labelText.includes(label) && !data[key]) {
            data[key] = value;
            break; // Found the match, move to next li
          }
        }
      }
    }
    
    // Fallback: Extract from text if percentage div structure not found
    // Also try if we didn't find the specific metric yet
    const text = $li.text();
    if (text) {
      const ratioMap: { [key: string]: string } = {
        'Beta': 'beta',
        'Sharpe': 'sharpeRatio',
        'Sortino': 'sortinoRatio',
        "Jensen's Alpha": 'jensensAlpha',
        "Jensen Alpha": 'jensensAlpha',
        'Alpha': 'jensensAlpha',
        'Treynor': 'treynorRatio',
        'Information Ratio': 'informationRatio',
        'Volatility': 'volatility',
        'Standard Deviation': 'volatility',
        'Maximum Drawdown': 'maximumDrawdown',
        'Max Drawdown': 'maximumDrawdown',
        'Upside Capture': 'upsideCaptureRatio',
        'Downside Capture': 'downsideCaptureRatio',
      };
      
      for (const [label, key] of Object.entries(ratioMap)) {
        if (text.includes(label) && !data[key]) {
          // Try multiple patterns
          const patterns = [
            new RegExp(`${label.replace(/[()]/g, '\\$&')}[:\\s]*([+-]?[\\d.]+)`, 'i'),
            new RegExp(`${label.replace(/[()]/g, '\\$&')}[^0-9]*([+-]?[\\d.]+)`, 'i'),
            new RegExp(`([+-]?[\\d.]+)[^0-9]*${label.replace(/[()]/g, '\\$&')}`, 'i'),
          ];
          
          for (const pattern of patterns) {
            const match = text.match(pattern);
            if (match) {
              const value = parseFloat(match[1]);
              if (!isNaN(value)) {
                data[key] = value;
                break;
              }
            }
          }
        }
      }
    }
  });
  
  // Method 2: Extract from tables (more reliable)
  $('table tr').each((_: any, row: any) => {
    const $row = $(row);
    const cells = $row.find('td, th');
    const rowText = $row.text();
    
    // Risk ratio mappings
    const ratioMap: { [key: string]: string } = {
      'Beta': 'beta',
      'Sharpe': 'sharpeRatio',
      'Sortino': 'sortinoRatio',
      "Jensen's Alpha": 'jensensAlpha',
      "Jensen Alpha": 'jensensAlpha',
      'Alpha': 'jensensAlpha',
      'Treynor': 'treynorRatio',
      'Information Ratio': 'informationRatio',
      'Volatility': 'volatility',
      'Standard Deviation': 'volatility',
      'Maximum Drawdown': 'maximumDrawdown',
      'Max Drawdown': 'maximumDrawdown',
      'Upside Capture': 'upsideCaptureRatio',
      'Downside Capture': 'downsideCaptureRatio',
    };
    
    for (const [label, key] of Object.entries(ratioMap)) {
      if (rowText.includes(label) && !data[key]) {
        // Try to find value in cells
        cells.each((i: any, cell: any) => {
          const cellText = $(cell).text().trim();
          // Check if this cell contains the label
          if (cellText.includes(label)) {
            // Get value from next cell
            const nextCell = cells.eq(i + 1);
            if (nextCell.length > 0) {
              const valueText = nextCell.text().trim();
              const match = valueText.match(/([+-]?[\d.]+)/);
              if (match) {
                data[key] = parseFloat(match[1]);
              }
            }
          }
        });
        
        // Fallback: get value from last cell if label is in first cell
        if (!data[key] && cells.length >= 2) {
          const firstCellText = cells.eq(0).text();
          if (firstCellText.includes(label)) {
            const valueText = cells.last().text().trim();
            const match = valueText.match(/([+-]?[\d.]+)/);
            if (match) {
              data[key] = parseFloat(match[1]);
            }
          }
        }
      }
    }
  });
  
  // Method 3: Extract from divs with risk ratio classes
  $('div[class*="risk"], div[class*="ratio"]').each((_: any, div: any) => {
    const $div = $(div);
    const text = $div.text();
    
    const ratioMap: { [key: string]: string } = {
      'Beta': 'beta',
      'Sharpe': 'sharpeRatio',
      'Sortino': 'sortinoRatio',
      'Alpha': 'jensensAlpha',
      'Treynor': 'treynorRatio',
      'Volatility': 'volatility',
    };
    
    for (const [label, key] of Object.entries(ratioMap)) {
      if (text.includes(label) && !data[key]) {
        const match = text.match(new RegExp(`${label}[:\\s]*([+-]?[\\d.]+)`, 'i'));
        if (match) {
          data[key] = parseFloat(match[1]);
        }
      }
    }
  });
  
  // Method 4: Regex fallback from HTML
  const regexPatterns = [
    { key: 'beta', pattern: /Beta[:\s]*([+-]?[\d.]+)/i },
    { key: 'sharpeRatio', pattern: /Sharpe[:\s]*Ratio[:\s]*([+-]?[\d.]+)/i },
    { key: 'sortinoRatio', pattern: /Sortino[:\s]*Ratio[:\s]*([+-]?[\d.]+)/i },
    { key: 'jensensAlpha', pattern: /(?:Jensen'?s?\s*)?Alpha[:\s]*([+-]?[\d.]+)/i },
    { key: 'treynorRatio', pattern: /Treynor'?s?[:\s]*Ratio[:\s]*([+-]?[\d.]+)/i },
    { key: 'volatility', pattern: /(?:Standard\s*Deviation|Volatility)[:\s]*([\d.]+)/i },
  ];
  
  for (const { key, pattern } of regexPatterns) {
    if (!data[key]) {
      const match = html.match(pattern);
      if (match) {
        data[key] = parseFloat(match[1]);
      }
    }
  }
  
  return data;
}

/**
 * Extract allocations from Portfolio page
 * Based on IDBI Portfolio page structure
 */
export function extractAllocationsFromIDBIStructure(html: string): any {
  const $ = cheerio.load(html);
  const data: any = {};
  
  // Method 1: Extract from tables (most reliable)
  $('table tr').each((_: any, row: any) => {
    const $row = $(row);
    const cells = $row.find('td, th');
    const rowText = $row.text();
    
    // Allocation mappings
    const allocationMap: { [key: string]: string } = {
      'Large Cap': 'largeCapAllocation',
      'Mid Cap': 'midCapAllocation',
      'Small Cap': 'smallCapAllocation',
      'Top 10 Holdings': 'top10HoldingsConcentration',
      'Top 10': 'top10HoldingsConcentration',
      'Turnover': 'turnoverRatio',
      'Turnover Ratio': 'turnoverRatio',
    };
    
    for (const [label, key] of Object.entries(allocationMap)) {
      if (rowText.includes(label) && !data[key]) {
        // Try to find value in cells
        cells.each((i: any, cell: any) => {
          const cellText = $(cell).text().trim();
          if (cellText.includes(label)) {
            // Get value from next cell
            const nextCell = cells.eq(i + 1);
            if (nextCell.length > 0) {
              const valueText = nextCell.text().trim();
              const match = valueText.match(/([\d.]+)%?/);
              if (match) {
                data[key] = parseFloat(match[1]);
              }
            }
          }
        });
        
        // Fallback: get value from last cell if label is in first cell
        if (!data[key] && cells.length >= 2) {
          const firstCellText = cells.eq(0).text();
          if (firstCellText.includes(label)) {
            const valueText = cells.last().text().trim();
            const match = valueText.match(/([\d.]+)%?/);
            if (match) {
              data[key] = parseFloat(match[1]);
            }
          }
        }
      }
    }
  });
  
  // Method 2: Calculate Top 10 Holdings Concentration from stock holdings table
  if (!data.top10HoldingsConcentration) {
    let top10Total = 0;
    let count = 0;
    
    $('table tr').each((_: any, row: any) => {
      const $row = $(row);
      const cells = $row.find('td');
      const rowText = $row.text();
      
      // Look for stock holdings table (has % of Total Holdings column)
      if (rowText.includes('% of Total Holdings') || rowText.includes('% of Total')) {
        // This is likely a holdings table
        cells.each((i: any, cell: any) => {
          const cellText = $(cell).text().trim();
          // Check if this cell contains percentage
          const percentMatch = cellText.match(/([\d.]+)%/);
          if (percentMatch && count < 10) {
            top10Total += parseFloat(percentMatch[1]);
            count++;
          }
        });
      } else {
        // Try to extract percentages from any cell
        cells.each((_: any, cell: any) => {
          const cellText = $(cell).text().trim();
          const percentMatch = cellText.match(/([\d.]+)%/);
          if (percentMatch && count < 10 && parseFloat(percentMatch[1]) > 0.1) {
            top10Total += parseFloat(percentMatch[1]);
            count++;
          }
        });
      }
    });
    
    if (top10Total > 0) {
      data.top10HoldingsConcentration = top10Total;
    }
  }
  
  // Method 3: Regex fallback from HTML
  const regexPatterns = [
    { key: 'largeCapAllocation', pattern: /Large\s*Cap[:\s]*(?:Allocation[:\s]*)?([\d.]+)%/i },
    { key: 'midCapAllocation', pattern: /Mid\s*Cap[:\s]*(?:Allocation[:\s]*)?([\d.]+)%/i },
    { key: 'smallCapAllocation', pattern: /Small\s*Cap[:\s]*(?:Allocation[:\s]*)?([\d.]+)%/i },
    { key: 'top10HoldingsConcentration', pattern: /Top\s*10[:\s]*(?:Holdings?[:\s]*)?(?:Concentration[:\s]*)?([\d.]+)%/i },
    { key: 'turnoverRatio', pattern: /Turnover[:\s]*(?:Ratio[:\s]*)?([\d.]+)%/i },
  ];
  
  for (const { key, pattern } of regexPatterns) {
    if (!data[key]) {
      const match = html.match(pattern);
      if (match) {
        data[key] = parseFloat(match[1]);
      }
    }
  }
  
  return data;
}
