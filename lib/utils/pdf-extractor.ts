// PDF extractor for Moneycontrol performance tracker PDFs
// Extracts fund links and scheme codes from PDF files

import { logger } from './logger';
import * as fs from 'fs';
import * as path from 'path';
import { FundLink } from './moneycontrol-performance-tracker-scraper';

/**
 * Extract text from PDF file
 * Uses pdftotext command-line tool (from poppler) as primary method
 * Falls back to pdf-parse if command-line tool is not available
 */
async function extractTextFromPDF(pdfPath: string): Promise<string> {
  try {
    // Method 1: Try pdftotext command-line tool (most reliable)
    const { execSync } = require('child_process');
    try {
      const text = execSync(`pdftotext "${pdfPath}" -`, { 
        encoding: 'utf-8',
        maxBuffer: 10 * 1024 * 1024, // 10MB buffer
        timeout: 30000 
      });
      if (text && text.trim().length > 100) {
        logger.debug('Successfully extracted text using pdftotext');
        return text;
      }
    } catch (cmdError) {
      logger.debug('pdftotext command failed, trying pdf-parse', cmdError as Error);
    }
    
    // Method 2: Fallback to pdf-parse library
    try {
      // pdf-parse might be exported differently in different versions
      let pdfParse: any;
      try {
        const pdfModule = await import('pdf-parse');
        pdfParse = pdfModule.default || pdfModule;
      } catch {
        pdfParse = require('pdf-parse');
      }
      
      // Try different ways to call it
      const dataBuffer = fs.readFileSync(pdfPath);
      let data: any;
      
      if (typeof pdfParse === 'function') {
        data = await pdfParse(dataBuffer);
      } else if (pdfParse.PDFParse && typeof pdfParse.PDFParse === 'function') {
        data = await pdfParse.PDFParse(dataBuffer);
      } else {
        // Try as a promise-returning function
        data = await Promise.resolve(pdfParse(dataBuffer));
      }
      
      return data?.text || '';
    } catch (parseError) {
      logger.warn('pdf-parse also failed', parseError as Error);
      throw new Error('Both pdftotext and pdf-parse failed');
    }
  } catch (error) {
    logger.error('Failed to parse PDF', error as Error);
    throw new Error(`PDF extraction failed: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Extract fund links from PDF text
 */
function extractFundLinksFromText(text: string, category: string): FundLink[] {
  const funds: FundLink[] = [];
  
  // Pattern 1: URLs in the text
  // Format: https://www.moneycontrol.com/mutual-funds/nav/fund-name-slug/SCHEMECODE
  const urlPattern = /https?:\/\/www\.moneycontrol\.com\/mutual-funds\/nav\/([^\/]+)\/([A-Z0-9]{3,10})/gi;
  const urlMatches = [...text.matchAll(urlPattern)];
  
  for (const match of urlMatches) {
    const url = match[0];
    const fundSlug = match[1];
    const schemeCode = match[2].toUpperCase();
    
    // Try to find fund name near the URL
    const urlIndex = text.indexOf(url);
    const contextBefore = text.substring(Math.max(0, urlIndex - 200), urlIndex);
    const contextAfter = text.substring(urlIndex, Math.min(text.length, urlIndex + 200));
    
    // Look for fund name patterns
    let fundName = '';
    const namePatterns = [
      /([A-Z][a-zA-Z\s&]+(?:Fund|Scheme|Plan)[^.]*)/g,
      /([A-Z][a-zA-Z\s&]+(?:Direct|Regular)[^.]*)/g,
    ];
    
    for (const pattern of namePatterns) {
      const nameMatches = [...contextBefore.matchAll(pattern)];
      if (nameMatches.length > 0) {
        fundName = nameMatches[nameMatches.length - 1][1].trim();
        break;
      }
    }
    
    // If no name found, reconstruct from slug
    if (!fundName) {
      fundName = fundSlug
        .split('-')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
    }
    
    // Determine plan type
    let planType: 'Direct Plan' | 'Regular Plan' | 'Unknown' = 'Unknown';
    const context = (contextBefore + contextAfter).toLowerCase();
    if (context.includes('direct plan') || context.includes('direct')) {
      planType = 'Direct Plan';
    } else if (context.includes('regular plan') || context.includes('regular')) {
      planType = 'Regular Plan';
    }
    
    // Try to extract NAV and returns from context
    const navMatch = contextAfter.match(/NAV[:\s]*([\d,]+\.?\d*)/i);
    const nav = navMatch ? parseFloat(navMatch[1].replace(/,/g, '')) : undefined;
    
    const returns: any = {};
    const returnsPattern = /([+-]?[\d,]+\.?\d*)%/g;
    const returnMatches = [...contextAfter.matchAll(returnsPattern)];
    
    // Try to extract returns (this is approximate)
    if (returnMatches.length > 0) {
      returns.returns1M = parseFloat(returnMatches[0]?.[1]?.replace(/,/g, ''));
      if (returnMatches.length > 1) returns.returns3M = parseFloat(returnMatches[1]?.[1]?.replace(/,/g, ''));
      if (returnMatches.length > 2) returns.returns6M = parseFloat(returnMatches[2]?.[1]?.replace(/,/g, ''));
      if (returnMatches.length > 3) returns.returns1Y = parseFloat(returnMatches[3]?.[1]?.replace(/,/g, ''));
      if (returnMatches.length > 4) returns.returns3Y = parseFloat(returnMatches[4]?.[1]?.replace(/,/g, ''));
      if (returnMatches.length > 5) returns.returns5Y = parseFloat(returnMatches[5]?.[1]?.replace(/,/g, ''));
      if (returnMatches.length > 6) returns.returns10Y = parseFloat(returnMatches[6]?.[1]?.replace(/,/g, ''));
    }
    
    funds.push({
      fundName: fundName || `Fund ${schemeCode}`,
      schemeCode,
      url,
      planType,
      category,
      nav,
      ...returns,
    });
  }
  
  // Pattern 2: Look for scheme codes and fund names in table format
  // This is a fallback if URLs aren't found
  if (funds.length === 0) {
    const schemeCodePattern = /\b([A-Z0-9]{3,10})\b/g;
    const schemeMatches = [...text.matchAll(schemeCodePattern)];
    
    for (const match of schemeMatches) {
      const schemeCode = match[1];
      
      // Skip if it's too short or looks like a date/other code
      if (schemeCode.length < 3 || /^\d{4}$/.test(schemeCode)) {
        continue;
      }
      
      // Try to find fund name near the scheme code
      const codeIndex = text.indexOf(schemeCode);
      const contextBefore = text.substring(Math.max(0, codeIndex - 300), codeIndex);
      const contextAfter = text.substring(codeIndex, Math.min(text.length, codeIndex + 300));
      
      // Look for fund name
      const nameMatch = contextBefore.match(/([A-Z][a-zA-Z\s&]+(?:Fund|Scheme|Plan|Cap)[^.]*)/);
      if (nameMatch) {
        const fundName = nameMatch[1].trim();
        
        // Try to construct URL
        const fundSlug = fundName
          .toLowerCase()
          .replace(/[^a-z0-9\s-]/g, '')
          .replace(/\s+/g, '-')
          .replace(/-+/g, '-')
          .replace(/^-|-$/g, '');
        
        const url = `https://www.moneycontrol.com/mutual-funds/nav/${fundSlug}/${schemeCode}`;
        
        funds.push({
          fundName,
          schemeCode,
          url,
          planType: 'Unknown',
          category,
        });
      }
    }
  }
  
  // Remove duplicates
  const uniqueFunds = new Map<string, FundLink>();
  for (const fund of funds) {
    if (!uniqueFunds.has(fund.schemeCode) || 
        (fund.planType === 'Direct Plan' && uniqueFunds.get(fund.schemeCode)?.planType !== 'Direct Plan')) {
      uniqueFunds.set(fund.schemeCode, fund);
    }
  }
  
  return Array.from(uniqueFunds.values());
}

