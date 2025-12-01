// Script to build comprehensive fund mapping
// Extracts from PDFs AND scrapes performance tracker pages

import { buildComprehensiveFundMapping } from '../lib/utils/build-fund-mapping';

async function main() {
  console.log('🚀 Starting comprehensive fund mapping build...\n');
  console.log('This will:');
  console.log('  1. Extract fund links from all PDFs');
  console.log('  2. Scrape all performance tracker pages');
  console.log('  3. Build a complete mapping');
  console.log('  4. Save to data/fund-mapping.json\n');
  
  try {
    const startTime = Date.now();
    const fundMap = await buildComprehensiveFundMapping();
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    
    console.log(`\n✅ Successfully built fund mapping!`);
    console.log(`   Total unique funds: ${fundMap.size}`);
    console.log(`   Time taken: ${duration}s`);
    console.log(`\n📁 Files saved:`);
    console.log(`   - data/fund-mapping.json (unique funds)`);
    console.log(`   - data/all-funds.json (all entries)`);
    console.log(`\n🎉 Done! The mapping is now ready to use.`);
  } catch (error) {
    console.error('❌ Failed to build fund mapping:', error);
    process.exit(1);
  }
}

main();


// Extracts from PDFs AND scrapes performance tracker pages

import { buildComprehensiveFundMapping } from '../lib/utils/build-fund-mapping';

async function main() {
  console.log('🚀 Starting comprehensive fund mapping build...\n');
  console.log('This will:');
  console.log('  1. Extract fund links from all PDFs');
  console.log('  2. Scrape all performance tracker pages');
  console.log('  3. Build a complete mapping');
  console.log('  4. Save to data/fund-mapping.json\n');
  
  try {
    const startTime = Date.now();
    const fundMap = await buildComprehensiveFundMapping();
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    
    console.log(`\n✅ Successfully built fund mapping!`);
    console.log(`   Total unique funds: ${fundMap.size}`);
    console.log(`   Time taken: ${duration}s`);
    console.log(`\n📁 Files saved:`);
    console.log(`   - data/fund-mapping.json (unique funds)`);
    console.log(`   - data/all-funds.json (all entries)`);
    console.log(`\n🎉 Done! The mapping is now ready to use.`);
  } catch (error) {
    console.error('❌ Failed to build fund mapping:', error);
    process.exit(1);
  }
}

main();


