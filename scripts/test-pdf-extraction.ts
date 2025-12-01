// Test script to extract from one PDF
import { extractFundLinksFromPDF } from '../lib/utils/pdf-extractor';
import * as path from 'path';

async function test() {
  const pdfPath = path.join(process.cwd(), 'Historic Returns - large cap fund,large cap fund Performance Tracker_ Mutual funds with highest returns - Moneycontrol.com.pdf');
  
  console.log('Testing PDF extraction...');
  console.log(`PDF: ${path.basename(pdfPath)}\n`);
  
  try {
    const funds = await extractFundLinksFromPDF(pdfPath, 'large-cap-fund');
    
    console.log(`✅ Extracted ${funds.length} funds\n`);
    
    if (funds.length > 0) {
      console.log('Sample funds:');
      funds.slice(0, 5).forEach((fund, i) => {
        console.log(`\n${i + 1}. ${fund.fundName}`);
        console.log(`   Scheme Code: ${fund.schemeCode}`);
        console.log(`   URL: ${fund.url}`);
        console.log(`   Plan: ${fund.planType}`);
      });
    } else {
      console.log('⚠️  No funds extracted. Check the PDF format.');
    }
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

test();


import { extractFundLinksFromPDF } from '../lib/utils/pdf-extractor';
import * as path from 'path';

async function test() {
  const pdfPath = path.join(process.cwd(), 'Historic Returns - large cap fund,large cap fund Performance Tracker_ Mutual funds with highest returns - Moneycontrol.com.pdf');
  
  console.log('Testing PDF extraction...');
  console.log(`PDF: ${path.basename(pdfPath)}\n`);
  
  try {
    const funds = await extractFundLinksFromPDF(pdfPath, 'large-cap-fund');
    
    console.log(`✅ Extracted ${funds.length} funds\n`);
    
    if (funds.length > 0) {
      console.log('Sample funds:');
      funds.slice(0, 5).forEach((fund, i) => {
        console.log(`\n${i + 1}. ${fund.fundName}`);
        console.log(`   Scheme Code: ${fund.schemeCode}`);
        console.log(`   URL: ${fund.url}`);
        console.log(`   Plan: ${fund.planType}`);
      });
    } else {
      console.log('⚠️  No funds extracted. Check the PDF format.');
    }
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

test();