/**
 * Extract fund links from a PDF file
 */
export async function extractFundLinksFromPDF(pdfPath: string, category: string): Promise<FundLink[]> {
  try {
    logger.info(`Extracting fund links from PDF: ${path.basename(pdfPath)}`);
    
    const text = await extractTextFromPDF(pdfPath);
    const funds = extractFundLinksFromText(text, category);
    
    logger.info(`  ✓ Extracted ${funds.length} funds from PDF`);
    return funds;
  } catch (error) {
    logger.error(`Failed to extract from PDF ${pdfPath}`, error as Error);
    return [];
  }
}

/**
 * Extract fund links from all PDFs in a directory
 */
export async function extractFundLinksFromAllPDFs(pdfDir: string): Promise<Map<string, FundLink>> {
  const fundMap = new Map<string, FundLink>();
  
  if (!fs.existsSync(pdfDir)) {
    logger.warn(`PDF directory does not exist: ${pdfDir}`);
    return fundMap;
  }
  
  const files = fs.readdirSync(pdfDir);
  const pdfFiles = files.filter(f => f.toLowerCase().endsWith('.pdf'));
  
  logger.info(`Found ${pdfFiles.length} PDF files to process`);
  
  for (const pdfFile of pdfFiles) {
    const pdfPath = path.join(pdfDir, pdfFile);
    
    // Determine category from filename
    let category = 'unknown';
    const filename = pdfFile.toLowerCase();
    if (filename.includes('large-cap')) category = 'large-cap-fund';
    else if (filename.includes('mid-cap')) category = 'mid-cap-fund';
    else if (filename.includes('small-cap')) category = 'small-cap-fund';
    else if (filename.includes('large-and-mid') || filename.includes('large & mid')) category = 'large-and-mid-cap-fund';
    else if (filename.includes('multi-cap')) category = 'multi-cap-fund';
    else if (filename.includes('flexi-cap')) category = 'flexi-cap-fund';
    else if (filename.includes('sectoral') || filename.includes('thematic')) category = 'sectoral-thematic';
    else if (filename.includes('elss')) category = 'elss';
    else if (filename.includes('value')) category = 'value-fund';
    else if (filename.includes('dividend-yield')) category = 'dividend-yield-fund';
    
    try {
      const funds = await extractFundLinksFromPDF(pdfPath, category);
      
      for (const fund of funds) {
        // Prefer Direct Plan if available
        const existing = fundMap.get(fund.schemeCode);
        if (!existing || (fund.planType === 'Direct Plan' && existing.planType !== 'Direct Plan')) {
          fundMap.set(fund.schemeCode, fund);
        }
      }
    } catch (error) {
      logger.warn(`Failed to process PDF: ${pdfFile}`, error as Error);
    }
  }
  
  logger.info(`\nExtracted ${fundMap.size} unique funds from PDFs`);
  return fundMap;
}





