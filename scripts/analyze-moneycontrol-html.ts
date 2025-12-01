// Script to analyze Moneycontrol HTML files and identify data structures

import { logger } from '../lib/utils/logger';
import * as fs from 'fs';
import * as path from 'path';
import * as cheerio from 'cheerio';

/**
 * Analyze Moneycontrol HTML to find:
 * 1. JSON data structures
 * 2. Table structures
 * 3. CSS selectors for metrics
 * 4. Data attributes
 */
export function analyzeMoneycontrolHTML(filePath: string): void {
  logger.info(`Analyzing: ${filePath}`);
  
  if (!fs.existsSync(filePath)) {
    logger.error(`File not found: ${filePath}`);
    return;
  }
  
  const html = fs.readFileSync(filePath, 'utf-8');
  const $ = cheerio.load(html);
  
  const analysis: any = {
    file: path.basename(filePath),
    jsonData: [],
    tables: [],
    metrics: {},
    selectors: {},
  };
  
  // 1. Find JSON in script tags
  logger.info('Searching for JSON data...');
  $('script').each((i, script) => {
    const content = $(script).html() || '';
    
    // Look for JSON objects
    const jsonMatches = content.match(/\{[\s\S]{50,50000}\}/g);
    if (jsonMatches) {
      for (const match of jsonMatches) {
        try {
          const json = JSON.parse(match);
          
          // Check if it contains fund/stock data
          const keys = Object.keys(json);
          if (keys.some(k => 
            ['fund', 'scheme', 'nav', 'returns', 'stock', 'price', 'pe', 'roe'].some(term => 
              k.toLowerCase().includes(term)
            )
          )) {
            analysis.jsonData.push({
              size: match.length,
              keys: keys.slice(0, 20), // First 20 keys
              sample: JSON.stringify(json).substring(0, 500),
            });
            logger.info(`Found JSON data with keys: ${keys.slice(0, 10).join(', ')}`);
          }
        } catch (e) {
          // Not valid JSON
        }
      }
    }
  });
  
  // 2. Find all tables
  logger.info('Analyzing table structures...');
  $('table').each((i, table) => {
    const $table = $(table);
    const rows = $table.find('tr');
    const tableData: any = {
      index: i,
      rows: rows.length,
      headers: [],
      sampleRows: [],
    };
    
    // Get headers
    $table.find('th').each((_, th) => {
      tableData.headers.push($(th).text().trim());
    });
    
    // Get sample data rows
    rows.slice(0, 5).each((_, row) => {
      const cells: string[] = [];
      $(row).find('td').each((_, td) => {
        cells.push($(td).text().trim());
      });
      if (cells.length > 0) {
        tableData.sampleRows.push(cells);
      }
    });
    
    if (tableData.headers.length > 0 || tableData.sampleRows.length > 0) {
      analysis.tables.push(tableData);
    }
  });
  
  // 3. Find data attributes
  logger.info('Searching for data attributes...');
  $('[data-nav], [data-aum], [data-return], [data-sharpe], [data-beta], [data-name]').each((i, el) => {
    const $el = $(el);
    const attrs: any = {};
    $el.get(0)?.attribs && Object.keys($el.get(0).attribs).forEach(attr => {
      if (attr.startsWith('data-')) {
        attrs[attr] = $el.attr(attr);
      }
    });
    if (Object.keys(attrs).length > 0) {
      analysis.metrics[`element_${i}`] = {
        tag: $el.prop('tagName'),
        attrs,
        text: $el.text().trim().substring(0, 100),
      };
    }
  });
  
  // 4. Find common metric patterns
  logger.info('Searching for metric patterns...');
  const metricPatterns = [
    { name: 'NAV', selectors: ['.nav', '[class*="nav"]', 'td:contains("NAV")'] },
    { name: 'AUM', selectors: ['td:contains("AUM")', '[class*="aum"]'] },
    { name: 'Returns', selectors: ['td:contains("Return")', '[class*="return"]'] },
    { name: 'Sharpe', selectors: ['td:contains("Sharpe")', '[class*="sharpe"]'] },
    { name: 'Beta', selectors: ['td:contains("Beta")', '[class*="beta"]'] },
  ];
  
  metricPatterns.forEach(({ name, selectors }) => {
    for (const selector of selectors) {
      try {
        const $el = $(selector);
        if ($el.length > 0) {
          analysis.selectors[name] = {
            selector,
            count: $el.length,
            sample: $el.first().text().trim().substring(0, 100),
            parent: $el.first().parent().prop('tagName'),
            siblings: $el.first().siblings().length,
          };
          break;
        }
      } catch (e) {
        // Invalid selector
      }
    }
  });
  
  // Save analysis
  const outputFile = filePath.replace('.html', '-analysis.json');
  fs.writeFileSync(outputFile, JSON.stringify(analysis, null, 2));
  logger.info(`✅ Analysis saved to: ${outputFile}`);
  logger.info(`   - Found ${analysis.jsonData.length} JSON structures`);
  logger.info(`   - Found ${analysis.tables.length} tables`);
  logger.info(`   - Found ${Object.keys(analysis.metrics).length} data attributes`);
  logger.info(`   - Found ${Object.keys(analysis.selectors).length} metric selectors`);
}

