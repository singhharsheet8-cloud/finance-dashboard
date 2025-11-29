# 🧪 Test the APIs Now!

## ✅ Server Status
The dev server should be running at: **http://localhost:3000**

## 🧪 Test Commands

### 1. Test Mutual Fund (IDBI)
```bash
curl "http://localhost:3000/api/mf/detailed?schemeCode=MIB092" | jq '.'
```

Or in browser:
```
http://localhost:3000/api/mf/detailed?schemeCode=MIB092
```

### 2. Test Stock (SRF)
```bash
curl "http://localhost:3000/api/stocks/detailed?symbol=SRF" | jq '.'
```

Or in browser:
```
http://localhost:3000/api/stocks/detailed?symbol=SRF
```

## 📊 What to Check

1. **Does it return data?** (not an error)
2. **What metrics are present?** (count the keys)
3. **What metrics are missing?** (compare to CSV)
4. **Any errors in response?** (check error field)

## 📋 Report Back

Tell me:
- ✅ What metrics ARE extracted?
- ❌ What metrics are MISSING?
- 🔴 Any errors?

Then I'll fix whatever's not working!