import { logger } from './logger';
import * as fs from 'fs';
import * as path from 'path';
import { FundLink } from './moneycontrol-performance-tracker-scraper';

/**
 * Extract text from PDF file
 * Uses pdftotext command-line tool (from poppler) as primary method
 * Falls back to pdf-parse if command-line tool is not available
 */
async function extractTextFromPDF(pdfPath: string): Promise<string> {
  try {
    // Method 1: Try pdftotext command-line tool (most reliable)
    const { execSync } = require('child_process');
    try {
      const text = execSync(`pdftotext "${pdfPath}" -`, { 
        encoding: 'utf-8',
        maxBuffer: 10 * 1024 * 1024, // 10MB buffer
        timeout: 30000 
      });
      if (text && text.trim().length > 100) {
        logger.debug('Successfully extracted text using pdftotext');
        return text;
      }
    } catch (cmdError) {
      logger.debug('pdftotext command failed, trying pdf-parse', cmdError as Error);
    }
    
    // Method 2: Fallback to pdf-parse library
    try {
      // pdf-parse might be exported differently in different versions
      let pdfParse: any;
      try {
        const pdfModule = await import('pdf-parse');
        pdfParse = pdfModule.default || pdfModule;
      } catch {
        pdfParse = require('pdf-parse');
      }
      
      // Try different ways to call it
      const dataBuffer = fs.readFileSync(pdfPath);
      let data: any;
      
      if (typeof pdfParse === 'function') {
        data = await pdfParse(dataBuffer);
      } else if (pdfParse.PDFParse && typeof pdfParse.PDFParse === 'function') {
        data = await pdfParse.PDFParse(dataBuffer);
      } else {
        // Try as a promise-returning function
        data = await Promise.resolve(pdfParse(dataBuffer));
      }
      
      return data?.text || '';
    } catch (parseError) {
      logger.warn('pdf-parse also failed', parseError as Error);
      throw new Error('Both pdftotext and pdf-parse failed');
    }
  } catch (error) {
    logger.error('Failed to parse PDF', error as Error);
    throw new Error(`PDF extraction failed: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Extract fund links from PDF text
 */
function extractFundLinksFromText(text: string, category: string): FundLink[] {
  const funds: FundLink[] = [];
  
  // Pattern 1: URLs in the text
  // Format: https://www.moneycontrol.com/mutual-funds/nav/fund-name-slug/SCHEMECODE
  const urlPattern = /https?:\/\/www\.moneycontrol\.com\/mutual-funds\/nav\/([^\/]+)\/([A-Z0-9]{3,10})/gi;
  const urlMatches = [...text.matchAll(urlPattern)];
  
  for (const match of urlMatches) {
    const url = match[0];
    const fundSlug = match[1];
    const schemeCode = match[2].toUpperCase();
    
    // Try to find fund name near the URL
    const urlIndex = text.indexOf(url);
    const contextBefore = text.substring(Math.max(0, urlIndex - 200), urlIndex);
    const contextAfter = text.substring(urlIndex, Math.min(text.length, urlIndex + 200));
    
    // Look for fund name patterns
    let fundName = '';
    const namePatterns = [
      /([A-Z][a-zA-Z\s&]+(?:Fund|Scheme|Plan)[^.]*)/g,
      /([A-Z][a-zA-Z\s&]+(?:Direct|Regular)[^.]*)/g,
    ];
    
    for (const pattern of namePatterns) {
      const nameMatches = [...contextBefore.matchAll(pattern)];
      if (nameMatches.length > 0) {
        fundName = nameMatches[nameMatches.length - 1][1].trim();
        break;
      }
    }
    
    // If no name found, reconstruct from slug
    if (!fundName) {
      fundName = fundSlug
        .split('-')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
    }
    
    // Determine plan type
    let planType: 'Direct Plan' | 'Regular Plan' | 'Unknown' = 'Unknown';
    const context = (contextBefore + contextAfter).toLowerCase();
    if (context.includes('direct plan') || context.includes('direct')) {
      planType = 'Direct Plan';
    } else if (context.includes('regular plan') || context.includes('regular')) {
      planType = 'Regular Plan';
    }
    
    // Try to extract NAV and returns from context
    const navMatch = contextAfter.match(/NAV[:\s]*([\d,]+\.?\d*)/i);
    const nav = navMatch ? parseFloat(navMatch[1].replace(/,/g, '')) : undefined;
    
    const returns: any = {};
    const returnsPattern = /([+-]?[\d,]+\.?\d*)%/g;
    const returnMatches = [...contextAfter.matchAll(returnsPattern)];
    
    // Try to extract returns (this is approximate)
    if (returnMatches.length > 0) {
      returns.returns1M = parseFloat(returnMatches[0]?.[1]?.replace(/,/g, ''));
      if (returnMatches.length > 1) returns.returns3M = parseFloat(returnMatches[1]?.[1]?.replace(/,/g, ''));
      if (returnMatches.length > 2) returns.returns6M = parseFloat(returnMatches[2]?.[1]?.replace(/,/g, ''));
      if (returnMatches.length > 3) returns.returns1Y = parseFloat(returnMatches[3]?.[1]?.replace(/,/g, ''));
      if (returnMatches.length > 4) returns.returns3Y = parseFloat(returnMatches[4]?.[1]?.replace(/,/g, ''));
      if (returnMatches.length > 5) returns.returns5Y = parseFloat(returnMatches[5]?.[1]?.replace(/,/g, ''));
      if (returnMatches.length > 6) returns.returns10Y = parseFloat(returnMatches[6]?.[1]?.replace(/,/g, ''));
    }
    
    funds.push({
      fundName: fundName || `Fund ${schemeCode}`,
      schemeCode,
      url,
      planType,
      category,
      nav,
      ...returns,
    });
  }
  
  // Pattern 2: Look for scheme codes and fund names in table format
  // This is a fallback if URLs aren't found
  if (funds.length === 0) {
    const schemeCodePattern = /\b([A-Z0-9]{3,10})\b/g;
    const schemeMatches = [...text.matchAll(schemeCodePattern)];
    
    for (const match of schemeMatches) {
      const schemeCode = match[1];
      
      // Skip if it's too short or looks like a date/other code
      if (schemeCode.length < 3 || /^\d{4}$/.test(schemeCode)) {
        continue;
      }
      
      // Try to find fund name near the scheme code
      const codeIndex = text.indexOf(schemeCode);
      const contextBefore = text.substring(Math.max(0, codeIndex - 300), codeIndex);
      const contextAfter = text.substring(codeIndex, Math.min(text.length, codeIndex + 300));
      
      // Look for fund name
      const nameMatch = contextBefore.match(/([A-Z][a-zA-Z\s&]+(?:Fund|Scheme|Plan|Cap)[^.]*)/);
      if (nameMatch) {
        const fundName = nameMatch[1].trim();
        
        // Try to construct URL
        const fundSlug = fundName
          .toLowerCase()
          .replace(/[^a-z0-9\s-]/g, '')
          .replace(/\s+/g, '-')
          .replace(/-+/g, '-')
          .replace(/^-|-$/g, '');
        
        const url = `https://www.moneycontrol.com/mutual-funds/nav/${fundSlug}/${schemeCode}`;
        
        funds.push({
          fundName,
          schemeCode,
          url,
          planType: 'Unknown',
          category,
        });
      }
    }
  }
  
  // Remove duplicates
  const uniqueFunds = new Map<string, FundLink>();
  for (const fund of funds) {
    if (!uniqueFunds.has(fund.schemeCode) || 
        (fund.planType === 'Direct Plan' && uniqueFunds.get(fund.schemeCode)?.planType !== 'Direct Plan')) {
      uniqueFunds.set(fund.schemeCode, fund);
    }
  }
  
  return Array.from(uniqueFunds.values());
}

