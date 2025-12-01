#!/usr/bin/env tsx
/**
 * Analyze which metrics come from Moneycontrol vs Morningstar vs GPT
 */

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

async function analyzeMetricsSources(schemeCode: string) {
  console.log(`\n📊 Analyzing Metrics Sources for ${schemeCode}\n`);
  console.log('='.repeat(70));
  
  try {
    const url = `${BASE_URL}/api/mf/detailed?schemeCode=${schemeCode}`;
    const response = await fetch(url, {
      signal: AbortSignal.timeout(120000),
    });
    
    if (!response.ok) {
      console.error(`❌ API returned ${response.status}`);
      return;
    }
    
    const data = await response.json();
    const gptCalculated = data.gptCalculated || [];
    
    // Define all possible metrics by category
    const categories = {
      'Basic Info': ['schemeCode', 'schemeName', 'category', 'nav', 'navDate', 'benchmark'],
      'Financial': ['aum', 'expenseRatio', 'fundManager', 'launchDate', 'exitLoad', 'minimumSIPAmount', 'minimumInvestmentAmount'],
      'Returns': ['returns1M', 'returns3M', 'returns6M', 'returns1Y', 'returns3Y', 'returns5Y', 'returns10Y'],
      'SIP Returns': ['sipReturns3Y', 'sipReturns5Y', 'sipReturns10Y'],
      'Risk Ratios': ['beta', 'sharpeRatio', 'sortinoRatio', 'jensensAlpha', 'treynorRatio', 'informationRatio', 'volatility', 'maximumDrawdown'],
      'Capture Ratios': ['upsideCaptureRatio', 'downsideCaptureRatio'],
      'Allocations': ['largeCapAllocation', 'midCapAllocation', 'smallCapAllocation', 'top10HoldingsConcentration', 'turnoverRatio'],
      'Portfolio': ['topSectors', 'topHoldings'],
    };
    
    console.log('\n📈 METRICS BY SOURCE:\n');
    
    // Metrics that are typically from Moneycontrol (not in GPT list)
    const moneycontrolMetrics: string[] = [];
    const morningstarMetrics: string[] = []; // These are often missing from Moneycontrol
    const gptMetrics: string[] = [];
    const missingMetrics: string[] = [];
    
    // Risk ratios that Morningstar typically has
    const morningstarTypicalMetrics = ['sortinoRatio', 'informationRatio', 'maximumDrawdown', 'upsideCaptureRatio', 'downsideCaptureRatio'];
    
    for (const [category, metrics] of Object.entries(categories)) {
      console.log(`\n${category}:`);
      
      for (const metric of metrics) {
        const value = data[metric];
        const hasValue = value !== undefined && value !== null && value !== 0 && 
                        (typeof value !== 'object' || (Array.isArray(value) && value.length > 0));
        
        if (hasValue) {
          if (gptCalculated.includes(metric)) {
            gptMetrics.push(metric);
            // Check if it's a Morningstar-typical metric that GPT calculated
            if (morningstarTypicalMetrics.includes(metric)) {
              console.log(`  ⚠️  ${metric}: 🤖 GPT (but should be from ⭐ Morningstar)`);
              morningstarMetrics.push(metric);
            } else {
              console.log(`  ✅ ${metric}: 🤖 GPT`);
              gptMetrics.push(metric);
            }
          } else {
            // Likely from Moneycontrol
            if (morningstarTypicalMetrics.includes(metric)) {
              console.log(`  ✅ ${metric}: ⭐ Morningstar`);
              morningstarMetrics.push(metric);
            } else {
              console.log(`  ✅ ${metric}: 💰 Moneycontrol`);
              moneycontrolMetrics.push(metric);
            }
          }
        } else {
          missingMetrics.push(metric);
          console.log(`  ❌ ${metric}: Missing`);
        }
      }
    }
    
    console.log('\n' + '='.repeat(70));
    console.log('\n📊 SUMMARY:\n');
    console.log(`💰 Moneycontrol: ${moneycontrolMetrics.length} metrics`);
    console.log(`   ${moneycontrolMetrics.slice(0, 10).join(', ')}${moneycontrolMetrics.length > 10 ? '...' : ''}`);
    
    console.log(`\n⭐ Morningstar: ${morningstarMetrics.length} metrics`);
    if (morningstarMetrics.length > 0) {
      console.log(`   ${morningstarMetrics.join(', ')}`);
    } else {
      console.log(`   ⚠️  No Morningstar metrics found (may not have been called or found data)`);
    }
    
    console.log(`\n🤖 GPT Calculated: ${gptMetrics.length} metrics`);
    console.log(`   ${gptMetrics.slice(0, 15).join(', ')}${gptMetrics.length > 15 ? '...' : ''}`);
    
    console.log(`\n❌ Missing: ${missingMetrics.length} metrics`);
    if (missingMetrics.length > 0) {
      console.log(`   ${missingMetrics.join(', ')}`);
    }
    
    console.log(`\n📈 Total Coverage: ${Object.values(categories).flat().length - missingMetrics.length}/${Object.values(categories).flat().length} (${Math.round((Object.values(categories).flat().length - missingMetrics.length) / Object.values(categories).flat().length * 100)}%)`);
    
    // Check if Morningstar was actually called
    console.log('\n' + '='.repeat(70));
    console.log('\n🔍 MORNINGSTAR INTEGRATION STATUS:\n');
    
    const morningstarTypicalInGpt = morningstarTypicalMetrics.filter(m => gptCalculated.includes(m));
    if (morningstarTypicalInGpt.length > 0) {
      console.log(`⚠️  ${morningstarTypicalInGpt.length} Morningstar-typical metrics were calculated by GPT:`);
      console.log(`   ${morningstarTypicalInGpt.join(', ')}`);
      console.log(`\n   This suggests:`);
      console.log(`   1. Morningstar scraper may not have been called`);
      console.log(`   2. Morningstar scraper may not have found the fund`);
      console.log(`   3. Morningstar scraper may not have extracted these metrics`);
    } else {
      const morningstarTypicalPresent = morningstarTypicalMetrics.filter(m => {
        const value = data[m];
        return value !== undefined && value !== null && value !== 0;
      });
      if (morningstarTypicalPresent.length > 0) {
        console.log(`✅ ${morningstarTypicalPresent.length} Morningstar-typical metrics found (not in GPT list):`);
        console.log(`   ${morningstarTypicalPresent.join(', ')}`);
        console.log(`\n   This suggests Morningstar scraper worked!`);
      } else {
        console.log(`⚠️  No Morningstar-typical metrics found`);
        console.log(`   Morningstar scraper may not have been called or found data`);
      }
    }
    
    console.log('\n' + '='.repeat(70));
    console.log('\n💡 RECOMMENDATIONS:\n');
    
    if (morningstarTypicalInGpt.length > 0) {
      console.log(`1. ⚠️  Verify Morningstar scraper is being called`);
      console.log(`2. ⚠️  Check if Morningstar search is finding the fund URL`);
      console.log(`3. ⚠️  Verify Morningstar HTML structure matches selectors`);
    }
    
    if (missingMetrics.length > 0) {
      console.log(`4. ⚠️  ${missingMetrics.length} metrics are missing - check if they're available on Moneycontrol/Morningstar`);
    }
    
    const totalPossible = Object.values(categories).flat().length;
    const coverage = ((totalPossible - missingMetrics.length) / totalPossible * 100);
    if (coverage >= 90) {
      console.log(`\n✅ Overall coverage is excellent (${Math.round(coverage)}%)`);
    } else if (coverage >= 70) {
      console.log(`\n⚠️  Overall coverage is good but could be improved (${Math.round(coverage)}%)`);
    } else {
      console.log(`\n❌ Overall coverage needs improvement (${Math.round(coverage)}%)`);
    }
    
  } catch (error: any) {
    console.error('❌ Error:', error.message);
  }
}

async function main() {
  const schemeCode = process.argv[2] || 'MPP002';
  await analyzeMetricsSources(schemeCode);
}

main().catch(console.error);


