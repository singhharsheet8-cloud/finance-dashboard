// Enhanced MF data fetcher that combines basic data with detailed metrics

import type { MutualFund } from '@/lib/types';
import { getMFDetails } from '../indian-mf-api';
import { logger } from '@/lib/utils/logger';

/**
 * Get comprehensive MF data with all detailed metrics
 * Combines basic NAV data with detailed risk metrics, allocations, etc.
 */
export async function getComprehensiveMFData(schemeCode: string): Promise<MutualFund | null> {
  try {
    // Fetch basic MF data first
    const basicData = await getMFDetails(schemeCode);
    
    if (!basicData) {
      logger.warn(`No basic data found for ${schemeCode}`);
      return null;
    }
    
    // Fetch detailed metrics from Moneycontrol
    let detailedData: Partial<MutualFund> = {};
    
    try {
      const response = await fetch(`/api/mf/detailed?schemeCode=${encodeURIComponent(schemeCode)}`, {
        next: { revalidate: 21600 }, // 6 hours
      });
      
      if (response.ok) {
        detailedData = await response.json();
      } else {
        logger.warn(`Failed to fetch detailed metrics for ${schemeCode}: ${response.status}`);
      }
    } catch (error) {
      logger.error(`Error fetching detailed metrics for ${schemeCode}`, error as Error);
      // Continue with basic data only
    }
    
    // Merge basic and detailed data
    const comprehensive: MutualFund = {
      schemeCode: basicData.schemeCode,
      schemeName: detailedData.schemeName || basicData.schemeName,
      category: detailedData.category || basicData.category,
      nav: basicData.nav,
      navDate: basicData.navDate,
      benchmark: detailedData.benchmark,
      
      // Returns - prefer detailed, fallback to basic
      returns1M: basicData.returns?.['1M'],
      returns3M: basicData.returns?.['3M'],
      returns6M: basicData.returns?.['6M'],
      returns1Y: detailedData.returns1Y || basicData.returns?.['1Y'],
      returns3Y: detailedData.returns3Y || basicData.returns?.['3Y'],
      returns5Y: detailedData.returns5Y || basicData.returns?.['5Y'],
      returns10Y: detailedData.returns10Y,
      
      // SIP Returns (only from detailed)
      sipReturns3Y: detailedData.sipReturns3Y,
      sipReturns5Y: detailedData.sipReturns5Y,
      sipReturns10Y: detailedData.sipReturns10Y,
      
      // Risk Ratios (only from detailed)
      beta: detailedData.beta,
      sharpeRatio: detailedData.sharpeRatio || basicData.sharpeRatio,
      sortinoRatio: detailedData.sortinoRatio,
      jensensAlpha: detailedData.jensensAlpha,
      treynorRatio: detailedData.treynorRatio,
      volatility: detailedData.volatility || basicData.standardDeviation,
      maximumDrawdown: detailedData.maximumDrawdown,
      
      // Capture Ratios
      upsideCaptureRatio: detailedData.upsideCaptureRatio,
      downsideCaptureRatio: detailedData.downsideCaptureRatio,
      
      // Allocations
      largeCapAllocation: detailedData.largeCapAllocation,
      midCapAllocation: detailedData.midCapAllocation,
      smallCapAllocation: detailedData.smallCapAllocation,
      top10HoldingsConcentration: detailedData.top10HoldingsConcentration,
      
      // Fund Details
      expenseRatio: detailedData.expenseRatio || basicData.expenseRatio,
      exitLoad: basicData.exitLoad,
      fundManager: basicData.fundManager,
      aum: detailedData.aum || basicData.aum,
      turnoverRatio: detailedData.turnoverRatio,
      
      // Sector Allocations
      topSectors: detailedData.topSectors,
    };
    
    logger.info(`Comprehensive MF data compiled for ${schemeCode}`, {
      schemeCode,
      hasBasicData: !!basicData,
      hasDetailedData: Object.keys(detailedData).length > 0,
      metricsCount: Object.keys(comprehensive).length,
    });
    
    return comprehensive;
  } catch (error) {
    logger.error(`Error getting comprehensive MF data for ${schemeCode}`, error as Error);
    return null;
  }
}



