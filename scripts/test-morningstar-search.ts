#!/usr/bin/env tsx
/**
 * Test Morningstar search directly
 */

import * as cheerio from 'cheerio';
import axios from 'axios';

async function testMorningstarSearch() {
  const queries = [
    'Parag Parikh Flexi Cap Fund',
    'Parag Parikh Flexi Cap',
    'MPP002',
  ];
  
  for (const query of queries) {
    console.log(`\n🔍 Testing search: "${query}"`);
    try {
      const searchUrl = `https://www.morningstar.in/mutual-funds/search?q=${encodeURIComponent(query)}`;
      console.log(`URL: ${searchUrl}`);
      
      const response = await axios.get(searchUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9',
        },
        timeout: 15000,
        validateStatus: (status) => status < 500,
      });
      
      console.log(`Status: ${response.status}`);
      console.log(`Content length: ${response.data.length}`);
      
      const $ = cheerio.load(response.data);
      
      // Find all links
      const links = $('a[href*="/mutual-funds/"], a[href*="/funds/"]');
      console.log(`Found ${links.length} fund links`);
      
      links.slice(0, 10).each((i, el) => {
        const $el = $(el);
        const href = $el.attr('href');
        const text = $el.text().trim();
        console.log(`  ${i + 1}. ${text.substring(0, 60)} -> ${href}`);
      });
      
      // Check page title
      const title = $('title').text();
      console.log(`Page title: ${title.substring(0, 100)}`);
      
    } catch (error: any) {
      console.error(`Error: ${error.message}`);
    }
  }
}

testMorningstarSearch().catch(console.error);


