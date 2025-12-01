# OpenAI Cost Prediction & Analysis

## 📊 Current Implementation Overview

### Models Used
1. **GPT-5** (Primary for insights)
   - Input: $0.25 per million tokens
   - Output: $2.00 per million tokens
   - Cached input: $0.025 per million tokens (90% savings)
   - Max tokens: 2000

2. **GPT-5.1** (For web search - missing metrics)
   - Input: $1.25 per million tokens
   - Output: $10.00 per million tokens
   - Cached input: $0.125 per million tokens
   - Max completion tokens: 2000

3. **GPT-5-mini** (Fallback)
   - Input: $0.25 per million tokens
   - Output: $2.00 per million tokens
   - Max tokens: 500

### Caching Strategy
- **Cache TTL**: 1 hour (3,600,000ms)
- **Cache Key**: Based on model, prompt (first 50 chars), data (first 100 chars), web search flag
- **Cache Storage**: In-memory (MemoryCache, max 1000 entries)
- **HTTP Cache**: 1 hour (s-maxage=3600, stale-while-revalidate=7200)

### On-Demand Generation
✅ **AI insights are now on-demand only** - Generated only when user clicks "Generate AI Insights" button
- No automatic generation on page load
- Cached responses reused for 1 hour
- Significantly reduces unnecessary API calls

---

## 💰 Cost Estimation Scenarios

### Scenario 1: Light Usage (Personal/Small Team)
**Assumptions:**
- 10 unique users per day
- Each user generates 5 insights per day (MF, Stock, IPO)
- 50 insights/day total
- 30% cache hit rate (after first day)
- Average prompt: 1,500 tokens
- Average completion: 800 tokens

**Daily Costs:**
- **GPT-5 (Insights)**: 50 insights × 1,500 tokens = 75,000 input tokens
  - First call: 50 × 1,500 = 75,000 tokens × $0.25/1M = **$0.01875**
  - Cached calls (30%): 15 × 1,500 = 22,500 tokens × $0.025/1M = **$0.00056**
  - Output: 50 × 800 = 40,000 tokens × $2.00/1M = **$0.08**
  - **Total GPT-5: $0.099/day**

- **GPT-5.1 (Missing Metrics)**: 10% of calls need web search
  - 5 calls × 2,000 tokens = 10,000 input tokens × $1.25/1M = **$0.0125**
  - Output: 5 × 1,000 tokens = 5,000 tokens × $10.00/1M = **$0.05**
  - **Total GPT-5.1: $0.0625/day**

**Monthly Cost:**
- GPT-5: $0.099 × 30 = **$2.97**
- GPT-5.1: $0.0625 × 30 = **$1.88**
- **Total: ~$4.85/month**

---

### Scenario 2: Moderate Usage (Growing User Base)
**Assumptions:**
- 100 unique users per day
- Each user generates 3 insights per day
- 300 insights/day total
- 40% cache hit rate
- Average prompt: 1,500 tokens
- Average completion: 800 tokens

**Daily Costs:**
- **GPT-5 (Insights)**:
  - New calls: 180 × 1,500 = 270,000 tokens × $0.25/1M = **$0.0675**
  - Cached calls: 120 × 1,500 = 180,000 tokens × $0.025/1M = **$0.0045**
  - Output: 300 × 800 = 240,000 tokens × $2.00/1M = **$0.48**
  - **Total GPT-5: $0.552/day**

- **GPT-5.1 (Missing Metrics)**: 10% of calls
  - 30 calls × 2,000 tokens = 60,000 tokens × $1.25/1M = **$0.075**
  - Output: 30 × 1,000 tokens = 30,000 tokens × $10.00/1M = **$0.30**
  - **Total GPT-5.1: $0.375/day**

**Monthly Cost:**
- GPT-5: $0.552 × 30 = **$16.56**
- GPT-5.1: $0.375 × 30 = **$11.25**
- **Total: ~$27.81/month**

---

