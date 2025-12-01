# How to Extract 100% Metrics from Moneycontrol

## Current Status

**Problem**: We're only extracting ~23% of metrics because:
1. Moneycontrol uses dynamic JavaScript rendering
2. Data might be in hidden JSON structures
3. HTML structure varies between pages
4. Some data requires browser automation to load

## What I Need From You

### Option 1: Save HTML Files (BEST - Most Reliable)

**For Mutual Funds:**
1. Go to a Moneycontrol MF page (e.g., `https://www.moneycontrol.com/mutual-funds/nav/axis-elss-tax-saver-fund-direct-plan-growth/MAA00000N6`)
2. **Wait for the page to fully load** (all charts, tables visible)
3. Right-click → "Save Page As" → Choose "Web Page, Complete" or "HTML Only"
4. Save it in the project root with a name like: `moneycontrol-mf-example.html`
5. Do this for **2-3 different funds** (different categories: Large Cap, Mid Cap, ELSS)

**For Stocks:**
1. Go to a Moneycontrol stock page (e.g., `https://www.moneycontrol.com/india/stockpricequote/chemicals/himadrispecialitychemical/HCI01`)
2. **Wait for the page to fully load**
3. Right-click → "Save Page As" → "Web Page, Complete"
4. Save as: `moneycontrol-stock-example.html`
5. Do this for **2-3 different stocks**

**Why this helps:**
- I can see the exact HTML structure
- I can find hidden JSON data
- I can identify the correct CSS selectors
- I can see how data is organized

---

### Option 2: Use Browser Developer Tools

1. Open Moneycontrol page in Chrome/Firefox
2. Press `F12` to open Developer Tools
3. Go to **Network** tab
4. Refresh the page
5. Look for:
   - **XHR/Fetch requests** - might have API endpoints with JSON data
   - **Scripts** - might contain embedded JSON
   - **Documents** - check the main HTML response
6. **Copy the HTML** from Elements tab (right-click `<html>` → Copy → Copy outerHTML)
7. Save it as a file

**What to look for:**
- API calls like `/api/fund-data` or similar
- JSON in `<script>` tags
- Data attributes on elements

---

### Option 3: Enable Puppeteer (Browser Automation)

I can use Puppeteer to:
- Wait for JavaScript to render
- Extract data from fully loaded pages
- Handle dynamic content

**What you need to do:**
1. Make sure Puppeteer is installed: `npm install puppeteer`
2. The scraper will automatically use it if available
3. It's slower but more reliable

---

## What I'll Do With Your Help

Once you provide the HTML files, I will:

1. **Analyze the HTML structure**
   - Find exact CSS selectors for each metric
   - Locate hidden JSON data
   - Identify table structures

2. **Improve the scraper**
   - Add better selectors
   - Extract from JSON if available
   - Handle edge cases

3. **Test with your examples**
   - Verify all metrics are extracted
   - Fix any missing data

4. **Achieve 100% coverage**
   - All CSV metrics extracted
   - GPT fills only truly missing data

---

## Quick Test - What's Currently Missing?

Run this to see what we're missing:

```bash
# Test a fund
curl "http://localhost:3000/api/mf/detailed?schemeCode=120503" | jq 'keys'
```

Compare with your CSV to see which fields are missing.

---

## Recommended Approach

**Best: Option 1 (Save HTML files)**
- Most reliable
- I can analyze exact structure
- Works even if Moneycontrol changes their API

**Fast: Option 2 (Developer Tools)**
- Quick to get
- Can find API endpoints
- Might reveal JSON data sources

**Automatic: Option 3 (Puppeteer)**
- Already partially implemented
- Will work but slower
- Good for production

---

## Next Steps

1. **Save 2-3 MF HTML files** (different fund types)
2. **Save 2-3 Stock HTML files** (different sectors)
3. **Place them in project root**
4. **Tell me when done** - I'll analyze and improve extraction

---

## Expected Result

After improvements:
- ✅ **100% metric extraction** from Moneycontrol
- ✅ **GPT only for truly missing data** (rare edge cases)
- ✅ **Faster scraping** (better selectors)
- ✅ **More reliable** (handles variations)

---

