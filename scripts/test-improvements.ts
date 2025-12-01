#!/usr/bin/env tsx
/**
 * Test improvements to Moneycontrol and Morningstar scrapers
 */

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

async function testImprovements(schemeCode: string) {
  console.log(`\n🧪 Testing Improvements for ${schemeCode}\n`);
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
    
    console.log('\n📊 RESULTS:\n');
    
    // Short-term returns
    console.log('Short-term Returns (should be from Moneycontrol):');
    const shortTermReturns = ['returns1M', 'returns3M', 'returns6M', 'returns1Y'];
    for (const metric of shortTermReturns) {
      const value = data[metric];
      const hasValue = value !== undefined && value !== null && value !== 0;
      const inGpt = gptCalculated.includes(metric);
      const icon = hasValue ? (inGpt ? '⚠️' : '✅') : '❌';
      const source = inGpt ? '(GPT)' : hasValue ? '(Moneycontrol)' : '(Missing)';
      console.log(`  ${icon} ${metric}: ${value ?? 'Missing'} ${source}`);
    }
    
    // Morningstar metrics
    console.log('\nMorningstar Metrics (should be from Morningstar, not GPT):');
    const morningstarMetrics = ['sortinoRatio', 'informationRatio', 'maximumDrawdown', 'upsideCaptureRatio', 'downsideCaptureRatio'];
    for (const metric of morningstarMetrics) {
      const value = data[metric];
      const hasValue = value !== undefined && value !== null && value !== 0;
      const inGpt = gptCalculated.includes(metric);
      const icon = hasValue ? (inGpt ? '⚠️' : '✅') : '❌';
      const source = inGpt ? '(GPT - should be Morningstar!)' : hasValue ? '(Morningstar)' : '(Missing)';
      console.log(`  ${icon} ${metric}: ${value ?? 'Missing'} ${source}`);
    }
    
    // Investment Info metrics
    console.log('\nInvestment Info Metrics (should be from Moneycontrol):');
    const investmentMetrics = ['launchDate', 'exitLoad', 'minimumSIPAmount', 'minimumInvestmentAmount'];
    for (const metric of investmentMetrics) {
      const value = data[metric];
      const hasValue = value !== undefined && value !== null && value !== 0;
      const inGpt = gptCalculated.includes(metric);
      const icon = hasValue ? (inGpt ? '⚠️' : '✅') : '❌';
      const source = inGpt ? '(GPT - should be Moneycontrol!)' : hasValue ? '(Moneycontrol)' : '(Missing)';
      console.log(`  ${icon} ${metric}: ${value ?? 'Missing'} ${source}`);
    }
    
    // Portfolio metrics
    console.log('\nPortfolio Metrics:');
    const topHoldings = data.topHoldings;
    const hasTopHoldings = Array.isArray(topHoldings) && topHoldings.length > 0;
    console.log(`  ${hasTopHoldings ? '✅' : '❌'} topHoldings: ${hasTopHoldings ? `${topHoldings.length} holdings` : 'Missing'}`);
    
    console.log('\n' + '='.repeat(70));
    console.log('\n📈 SUMMARY:\n');
    
    const totalMetrics = Object.keys(data).filter(k => k !== 'gptCalculated' && data[k] !== undefined && data[k] !== null && data[k] !== 0).length;
    const gptCount = gptCalculated.length;
    const morningstarInGpt = morningstarMetrics.filter(m => gptCalculated.includes(m)).length;
    const investmentInGpt = investmentMetrics.filter(m => gptCalculated.includes(m)).length;
    
    console.log(`Total Metrics: ${totalMetrics}`);
    console.log(`GPT Calculated: ${gptCount}`);
    console.log(`Morningstar metrics in GPT: ${morningstarInGpt}/5 (should be 0)`);
    console.log(`Investment Info metrics in GPT: ${investmentInGpt}/4 (should be 0)`);
    
    if (morningstarInGpt > 0 || investmentInGpt > 0) {
      console.log('\n⚠️  Some metrics are still being calculated by GPT that should come from scrapers!');
    } else {
      console.log('\n✅ All scraper metrics are being extracted correctly!');
    }
    
  } catch (error: any) {
    console.error('❌ Error:', error.message);
  }
}

async function main() {
  const schemeCode = process.argv[2] || 'MPP002';
  await testImprovements(schemeCode);
}

main().catch(console.error);


