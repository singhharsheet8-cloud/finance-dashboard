// Script to build comprehensive fund mapping
// Run with: node scripts/build-fund-mapping.js

const { buildComprehensiveFundMapping } = require('../lib/utils/build-fund-mapping');

async function main() {
  console.log('Starting comprehensive fund mapping build...\n');
  
  try {
    const fundMap = await buildComprehensiveFundMapping();
    
    console.log(`\n✅ Successfully built fund mapping with ${fundMap.size} unique funds`);
    console.log('\nMapping saved to: data/fund-mapping.json');
    console.log('All funds list saved to: data/all-funds.json');
  } catch (error) {
    console.error('❌ Failed to build fund mapping:', error);
    process.exit(1);
  }
}

main();


// Run with: node scripts/build-fund-mapping.js

const { buildComprehensiveFundMapping } = require('../lib/utils/build-fund-mapping');

async function main() {
  console.log('Starting comprehensive fund mapping build...\n');
  
  try {
    const fundMap = await buildComprehensiveFundMapping();
    
    console.log(`\n✅ Successfully built fund mapping with ${fundMap.size} unique funds`);
    console.log('\nMapping saved to: data/fund-mapping.json');
    console.log('All funds list saved to: data/all-funds.json');
  } catch (error) {
    console.error('❌ Failed to build fund mapping:', error);
    process.exit(1);
  }
}

main();


