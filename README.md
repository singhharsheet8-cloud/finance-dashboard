# Finance Dashboard

A comprehensive, free-to-host financial dashboard website focused on the Indian market (NSE/BSE) with sections for IPOs, Mutual Funds, and Stocks.

## Features

- **IPOs**: Upcoming and past IPO data with performance metrics
- **Mutual Funds**: Comprehensive MF data with NAV, returns, and risk metrics
- **Stocks**: Real-time stock data with charts and technical indicators
- **AI Insights**: GPT-5 powered insights and recommendations
- **Comparison Tools**: Side-by-side comparison of stocks and funds

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Recharts (for data visualization)
- OpenAI API (for AI insights)

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
cp .env.example .env.local
```

3. Add your API keys to `.env.local`:
- `OPENAI_API_KEY` - Your OpenAI API key (required for AI insights)
- Note: Tragment API doesn't require an API key - it's free with unlimited access

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Data Sources

⚠️ **Currently using MOCK DATA for development.** See [API_INTEGRATION.md](./API_INTEGRATION.md) for integration guide.

Recommended APIs:
- **Tragment API** - Indian market data (No API key required, free unlimited access)
- **Indian Stock Market API by 0xramm** - NSE/BSE data (No API key required)
- **Stock Market India (maanavshah)** - Comprehensive NSE/BSE package
- **Breeze Trading API** - Historical data & derivatives
- **Indian Mutual Fund API** - Mutual fund data
- **MFAPI.in** - Mutual fund NAV data (No API key required)
- **IPO Alerts** - IPO data from NSE/BSE

## Deployment

### Vercel (Recommended)
1. Push to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### GitHub Pages
1. Run `npm run build`
2. Push `out/` folder to `gh-pages` branch
3. Enable GitHub Pages in repository settings

## License

MIT

