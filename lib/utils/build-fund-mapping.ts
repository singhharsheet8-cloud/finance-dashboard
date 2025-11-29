// Comprehensive fund mapping builder
// Scrapes all performance tracker pages and builds a complete mapping

import { logger } from './logger';
import { scrapePerformanceTrackerPage, PERFORMANCE_TRACKER_CATEGORIES, FundLink } from './moneycontrol-performance-tracker-scraper';
import { extractFundLinksFromAllPDFs } from './pdf-extractor';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Build comprehensive fund mapping from all performance tracker pages
 * Also extracts from PDFs if available
 * Saves to a JSON file for persistence
 */
export async function buildComprehensiveFundMapping(): Promise<Map<string, FundLink>> {
  const fundMap = new Map<string, FundLink>();
  const allFunds: FundLink[] = [];
  
  logger.info('Building comprehensive fund mapping...\n');
  
  // Step 1: Extract from PDFs first (if available)
  logger.info('Step 1: Extracting fund links from PDFs...');
  try {
    const pdfDir = process.cwd();
    const pdfMap = await extractFundLinksFromAllPDFs(pdfDir);
    
    logger.info(`  ✓ Extracted ${pdfMap.size} funds from PDFs`);
    
    // Add PDF funds to map
    pdfMap.forEach((fund, schemeCode) => {
      fundMap.set(schemeCode, fund);
      allFunds.push(fund);
    });
  } catch (error) {
    logger.warn('  ⚠ PDF extraction failed or not available', error as Error);
  }
  
  // Step 2: Scrape performance tracker pages
  logger.info(`\nStep 2: Scraping performance tracker pages...`);
  logger.info(`Total categories to scrape: ${PERFORMANCE_TRACKER_CATEGORIES.length}`);
  
  let successCount = 0;
  let failCount = 0;
  
  for (let i = 0; i < PERFORMANCE_TRACKER_CATEGORIES.length; i++) {
    const category = PERFORMANCE_TRACKER_CATEGORIES[i];
    logger.info(`[${i + 1}/${PERFORMANCE_TRACKER_CATEGORIES.length}] Scraping category: ${category}`);
    
    try {
      const funds = await scrapePerformanceTrackerPage(category);
      
      logger.info(`  ✓ Found ${funds.length} funds in ${category}`);
      
      for (const fund of funds) {
        allFunds.push(fund);
        
        // Use scheme code as key, prefer Direct Plan if available
        const existing = fundMap.get(fund.schemeCode);
        if (!existing || (fund.planType === 'Direct Plan' && existing.planType !== 'Direct Plan')) {
          fundMap.set(fund.schemeCode, fund);
        } else if (existing && !existing.url && fund.url) {
          // Update if existing doesn't have URL but new one does
          fundMap.set(fund.schemeCode, fund);
        }
      }
      
      successCount++;
      
      // Add delay between requests to avoid rate limiting (except for last one)
      if (i < PERFORMANCE_TRACKER_CATEGORIES.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 2000)); // 2 second delay
      }
    } catch (error) {
      logger.error(`  ✗ Failed to scrape category ${category}`, error as Error);
      failCount++;
    }
  }
  
  logger.info(`\n=== Mapping Build Complete ===`);
  logger.info(`Total categories scraped: ${successCount}/${PERFORMANCE_TRACKER_CATEGORIES.length}`);
  logger.info(`Total unique funds found: ${fundMap.size}`);
  logger.info(`Total fund entries (including duplicates): ${allFunds.length}`);
  
  // Save to file for persistence
  await saveFundMappingToFile(fundMap, allFunds);
  
  return fundMap;
}

/**
 * Save fund mapping to JSON file
 */
async function saveFundMappingToFile(
  fundMap: Map<string, FundLink>,
  allFunds: FundLink[]
): Promise<void> {
  try {
    const dataDir = path.join(process.cwd(), 'data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    
    // Save as JSON (convert Map to Object)
    const mappingObject: Record<string, FundLink> = {};
    fundMap.forEach((fund, schemeCode) => {
      mappingObject[schemeCode] = fund;
    });
    
    const mappingFile = path.join(dataDir, 'fund-mapping.json');
    fs.writeFileSync(
      mappingFile,
      JSON.stringify(mappingObject, null, 2),
      'utf-8'
    );
    
    // Also save all funds (with duplicates) for reference
    const allFundsFile = path.join(dataDir, 'all-funds.json');
    fs.writeFileSync(
      allFundsFile,
      JSON.stringify(allFunds, null, 2),
      'utf-8'
    );
    
    logger.info(`\nFund mapping saved to: ${mappingFile}`);
    logger.info(`All funds list saved to: ${allFundsFile}`);
  } catch (error) {
    logger.error('Failed to save fund mapping to file', error as Error);
  }
}

/**
 * Load fund mapping from file
 */
export function loadFundMappingFromFile(): Map<string, FundLink> | null {
  try {
    const mappingFile = path.join(process.cwd(), 'data', 'fund-mapping.json');
    
    if (!fs.existsSync(mappingFile)) {
      return null;
    }
    
    const content = fs.readFileSync(mappingFile, 'utf-8');
    const mappingObject: Record<string, FundLink> = JSON.parse(content);
    
    const fundMap = new Map<string, FundLink>();
    Object.entries(mappingObject).forEach(([schemeCode, fund]) => {
      fundMap.set(schemeCode, fund);
    });
    
    logger.info(`Loaded ${fundMap.size} funds from cached mapping file`);
    return fundMap;
  } catch (error) {
    logger.error('Failed to load fund mapping from file', error as Error);
    return null;
  }
}

/**
 * Get or build fund mapping (uses cache if available and fresh)
 */
export async function getOrBuildFundMapping(forceRebuild = false): Promise<Map<string, FundLink>> {
  // Try to load from file first (unless force rebuild)
  if (!forceRebuild) {
    const cached = loadFundMappingFromFile();
    if (cached && cached.size > 0) {
      logger.info('Using cached fund mapping');
      return cached;
    }
  }
  
  // Build new mapping
  logger.info('Building new fund mapping...');
  return await buildComprehensiveFundMapping();
}