import type { MutualFund } from '@/lib/types';
import { getMFDetails } from '../indian-mf-api';
import { logger } from '@/lib/utils/logger';

/**
 * Get comprehensive MF data with all detailed metrics
 * Combines basic NAV data with detailed risk metrics, allocations, etc.
 */
export async function getComprehensiveMFData(schemeCode: string): Promise<MutualFund | null> {
  try {
    // Fetch basic MF data first
    const basicData = await getMFDetails(schemeCode);
    
    if (!basicData) {
      logger.warn(`No basic data found for ${schemeCode}`);
      return null;
    }
    
    // Fetch detailed metrics from Moneycontrol
    let detailedData: Partial<MutualFund> = {};
    
    try {
      const response = await fetch(`/api/mf/detailed?schemeCode=${encodeURIComponent(schemeCode)}`, {
        next: { revalidate: 21600 }, // 6 hours
      });
      
      if (response.ok) {
        detailedData = await response.json();
      } else {
        logger.warn(`Failed to fetch detailed metrics for ${schemeCode}: ${response.status}`);
      }
    } catch (error) {
      logger.error(`Error fetching detailed metrics for ${schemeCode}`, error as Error);
      // Continue with basic data only
    }
    
    // Merge basic and detailed data
    const comprehensive: MutualFund = {
      schemeCode: basicData.schemeCode,
      schemeName: detailedData.schemeName || basicData.schemeName,
      category: detailedData.category || basicData.category,
      nav: basicData.nav,
      navDate: basicData.navDate,
      benchmark: detailedData.benchmark,
      
      // Returns - prefer detailed, fallback to basic
      returns1M: basicData.returns?.['1M'],
      returns3M: basicData.returns?.['3M'],
      returns6M: basicData.returns?.['6M'],
      returns1Y: detailedData.returns1Y || basicData.returns?.['1Y'],
      returns3Y: detailedData.returns3Y || basicData.returns?.['3Y'],
      returns5Y: detailedData.returns5Y || basicData.returns?.['5Y'],
      returns10Y: detailedData.returns10Y,
      
      // SIP Returns (only from detailed)
      sipReturns3Y: detailedData.sipReturns3Y,
      sipReturns5Y: detailedData.sipReturns5Y,
      sipReturns10Y: detailedData.sipReturns10Y,
      
      // Risk Ratios (only from detailed)
      beta: detailedData.beta,
      sharpeRatio: detailedData.sharpeRatio || basicData.sharpeRatio,
      sortinoRatio: detailedData.sortinoRatio,
      jensensAlpha: detailedData.jensensAlpha,
      treynorRatio: detailedData.treynorRatio,
      volatility: detailedData.volatility || basicData.standardDeviation,
      maximumDrawdown: detailedData.maximumDrawdown,
      
      // Capture Ratios
      upsideCaptureRatio: detailedData.upsideCaptureRatio,
      downsideCaptureRatio: detailedData.downsideCaptureRatio,
      
      // Allocations
      largeCapAllocation: detailedData.largeCapAllocation,
      midCapAllocation: detailedData.midCapAllocation,
      smallCapAllocation: detailedData.smallCapAllocation,
      top10HoldingsConcentration: detailedData.top10HoldingsConcentration,
      
      // Fund Details
      expenseRatio: detailedData.expenseRatio || basicData.expenseRatio,
      exitLoad: basicData.exitLoad,
      fundManager: basicData.fundManager,
      aum: detailedData.aum || basicData.aum,
      turnoverRatio: detailedData.turnoverRatio,
      
      // Sector Allocations
      topSectors: detailedData.topSectors,
    };
    
    logger.info(`Comprehensive MF data compiled for ${schemeCode}`, {
      schemeCode,
      hasBasicData: !!basicData,
      hasDetailedData: Object.keys(detailedData).length > 0,
      metricsCount: Object.keys(comprehensive).length,
    });
    
    return comprehensive;
  } catch (error) {
    logger.error(`Error getting comprehensive MF data for ${schemeCode}`, error as Error);
    return null;
  }
}