### Scenario 3: Heavy Usage (Public Website)
**Assumptions:**
- 1,000 unique users per day
- Each user generates 2 insights per day
- 2,000 insights/day total
- 50% cache hit rate (popular funds/stocks)
- Average prompt: 1,500 tokens
- Average completion: 800 tokens

**Daily Costs:**
- **GPT-5 (Insights)**:
  - New calls: 1,000 × 1,500 = 1,500,000 tokens × $0.25/1M = **$0.375**
  - Cached calls: 1,000 × 1,500 = 1,500,000 tokens × $0.025/1M = **$0.0375**
  - Output: 2,000 × 800 = 1,600,000 tokens × $2.00/1M = **$3.20**
  - **Total GPT-5: $3.6125/day**

- **GPT-5.1 (Missing Metrics)**: 10% of calls
  - 200 calls × 2,000 tokens = 400,000 tokens × $1.25/1M = **$0.50**
  - Output: 200 × 1,000 tokens = 200,000 tokens × $10.00/1M = **$2.00**
  - **Total GPT-5.1: $2.50/day**

**Monthly Cost:**
- GPT-5: $3.6125 × 30 = **$108.38**
- GPT-5.1: $2.50 × 30 = **$75.00**
- **Total: ~$183.38/month**

---

### Scenario 4: Very Heavy Usage (Viral/High Traffic)
**Assumptions:**
- 10,000 unique users per day
- Each user generates 1.5 insights per day
- 15,000 insights/day total
- 60% cache hit rate (very popular items)
- Average prompt: 1,500 tokens
- Average completion: 800 tokens

**Daily Costs:**
- **GPT-5 (Insights)**:
  - New calls: 6,000 × 1,500 = 9,000,000 tokens × $0.25/1M = **$2.25**
  - Cached calls: 9,000 × 1,500 = 13,500,000 tokens × $0.025/1M = **$0.3375**
  - Output: 15,000 × 800 = 12,000,000 tokens × $2.00/1M = **$24.00**
  - **Total GPT-5: $26.5875/day**

- **GPT-5.1 (Missing Metrics)**: 10% of calls
  - 1,500 calls × 2,000 tokens = 3,000,000 tokens × $1.25/1M = **$3.75**
  - Output: 1,500 × 1,000 tokens = 1,500,000 tokens × $10.00/1M = **$15.00**
  - **Total GPT-5.1: $18.75/day**

**Monthly Cost:**
- GPT-5: $26.5875 × 30 = **$797.63**
- GPT-5.1: $18.75 × 30 = **$562.50**
- **Total: ~$1,360.13/month**

---

## 📈 Cost Optimization Strategies