// Run if called directly
if (require.main === module) {
  const htmlFiles = process.argv.slice(2);
  
  if (htmlFiles.length === 0) {
    // Look for HTML files in current directory
    const files = fs.readdirSync(process.cwd())
      .filter(f => f.endsWith('.html') && f.includes('moneycontrol'));
    
    if (files.length === 0) {
      logger.error('No Moneycontrol HTML files found. Please provide file paths or save HTML files in project root.');
      process.exit(1);
    }
    
    htmlFiles.push(...files.map(f => path.join(process.cwd(), f)));
  }
  
  htmlFiles.forEach(file => {
    analyzeMoneycontrolHTML(file);
  });
}



import { logger } from '../lib/utils/logger';
import * as fs from 'fs';
import * as path from 'path';
import * as cheerio from 'cheerio';

/**
 * Analyze Moneycontrol HTML to find:
 * 1. JSON data structures
 * 2. Table structures
 * 3. CSS selectors for metrics
 * 4. Data attributes
 */
export function analyzeMoneycontrolHTML(filePath: string): void {
  logger.info(`Analyzing: ${filePath}`);
  
  if (!fs.existsSync(filePath)) {
    logger.error(`File not found: ${filePath}`);
    return;
  }
  
  const html = fs.readFileSync(filePath, 'utf-8');
  const $ = cheerio.load(html);
  
  const analysis: any = {
    file: path.basename(filePath),
    jsonData: [],
    tables: [],
    metrics: {},
    selectors: {},
  };
  
  // 1. Find JSON in script tags
  logger.info('Searching for JSON data...');
  $('script').each((i, script) => {
    const content = $(script).html() || '';
    
    // Look for JSON objects
    const jsonMatches = content.match(/\{[\s\S]{50,50000}\}/g);
    if (jsonMatches) {
      for (const match of jsonMatches) {
        try {
          const json = JSON.parse(match);
          
          // Check if it contains fund/stock data
          const keys = Object.keys(json);
          if (keys.some(k => 
            ['fund', 'scheme', 'nav', 'returns', 'stock', 'price', 'pe', 'roe'].some(term => 
              k.toLowerCase().includes(term)
            )
          )) {
            analysis.jsonData.push({
              size: match.length,
              keys: keys.slice(0, 20), // First 20 keys
              sample: JSON.stringify(json).substring(0, 500),
            });
            logger.info(`Found JSON data with keys: ${keys.slice(0, 10).join(', ')}`);
          }
        } catch (e) {
          // Not valid JSON
        }
      }
    }
  });
  
  // 2. Find all tables
  logger.info('Analyzing table structures...');
  $('table').each((i, table) => {
    const $table = $(table);
    const rows = $table.find('tr');
    const tableData: any = {
      index: i,
      rows: rows.length,
      headers: [],
      sampleRows: [],
    };
    
    // Get headers
    $table.find('th').each((_, th) => {
      tableData.headers.push($(th).text().trim());
    });
    
    // Get sample data rows
    rows.slice(0, 5).each((_, row) => {
      const cells: string[] = [];
      $(row).find('td').each((_, td) => {
        cells.push($(td).text().trim());
      });
      if (cells.length > 0) {
        tableData.sampleRows.push(cells);
      }
    });
    
    if (tableData.headers.length > 0 || tableData.sampleRows.length > 0) {
      analysis.tables.push(tableData);
    }
  });
  
  // 3. Find data attributes
  logger.info('Searching for data attributes...');
  $('[data-nav], [data-aum], [data-return], [data-sharpe], [data-beta], [data-name]').each((i, el) => {
    const $el = $(el);
    const attrs: any = {};
    $el.get(0)?.attribs && Object.keys($el.get(0).attribs).forEach(attr => {
      if (attr.startsWith('data-')) {
        attrs[attr] = $el.attr(attr);
      }
    });
    if (Object.keys(attrs).length > 0) {
      analysis.metrics[`element_${i}`] = {
        tag: $el.prop('tagName'),
        attrs,
        text: $el.text().trim().substring(0, 100),
      };
    }
  });
  
  // 4. Find common metric patterns
  logger.info('Searching for metric patterns...');
  const metricPatterns = [
    { name: 'NAV', selectors: ['.nav', '[class*="nav"]', 'td:contains("NAV")'] },
    { name: 'AUM', selectors: ['td:contains("AUM")', '[class*="aum"]'] },
    { name: 'Returns', selectors: ['td:contains("Return")', '[class*="return"]'] },
    { name: 'Sharpe', selectors: ['td:contains("Sharpe")', '[class*="sharpe"]'] },
    { name: 'Beta', selectors: ['td:contains("Beta")', '[class*="beta"]'] },
  ];
  
  metricPatterns.forEach(({ name, selectors }) => {
    for (const selector of selectors) {
      try {
        const $el = $(selector);
        if ($el.length > 0) {
          analysis.selectors[name] = {
            selector,
            count: $el.length,
            sample: $el.first().text().trim().substring(0, 100),
            parent: $el.first().parent().prop('tagName'),
            siblings: $el.first().siblings().length,
          };
          break;
        }
      } catch (e) {
        // Invalid selector
      }
    }
  });
  
  // Save analysis
  const outputFile = filePath.replace('.html', '-analysis.json');
  fs.writeFileSync(outputFile, JSON.stringify(analysis, null, 2));
  logger.info(`✅ Analysis saved to: ${outputFile}`);
  logger.info(`   - Found ${analysis.jsonData.length} JSON structures`);
  logger.info(`   - Found ${analysis.tables.length} tables`);
  logger.info(`   - Found ${Object.keys(analysis.metrics).length} data attributes`);
  logger.info(`   - Found ${Object.keys(analysis.selectors).length} metric selectors`);
}

// Run if called directly
if (require.main === module) {
  const htmlFiles = process.argv.slice(2);
  
  if (htmlFiles.length === 0) {
    // Look for HTML files in current directory
    const files = fs.readdirSync(process.cwd())
      .filter(f => f.endsWith('.html') && f.includes('moneycontrol'));
    
    if (files.length === 0) {
      logger.error('No Moneycontrol HTML files found. Please provide file paths or save HTML files in project root.');
      process.exit(1);
    }
    
    htmlFiles.push(...files.map(f => path.join(process.cwd(), f)));
  }
  
  htmlFiles.forEach(file => {
    analyzeMoneycontrolHTML(file);
  });
}