**Status**: Waiting for HTML examples to analyze structure and improve extraction.



## Current Status

**Problem**: We're only extracting ~23% of metrics because:
1. Moneycontrol uses dynamic JavaScript rendering
2. Data might be in hidden JSON structures
3. HTML structure varies between pages
4. Some data requires browser automation to load

## What I Need From You

### Option 1: Save HTML Files (BEST - Most Reliable)

**For Mutual Funds:**
1. Go to a Moneycontrol MF page (e.g., `https://www.moneycontrol.com/mutual-funds/nav/axis-elss-tax-saver-fund-direct-plan-growth/MAA00000N6`)
2. **Wait for the page to fully load** (all charts, tables visible)
3. Right-click → "Save Page As" → Choose "Web Page, Complete" or "HTML Only"
4. Save it in the project root with a name like: `moneycontrol-mf-example.html`
5. Do this for **2-3 different funds** (different categories: Large Cap, Mid Cap, ELSS)

**For Stocks:**
1. Go to a Moneycontrol stock page (e.g., `https://www.moneycontrol.com/india/stockpricequote/chemicals/himadrispecialitychemical/HCI01`)
2. **Wait for the page to fully load**
3. Right-click → "Save Page As" → "Web Page, Complete"
4. Save as: `moneycontrol-stock-example.html`
5. Do this for **2-3 different stocks**

**Why this helps:**
- I can see the exact HTML structure
- I can find hidden JSON data
- I can identify the correct CSS selectors
- I can see how data is organized

---

### Option 2: Use Browser Developer Tools

1. Open Moneycontrol page in Chrome/Firefox
2. Press `F12` to open Developer Tools
3. Go to **Network** tab
4. Refresh the page
5. Look for:
   - **XHR/Fetch requests** - might have API endpoints with JSON data
   - **Scripts** - might contain embedded JSON
   - **Documents** - check the main HTML response
6. **Copy the HTML** from Elements tab (right-click `<html>` → Copy → Copy outerHTML)
7. Save it as a file

**What to look for:**
- API calls like `/api/fund-data` or similar
- JSON in `<script>` tags
- Data attributes on elements

---

### Option 3: Enable Puppeteer (Browser Automation)

I can use Puppeteer to:
- Wait for JavaScript to render
- Extract data from fully loaded pages
- Handle dynamic content

**What you need to do:**
1. Make sure Puppeteer is installed: `npm install puppeteer`
2. The scraper will automatically use it if available
3. It's slower but more reliable

---

## What I'll Do With Your Help

Once you provide the HTML files, I will:

1. **Analyze the HTML structure**
   - Find exact CSS selectors for each metric
   - Locate hidden JSON data
   - Identify table structures

2. **Improve the scraper**
   - Add better selectors
   - Extract from JSON if available
   - Handle edge cases

3. **Test with your examples**
   - Verify all metrics are extracted
   - Fix any missing data

4. **Achieve 100% coverage**
   - All CSV metrics extracted
   - GPT fills only truly missing data

---

## Quick Test - What's Currently Missing?

Run this to see what we're missing:

```bash
# Test a fund
curl "http://localhost:3000/api/mf/detailed?schemeCode=120503" | jq 'keys'
```

Compare with your CSV to see which fields are missing.

---

## Recommended Approach

**Best: Option 1 (Save HTML files)**
- Most reliable
- I can analyze exact structure
- Works even if Moneycontrol changes their API

**Fast: Option 2 (Developer Tools)**
- Quick to get
- Can find API endpoints
- Might reveal JSON data sources

**Automatic: Option 3 (Puppeteer)**
- Already partially implemented
- Will work but slower
- Good for production

---

## Next Steps

1. **Save 2-3 MF HTML files** (different fund types)
2. **Save 2-3 Stock HTML files** (different sectors)
3. **Place them in project root**
4. **Tell me when done** - I'll analyze and improve extraction

---

## Expected Result

After improvements:
- ✅ **100% metric extraction** from Moneycontrol
- ✅ **GPT only for truly missing data** (rare edge cases)
- ✅ **Faster scraping** (better selectors)
- ✅ **More reliable** (handles variations)

---

**Status**: Waiting for HTML examples to analyze structure and improve extraction.