/**
 * Extract fund links from a PDF file
 */
export async function extractFundLinksFromPDF(pdfPath: string, category: string): Promise<FundLink[]> {
  try {
    logger.info(`Extracting fund links from PDF: ${path.basename(pdfPath)}`);
    
    const text = await extractTextFromPDF(pdfPath);
    const funds = extractFundLinksFromText(text, category);
    
    logger.info(`  ✓ Extracted ${funds.length} funds from PDF`);
    return funds;
  } catch (error) {
    logger.error(`Failed to extract from PDF ${pdfPath}`, error as Error);
    return [];
  }
}

/**
 * Extract fund links from all PDFs in a directory
 */
export async function extractFundLinksFromAllPDFs(pdfDir: string): Promise<Map<string, FundLink>> {
  const fundMap = new Map<string, FundLink>();
  
  if (!fs.existsSync(pdfDir)) {
    logger.warn(`PDF directory does not exist: ${pdfDir}`);
    return fundMap;
  }
  
  const files = fs.readdirSync(pdfDir);
  const pdfFiles = files.filter(f => f.toLowerCase().endsWith('.pdf'));
  
  logger.info(`Found ${pdfFiles.length} PDF files to process`);
  
  for (const pdfFile of pdfFiles) {
    const pdfPath = path.join(pdfDir, pdfFile);
    
    // Determine category from filename
    let category = 'unknown';
    const filename = pdfFile.toLowerCase();
    if (filename.includes('large-cap')) category = 'large-cap-fund';
    else if (filename.includes('mid-cap')) category = 'mid-cap-fund';
    else if (filename.includes('small-cap')) category = 'small-cap-fund';
    else if (filename.includes('large-and-mid') || filename.includes('large & mid')) category = 'large-and-mid-cap-fund';
    else if (filename.includes('multi-cap')) category = 'multi-cap-fund';
    else if (filename.includes('flexi-cap')) category = 'flexi-cap-fund';
    else if (filename.includes('sectoral') || filename.includes('thematic')) category = 'sectoral-thematic';
    else if (filename.includes('elss')) category = 'elss';
    else if (filename.includes('value')) category = 'value-fund';
    else if (filename.includes('dividend-yield')) category = 'dividend-yield-fund';
    
    try {
      const funds = await extractFundLinksFromPDF(pdfPath, category);
      
      for (const fund of funds) {
        // Prefer Direct Plan if available
        const existing = fundMap.get(fund.schemeCode);
        if (!existing || (fund.planType === 'Direct Plan' && existing.planType !== 'Direct Plan')) {
          fundMap.set(fund.schemeCode, fund);
        }
      }
    } catch (error) {
      logger.warn(`Failed to process PDF: ${pdfFile}`, error as Error);
    }
  }
  
  logger.info(`\nExtracted ${fundMap.size} unique funds from PDFs`);
  return fundMap;
}

