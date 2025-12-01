// Build comprehensive stock mapping from HTML file

import { buildStockMapping, StockLink } from '../lib/utils/stock-url-extractor';
import { logger } from '../lib/utils/logger';
import * as fs from 'fs';
import * as path from 'path';

const OUTPUT_DIR = path.join(process.cwd(), 'data');

async function buildComprehensiveStockMapping() {
  logger.info('Building comprehensive stock mapping from HTML...');
  const startTime = Date.now();
  
  try {
    const stockMap = await buildStockMapping();
    
    // Save to files
    if (!fs.existsSync(OUTPUT_DIR)) {
      fs.mkdirSync(OUTPUT_DIR, { recursive: true });
    }
    
    // Save as JSON array
    const stocksArray = Array.from(stockMap.values());
    fs.writeFileSync(
      path.join(OUTPUT_DIR, 'stock-mapping.json'),
      JSON.stringify(Object.fromEntries(stockMap), null, 2)
    );
    fs.writeFileSync(
      path.join(OUTPUT_DIR, 'all-stocks.json'),
      JSON.stringify(stocksArray, null, 2)
    );
    
    const duration = (Date.now() - startTime) / 1000;
    logger.info(`✅ Successfully built stock mapping!`);
    logger.info(`   Total unique stocks: ${stockMap.size}`);
    logger.info(`   Time taken: ${duration.toFixed(2)}s`);
    logger.info(`\n📁 Files saved:`);
    logger.info(`   - data/stock-mapping.json (unique stocks)`);
    logger.info(`   - data/all-stocks.json (all entries)`);
    logger.info(`\n🎉 Done! The mapping is now ready to use.`);
  } catch (error) {
    logger.error('Error building stock mapping:', error as Error);
    process.exit(1);
  }
}

buildComprehensiveStockMapping();



import { buildStockMapping, StockLink } from '../lib/utils/stock-url-extractor';
import { logger } from '../lib/utils/logger';
import * as fs from 'fs';
import * as path from 'path';

const OUTPUT_DIR = path.join(process.cwd(), 'data');

async function buildComprehensiveStockMapping() {
  logger.info('Building comprehensive stock mapping from HTML...');
  const startTime = Date.now();
  
  try {
    const stockMap = await buildStockMapping();
    
    // Save to files
    if (!fs.existsSync(OUTPUT_DIR)) {
      fs.mkdirSync(OUTPUT_DIR, { recursive: true });
    }
    
    // Save as JSON array
    const stocksArray = Array.from(stockMap.values());
    fs.writeFileSync(
      path.join(OUTPUT_DIR, 'stock-mapping.json'),
      JSON.stringify(Object.fromEntries(stockMap), null, 2)
    );
    fs.writeFileSync(
      path.join(OUTPUT_DIR, 'all-stocks.json'),
      JSON.stringify(stocksArray, null, 2)
    );
    
    const duration = (Date.now() - startTime) / 1000;
    logger.info(`✅ Successfully built stock mapping!`);
    logger.info(`   Total unique stocks: ${stockMap.size}`);
    logger.info(`   Time taken: ${duration.toFixed(2)}s`);
    logger.info(`\n📁 Files saved:`);
    logger.info(`   - data/stock-mapping.json (unique stocks)`);
    logger.info(`   - data/all-stocks.json (all entries)`);
    logger.info(`\n🎉 Done! The mapping is now ready to use.`);
  } catch (error) {
    logger.error('Error building stock mapping:', error as Error);
    process.exit(1);
  }
}

buildComprehensiveStockMapping();


