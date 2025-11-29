# What You Need to Do for 100% Metric Extraction

## 🎯 The Problem

Currently extracting only **23% of metrics** because:
- Moneycontrol uses dynamic JavaScript
- Data structure varies
- Need exact HTML examples to improve

## ✅ What You Need to Do

### Step 1: Save Moneycontrol HTML Files

**For Mutual Funds (2-3 examples):**
1. Open: `https://www.moneycontrol.com/mutual-funds/nav/axis-elss-tax-saver-fund-direct-plan-growth/MAA00000N6`
2. **Wait for page to fully load** (all data visible)
3. Right-click → "Save Page As" → "Web Page, Complete"
4. Save as: `moneycontrol-mf-example-1.html` in project root
5. Repeat for 2-3 different funds

**For Stocks (2-3 examples):**
1. Open: `https://www.moneycontrol.com/india/stockpricequote/chemicals/himadrispecialitychemical/HCI01`
2. **Wait for page to fully load**
3. Right-click → "Save Page As" → "Web Page, Complete"
4. Save as: `moneycontrol-stock-example-1.html` in project root
5. Repeat for 2-3 different stocks

### Step 2: Run Analysis

```bash
npx tsx scripts/analyze-moneycontrol-html.ts moneycontrol-mf-example-1.html
```

This will show me:
- JSON data structures
- Table structures
- CSS selectors
- Data attributes

### Step 3: I'll Improve the Scraper

Once I have the HTML files, I'll:
1. Analyze exact structure
2. Find all data sources
3. Improve selectors
4. Extract 100% of metrics

## 🚀 Alternative: Use Puppeteer (Automatic)

If you want me to use browser automation:

```bash
npm install puppeteer
```

I'll automatically:
- Wait for JavaScript to render
- Extract from fully loaded pages
- Handle dynamic content

## 📊 Expected Result

After improvements:
- ✅ **100% metric extraction**
- ✅ **Faster scraping**
- ✅ **More reliable**

---

**Status**: Waiting for HTML examples to analyze and improve extraction.
