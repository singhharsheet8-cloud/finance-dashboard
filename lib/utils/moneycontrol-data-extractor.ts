// Advanced Moneycontrol data extractor - extracts data from JSON embedded in HTML

let cheerio: any;
try {
  cheerio = require('cheerio');
} catch {
  cheerio = null;
}

/**
 * Extract JSON data embedded in Moneycontrol HTML
 * Moneycontrol often embeds fund data in script tags as JSON
 */
export function extractJSONData(html: string): any {
  const data: any = {};
  
  if (!cheerio) return data;
  
  const $ = cheerio.load(html);
  
  // Look for JSON in script tags
  $('script').each((_: any, script: any) => {
    const content = $(script).html() || '';
    
    // Try to find JSON objects
    const jsonMatches = content.match(/\{[\s\S]{100,10000}\}/g);
    if (jsonMatches) {
      for (const match of jsonMatches) {
        try {
          const json = JSON.parse(match);
          
          // Look for fund data
          if (json.fund || json.scheme || json.nav || json.returns) {
            Object.assign(data, json);
          }
          
          // Look for performance data
          if (json.performance || json.returns || json.riskRatios) {
            Object.assign(data, json.performance || json.returns || json.riskRatios);
          }
        } catch (e) {
          // Not valid JSON, continue
        }
      }
    }
  });
  
  return data;
}

/**
 * Extract data from data attributes
 */
export function extractDataAttributes($: any): any {
  const data: any = {};
  
  // Look for data attributes
  $('[data-nav], [data-aum], [data-return], [data-sharpe]').each((_: any, el: any) => {
    const $el = $(el);
    const nav = $el.attr('data-nav');
    const aum = $el.attr('data-aum');
    const return3y = $el.attr('data-return-3y');
    const sharpe = $el.attr('data-sharpe');
    
    if (nav) data.nav = parseFloat(nav);
    if (aum) data.aum = parseFloat(aum);
    if (return3y) data.returns3Y = parseFloat(return3y);
    if (sharpe) data.sharpeRatio = parseFloat(sharpe);
  });
  
  return data;
}

/**
 * Extract data from structured tables
 */
export function extractFromTables($: any): any {
  const data: any = {};
  
  // Find all tables
  $('table').each((_: any, table: any) => {
    const $table = $(table);
    const rows = $table.find('tr');
    
    rows.each((_: any, row: any) => {
      const $row = $(row);
      const cells = $row.find('td, th');
      
      if (cells.length >= 2) {
        const label = cells.eq(0).text().trim().toLowerCase();
        const value = cells.eq(1).text().trim();
        
        // Map common labels to data fields
        if (label.includes('nav')) {
          const nav = parseFloat(value.replace(/[₹,\s]/g, ''));
          if (!isNaN(nav)) data.nav = nav;
        } else if (label.includes('aum') || label.includes('assets under management')) {
          const aum = parseFloat(value.replace(/[₹,\sCrLakh]/gi, ''));
          if (!isNaN(aum)) {
            data.aum = value.toLowerCase().includes('lakh') ? aum / 100 : aum;
          }
        } else if (label.includes('expense ratio') || label.includes('ter')) {
          const er = parseFloat(value.replace(/[%,\s]/g, ''));
          if (!isNaN(er)) data.expenseRatio = er;
        } else if (label.includes('3 year') || label.includes('3y')) {
          const ret = parseFloat(value.replace(/[%,\s]/g, ''));
          if (!isNaN(ret)) data.returns3Y = ret;
        } else if (label.includes('5 year') || label.includes('5y')) {
          const ret = parseFloat(value.replace(/[%,\s]/g, ''));
          if (!isNaN(ret)) data.returns5Y = ret;
        } else if (label.includes('beta')) {
          const beta = parseFloat(value.replace(/[,\s]/g, ''));
          if (!isNaN(beta)) data.beta = beta;
        } else if (label.includes('sharpe')) {
          const sharpe = parseFloat(value.replace(/[,\s]/g, ''));
          if (!isNaN(sharpe)) data.sharpeRatio = sharpe;
        } else if (label.includes('category')) {
          data.category = value;
        } else if (label.includes('benchmark')) {
          data.benchmark = value;
        }
      }
    });
  });
  
  return data;
}

/**
 * Comprehensive data extraction combining all methods
 */
export function extractAllData(html: string): any {
  if (!cheerio) return {};
  
  const $ = cheerio.load(html);
  const data: any = {};
  
  // Method 1: Extract from JSON
  const jsonData = extractJSONData(html);
  Object.assign(data, jsonData);
  
  // Method 2: Extract from data attributes
  const attrData = extractDataAttributes($);
  Object.assign(data, attrData);
  
  // Method 3: Extract from tables
  const tableData = extractFromTables($);
  Object.assign(data, tableData);
  
  return data;
}


