// OpenAI API client for generating financial insights - Production ready

import { getCachedOrFetch, generateCacheKey } from '@/lib/utils/cache';
import { checkRateLimit, RATE_LIMITS } from '@/lib/utils/rate-limiter';
import { fetchWithRetry } from '@/lib/utils/retry';
import { logger } from '@/lib/utils/logger';

const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';

interface OpenAIResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export async function generateInsight(
  prompt: string,
  data: any,
  model: 'gpt-5-mini' | 'gpt-5' | 'gpt-5-nano' | 'gpt-5.1' | 'gpt-5.1-mini' | 'gpt-5.1-flash' = 'gpt-5-mini',
  enableWebSearch: boolean = false
): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY;
  
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY is not set');
  }

  // Check rate limit
  const rateLimitKey = `openai:${model}`;
  const rateLimitCheck = checkRateLimit(rateLimitKey, RATE_LIMITS.OPENAI);
  
  if (!rateLimitCheck.allowed) {
    throw new Error(`Rate limit exceeded. Retry after ${Math.ceil((rateLimitCheck.retryAfter || 0) / 1000)} seconds`);
  }

  // Generate cache key from prompt, data, and web search flag
  const cacheKey = generateCacheKey('openai:insight', model, prompt.substring(0, 50), JSON.stringify(data).substring(0, 100), enableWebSearch.toString());
  
  return getCachedOrFetch(
    cacheKey,
    async () => {
      const systemPrompt = `You are a financial analyst specializing in the Indian stock market (NSE/BSE). 
Provide clear, concise, and actionable insights. Focus on:
- Data-driven analysis
- Risk assessment
- Market context
- Beginner-friendly explanations when needed
Keep responses under 300 words unless complex analysis is required.`;

      const fullPrompt = `${prompt}\n\nData:\n${JSON.stringify(data, null, 2)}`;

      try {
        // Map model names to actual OpenAI API model names
        // GPT-5.1 models support web search tool
        const modelMap: { [key: string]: string } = {
          'gpt-5.1': 'gpt-5.1',
          'gpt-5.1-mini': 'gpt-5.1-mini',
          'gpt-5.1-flash': 'gpt-5.1-flash',
          'gpt-5': 'gpt-5',
          'gpt-5-mini': 'gpt-5-mini',
          'gpt-5-nano': 'gpt-5-nano',
        };
        
        const actualModel = modelMap[model] || model;
        
        const requestBody: any = {
          model: actualModel,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: fullPrompt },
          ],
          temperature: model.includes('5.1') || model === 'gpt-5' ? 0.3 : 0.7, // Lower temp for calculations
          response_format: { type: 'json_object' }, // Force JSON for metric calculations
        };
        
        // GPT-5.1 uses max_completion_tokens instead of max_tokens
        if (model.includes('5.1')) {
          requestBody.max_completion_tokens = 2000;
        } else {
          requestBody.max_tokens = model === 'gpt-5' ? 2000 : 500;
        }
        
          // GPT-5.1 models have built-in web search capability
          // The model can access web data automatically when needed
          // We don't need to specify tools - the model handles it internally
          // Just ensure the prompt instructs GPT to use web search when needed
          if (enableWebSearch) {
            // Add instruction to system prompt to use web search
            requestBody.messages[0].content += '\n\nIMPORTANT: Use web search to fetch real-time data when needed. You have access to current web data.';
          }
        
        const response = await fetchWithRetry(OPENAI_API_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`,
          },
          body: JSON.stringify(requestBody),
          retry: {
            maxRetries: 2,
            initialDelay: 1000,
          },
        });

        if (!response.ok) {
          const error = await response.json().catch(() => ({ error: { message: 'Unknown error' } }));
          throw new Error(`OpenAI API error: ${error.error?.message || 'Unknown error'}`);
        }

        const result: OpenAIResponse = await response.json();
        const content = result.choices[0]?.message?.content || 'No insight generated';
        
        // Log usage for monitoring
        if (result.usage) {
          logger.info('OpenAI API usage', {
            model,
            tokens: result.usage.total_tokens,
            promptTokens: result.usage.prompt_tokens,
            completionTokens: result.usage.completion_tokens,
            webSearch: enableWebSearch,
          });
        }
        
        return content;
      } catch (error) {
        logger.error('OpenAI API error', error as Error, { model, prompt: prompt.substring(0, 100) });
        throw error;
      }
    },
    3600000 // Cache insights for 1 hour
  );
}

// Enhanced AI insights with actionable recommendations

export interface Insight {
  summary: string;
  strengths: string[];
  risks: string[];
  recommendation: 'Buy' | 'Hold' | 'Sell' | 'Avoid' | 'Consider';
  reasoning: string;
  actionItems: string[];
  targetInvestor?: string;
  confidence?: number;
  keyMetrics?: {
    bestMetric?: string;
    concernMetric?: string;
  };
}

/**
 * Get comprehensive stock insight with structured output
 */
export async function getStockInsight(stock: any): Promise<Insight> {
  const prompt = `Analyze this Indian stock (${stock.symbol || stock.name}) and provide a comprehensive analysis in JSON format:
{
  "summary": "Brief 2-3 sentence overview",
  "strengths": ["strength1", "strength2", "strength3"],
  "risks": ["risk1", "risk2", "risk3"],
  "recommendation": "Buy/Hold/Sell/Avoid",
  "reasoning": "Detailed explanation (2-3 sentences)",
  "actionItems": ["action1", "action2"],
  "targetInvestor": "Who should consider this (e.g., 'Long-term investors', 'Aggressive traders')",
  "confidence": 0.85
}

Focus on:
- Current valuation (P/E, P/B ratios)
- Financial health (ROE, debt levels)
- Growth prospects
- Market position
- Risk factors
- Entry/exit strategy

Stock Data: ${JSON.stringify(stock, null, 2)}`;
  
  const response = await generateInsight(prompt, stock, 'gpt-5-mini');
  
  // Try to parse JSON, fallback to structured text
  try {
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
  } catch (e) {
    // Fallback to text parsing
  }
  
  // Fallback: parse from text
  return parseInsightFromText(response, 'stock');
}

/**
 * Get comprehensive MF insight with structured output
 */
export async function getMFInsight(mf: any): Promise<Insight> {
  const prompt = `You are an expert financial advisor analyzing Indian mutual funds. Provide a comprehensive, actionable analysis for this fund.

FUND: ${mf.schemeName || mf.entityName}
CATEGORY: ${mf.category || 'Unknown'}

FUND DATA:
${JSON.stringify({
  returns3Y: mf.returns3Y,
  returns5Y: mf.returns5Y,
  returns10Y: mf.returns10Y,
  sharpeRatio: mf.sharpeRatio,
  sortinoRatio: mf.sortinoRatio,
  beta: mf.beta,
  volatility: mf.volatility,
  alpha: mf.jensensAlpha,
  expenseRatio: mf.expenseRatio,
  aum: mf.aum,
  category: mf.category,
  benchmark: mf.benchmark,
}, null, 2)}

Provide analysis in this EXACT JSON format (no markdown, just JSON):
{
  "summary": "2-3 sentence actionable summary - what should the investor know?",
  "strengths": ["concrete strength 1", "concrete strength 2", "concrete strength 3"],
  "risks": ["specific risk 1", "specific risk 2", "specific risk 3"],
  "recommendation": "Buy/Hold/Sell/Avoid/Consider",
  "reasoning": "2-3 sentences explaining the recommendation with specific numbers",
  "actionItems": ["specific actionable item 1", "specific actionable item 2", "specific actionable item 3"],
  "targetInvestor": "Specific investor profile (e.g., 'Long-term investors seeking 15%+ returns with moderate risk')",
  "confidence": 0.85,
  "keyMetrics": {
    "bestMetric": "What stands out positively",
    "concernMetric": "What to watch out for"
  }
}

Be specific, actionable, and use actual numbers from the data. No generic advice.`;
  
  const response = await generateInsight(prompt, mf, 'gpt-5');
  
  try {
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
  } catch (e) {
    // Fallback
  }
  
  return parseInsightFromText(response, 'mf');
}

/**
 * Get comprehensive IPO insight
 */
export async function getIPOInsight(ipo: any): Promise<Insight> {
  const prompt = `Analyze this IPO (${ipo.companyName}) and provide comprehensive analysis in JSON format:
{
  "summary": "Brief 2-3 sentence overview",
  "strengths": ["strength1", "strength2"],
  "risks": ["risk1", "risk2", "risk3"],
  "recommendation": "Buy/Hold/Sell/Avoid/Consider",
  "reasoning": "Detailed explanation (2-3 sentences)",
  "actionItems": ["action1", "action2"],
  "targetInvestor": "Who should apply (e.g., 'Long-term investors', 'Risk-averse investors')",
  "confidence": 0.85
}

Focus on:
- Company fundamentals and business model
- Valuation (issue price vs peers)
- Subscription trends and grey market premium
- Industry outlook
- Listing gains potential
- Risk factors

IPO Data: ${JSON.stringify(ipo, null, 2)}`;
  
  const response = await generateInsight(prompt, ipo, 'gpt-5-mini');
  
  try {
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
  } catch (e) {
    // Fallback
  }
  
  return parseInsightFromText(response, 'ipo');
}

/**
 * Parse insight from text if JSON parsing fails
 */
function parseInsightFromText(text: string, type: string): Insight {
  const lines = text.split('\n').filter(l => l.trim());
  
  return {
    summary: lines[0] || 'Analysis available',
    strengths: extractListItems(text, ['strength', 'positive', 'advantage']),
    risks: extractListItems(text, ['risk', 'concern', 'weakness']),
    recommendation: extractRecommendation(text),
    reasoning: extractReasoning(text),
    actionItems: extractListItems(text, ['action', 'recommend', 'should']),
    targetInvestor: extractTargetInvestor(text),
    confidence: 0.75,
  };
}

function extractListItems(text: string, keywords: string[]): string[] {
  const items: string[] = [];
  const lines = text.split('\n');
  
  for (const line of lines) {
    if (keywords.some(k => line.toLowerCase().includes(k))) {
      const match = line.match(/[-•*]\s*(.+)/);
      if (match) items.push(match[1].trim());
    }
  }
  
  return items.length > 0 ? items : ['See full analysis'];
}

function extractRecommendation(text: string): Insight['recommendation'] {
  const lower = text.toLowerCase();
  if (lower.includes('buy') && !lower.includes('avoid')) return 'Buy';
  if (lower.includes('sell')) return 'Sell';
  if (lower.includes('avoid')) return 'Avoid';
  if (lower.includes('hold')) return 'Hold';
  if (lower.includes('consider')) return 'Consider';
  return 'Hold';
}

function extractReasoning(text: string): string {
  const sentences = text.split(/[.!?]/).filter(s => s.trim().length > 20);
  return sentences.slice(0, 2).join('. ').trim() || 'See full analysis for details.';
}

function extractTargetInvestor(text: string): string {
  const lower = text.toLowerCase();
  if (lower.includes('conservative')) return 'Conservative investors';
  if (lower.includes('aggressive')) return 'Aggressive investors';
  if (lower.includes('long-term')) return 'Long-term investors';
  if (lower.includes('short-term')) return 'Short-term traders';
  return 'General investors';
}

export async function getSimpleExplanation(term: string): Promise<string> {
  const prompt = `Explain "${term}" in the context of Indian financial markets in simple, beginner-friendly terms (max 100 words).`;
  
  return generateInsight(prompt, {}, 'gpt-5-nano');
}