### 1. **Aggressive Caching** (Current: 1 hour)
- ✅ **Increase cache TTL to 6-24 hours** for insights (financial data doesn't change hourly)
- ✅ **Implement persistent cache** (Redis/localStorage) to survive server restarts
- **Savings**: 30-50% reduction in API calls

### 2. **Smart Model Selection**
- ✅ Use GPT-5-mini for simple insights (already implemented as fallback)
- ✅ Only use GPT-5.1 when web search is absolutely necessary
- **Savings**: 50-70% on simple queries

### 3. **Batch Processing**
- Group similar requests (e.g., multiple MFs in same category)
- Use batch API (50% discount on inputs)
- **Savings**: 25-30% on input costs

### 4. **Prompt Optimization**
- Reduce prompt size by removing unnecessary data
- Use structured prompts (JSON mode) - already implemented
- **Savings**: 20-30% on input tokens

### 5. **Output Token Limits**
- Set max_tokens based on actual needs (currently 2000, could be 1000 for most insights)
- **Savings**: 20-40% on output costs

### 6. **Rate Limiting**
- ✅ Already implemented
- Prevent abuse and unnecessary calls
- **Savings**: Prevents cost spikes

### 7. **User Behavior Optimization**
- ✅ On-demand generation (already implemented)
- Show cached insights first, allow refresh
- **Savings**: 60-80% reduction in API calls

---

## 🎯 Recommended Optimizations

### Immediate (Low Effort, High Impact)
1. **Increase cache TTL to 6 hours** for insights
   - Cost reduction: ~40%
   - Implementation: Change `3600000` to `21600000` in `openai.ts`

2. **Reduce max_tokens to 1000** for GPT-5 insights
   - Cost reduction: ~30% on outputs
   - Implementation: Change `2000` to `1000` in `openai.ts`

3. **Add persistent cache** (localStorage for client, Redis for server)
   - Cost reduction: ~20% (survives restarts)
   - Implementation: Add Redis or file-based cache

### Medium Term (Moderate Effort)
4. **Implement batch API** for multiple insights
   - Cost reduction: ~25% on inputs
   - Implementation: Group requests by type

5. **Optimize prompts** - remove redundant data
   - Cost reduction: ~20% on inputs
   - Implementation: Only send essential metrics

### Long Term (Higher Effort)
6. **Implement tiered caching** (1h, 6h, 24h based on data freshness)
7. **Add usage analytics** to track actual costs
8. **Implement cost alerts** when daily spend exceeds threshold

---

## 📊 Cost Breakdown by Feature

### Mutual Fund Insights
- **Average prompt**: 1,500 tokens (fund data + metrics)
- **Average completion**: 800 tokens
- **Cost per insight**: ~$0.002 (first call), ~$0.0002 (cached)

### Stock Insights
- **Average prompt**: 1,200 tokens (stock data + ratios)
- **Average completion**: 700 tokens
- **Cost per insight**: ~$0.0017 (first call), ~$0.00017 (cached)

### IPO Insights
- **Average prompt**: 800 tokens (IPO data)
- **Average completion**: 500 tokens
- **Cost per insight**: ~$0.0012 (first call), ~$0.00012 (cached)

### Missing Metrics Calculation (GPT-5.1)
- **Average prompt**: 2,000 tokens (fund data + calculation request)
- **Average completion**: 1,000 tokens
- **Cost per calculation**: ~$0.0035 (first call), ~$0.00035 (cached)

---

## 🚨 Cost Alerts & Monitoring

### Recommended Thresholds
- **Daily**: $5 (light), $30 (moderate), $200 (heavy)
- **Monthly**: $150 (light), $900 (moderate), $6,000 (heavy)

### Monitoring Metrics
- Total tokens used (input/output)
- Cache hit rate
- API calls per day
- Cost per user
- Cost per insight type

---

## 💡 Final Recommendations

### For Launch (Light Usage)
- **Expected Cost**: ~$5/month
- **Optimizations**: Increase cache TTL, reduce max_tokens
- **Budget**: $10/month (2x buffer)

### For Growth (Moderate Usage)
- **Expected Cost**: ~$30/month
- **Optimizations**: All immediate + batch API
- **Budget**: $50/month (1.67x buffer)

### For Scale (Heavy Usage)
- **Expected Cost**: ~$200/month
- **Optimizations**: All optimizations + persistent cache
- **Budget**: $300/month (1.5x buffer)

### Cost Control Measures
1. ✅ On-demand generation (implemented)
2. ✅ Caching (implemented, can be improved)
3. ✅ Rate limiting (implemented)
4. ⚠️ Add cost monitoring dashboard
5. ⚠️ Set up alerts for cost spikes
6. ⚠️ Implement usage quotas per user (optional)

---

## 📝 Notes

- **Current implementation is cost-efficient** with on-demand generation
- **Caching is critical** - 90% savings on repeated calls
- **GPT-5.1 usage should be minimized** - only for missing metrics that truly need web search
- **Monitor actual usage** after launch to adjust estimates
- **Consider premium tier** if costs exceed $500/month (better rates)

---

**Last Updated**: Based on current implementation (on-demand insights, 1h cache, GPT-5 primary)


