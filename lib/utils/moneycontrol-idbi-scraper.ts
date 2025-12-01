// Enhanced scraper based on IDBI HTML analysis - extracts ALL metrics from Moneycontrol tables

import { logger } from './logger';
import * as cheerio from 'cheerio';

/**
 * Extract ALL metrics from Moneycontrol HTML based on IDBI analysis
 * This uses the exact table structures found in the IDBI HTML files
 */
export function extractAllMetricsFromIDBIStructure(html: string, schemeCode: string): any {
  const $ = cheerio.load(html);
  const data: any = { schemeCode };
  
  // Extract from Returns table (Table index 3 from analysis)
  // Headers: Category, 1 D, 1 M, 3 M, 6 M, YTD, 1 Y, 2 Y, 3 Y, 5 Y
  $('table').each((i: any, table: any) => {
    const $table = $(table);
    const headers: string[] = [];
    $table.find('th').each((_: any, th: any) => {
      headers.push($(th).text().trim());
    });
    
    // Check if this is the returns comparison table
    if (headers.some(h => h.includes('1 M') || h.includes('3 M') || h.includes('1 Y'))) {
      $table.find('tr').each((_: any, row: any) => {
        const $row = $(row);
        const cells = $row.find('td');
        const rowText = $row.text();
        
        // Look for "This Fund" row
        if (rowText.includes('This Fund') || rowText.includes('Fund')) {
          cells.each((j, cell: any) => {
            const header = headers[j] || '';
            const value = $(cell).text().trim();
            
            // Map headers to returns
            if (header.includes('1 M') || header === '1M') {
              const match = value.match(/([+-]?[\d.]+)%/);
              if (match) data.returns1M = parseFloat(match[1]);
            }
            if (header.includes('3 M') || header === '3M') {
              const match = value.match(/([+-]?[\d.]+)%/);
              if (match) data.returns3M = parseFloat(match[1]);
            }
            if (header.includes('6 M') || header === '6M') {
              const match = value.match(/([+-]?[\d.]+)%/);
              if (match) data.returns6M = parseFloat(match[1]);
            }
            if (header.includes('1 Y') || header === '1Y') {
              const match = value.match(/([+-]?[\d.]+)%/);
              if (match) data.returns1Y = parseFloat(match[1]);
            }
            if (header.includes('3 Y') || header === '3Y') {
              const match = value.match(/([+-]?[\d.]+)%/);
              if (match) data.returns3Y = parseFloat(match[1]);
            }
            if (header.includes('5 Y') || header === '5Y') {
              const match = value.match(/([+-]?[\d.]+)%/);
              if (match) data.returns5Y = parseFloat(match[1]);
            }
            if (header.includes('10 Y') || header === '10Y') {
              const match = value.match(/([+-]?[\d.]+)%/);
              if (match) data.returns10Y = parseFloat(match[1]);
            }
          });
        }
      });
    }
    
    // Check if this is the SIP returns table (Table index 2)
    // Headers: Period Invested for, Annualised Returns
    if (headers.some(h => h.includes('SIP') || h.includes('Annualised'))) {
      $table.find('tr').each((_: any, row: any) => {
        const $row = $(row);
        const cells = $row.find('td');
        const rowText = $row.text();
        
        // Look for period rows
        if (rowText.includes('3 Year') || rowText.includes('3Y')) {
          const annualisedCell = cells.filter((_, cell: any) => {
            const idx = $(cell).index();
            return headers[idx]?.includes('Annualised') || idx === cells.length - 1;
          }).last();
          const match = annualisedCell.text().match(/([+-]?[\d.]+)%/);
          if (match) data.sipReturns3Y = parseFloat(match[1]);
        }
        if (rowText.includes('5 Year') || rowText.includes('5Y')) {
          const annualisedCell = cells.filter((_, cell: any) => {
            const idx = $(cell).index();
            return headers[idx]?.includes('Annualised') || idx === cells.length - 1;
          }).last();
          const match = annualisedCell.text().match(/([+-]?[\d.]+)%/);
          if (match) data.sipReturns5Y = parseFloat(match[1]);
        }
        if (rowText.includes('10 Year') || rowText.includes('10Y')) {
          const annualisedCell = cells.filter((_, cell: any) => {
            const idx = $(cell).index();
            return headers[idx]?.includes('Annualised') || idx === cells.length - 1;
          }).last();
          const match = annualisedCell.text().match(/([+-]?[\d.]+)%/);
          if (match) data.sipReturns10Y = parseFloat(match[1]);
        }
      });
    }
  });
  
  // Extract from absolute returns table (Table index 1)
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
        // Look for Annualised Returns column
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
  
  return data;
}

/**
 * Extract risk ratios from Risk Ratios page
 */
export function extractRiskRatiosFromIDBIStructure(html: string): any {
  const $ = cheerio.load(html);
  const data: any = {};
  
  // Find all tables
  $('table tr').each((_: any, row: any) => {
    const $row = $(row);
    const cells = $row.find('td');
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
      if (rowText.includes(label)) {
        // Get value from next cell or last cell
        const valueCell = cells.eq(1).length > 0 ? cells.eq(1) : cells.last();
        const valueText = valueCell.text().trim();
        const match = valueText.match(/([+-]?[\d.]+)/);
        if (match && !data[key]) {
          data[key] = parseFloat(match[1]);
        }
      }
    }
  });
  
  return data;
}

/**
 * Extract allocations from Portfolio page
 */
export function extractAllocationsFromIDBIStructure(html: string): any {
  const $ = cheerio.load(html);
  const data: any = {};
  
  // Look for allocation tables
  $('table tr').each((_: any, row: any) => {
    const $row = $(row);
    const cells = $row.find('td');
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
      if (rowText.includes(label)) {
        const valueCell = cells.eq(1).length > 0 ? cells.eq(1) : cells.last();
        const valueText = valueCell.text().trim();
        const match = valueText.match(/([\d.]+)%?/);
        if (match && !data[key]) {
          data[key] = parseFloat(match[1]);
        }
      }
    }
  });
  
  return data;
}


