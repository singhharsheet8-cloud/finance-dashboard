# 🏗️ Complete Website Structure - Finance Dashboard

## 📋 **Overview**

A comprehensive, AI-powered financial dashboard for the Indian market (NSE/BSE) with a **Groww-inspired minimalist design**. The website provides real-time data, interactive charts, and AI-powered insights for IPOs, Mutual Funds, and Stocks.

---

## 🎨 **Design System (Groww-Inspired)**

### Color Palette
- **Primary Green**: `#00D09C` - For gains, positive values, primary actions
- **Primary Red**: `#FF3A5C` - For losses, negative values, warnings
- **Background Light**: `#FFFFFF` / `#F8F9FA`
- **Background Dark**: `#0F172A` / `#1E293B`
- **Text Primary**: `#1E293B` (light) / `#F1F5F9` (dark)
- **Text Secondary**: `#64748B`
- **Border**: `#E2E8F0`
- **Accent Blue**: `#3B82F6` - For links, highlights

### Design Principles
- ✅ **Minimalist**: Clean, uncluttered layouts
- ✅ **Card-Based**: All content in cards with subtle shadows
- ✅ **Color-Coded**: Green for positive, Red for negative
- ✅ **Responsive**: Mobile-first, works on all devices
- ✅ **Accessible**: Clear typography, good contrast
- ✅ **Interactive**: Smooth transitions, hover effects

---

## 📁 **Complete File Structure**

```
finance-dashboard/
├── app/                          # Next.js App Router
│   ├── layout.tsx               # Root layout with Navbar
│   ├── page.tsx                  # Home page (Market Overview)
│   ├── globals.css              # Global styles (Groww design system)
│   │
│   ├── dashboard/               # 🆕 Personalized Dashboard
│   │   └── page.tsx             # Watchlist + Custom Metrics + AI Insights
│   │
│   ├── stocks/                  # Stocks Section
│   │   └── page.tsx             # Stock search, list, details
│   │
│   ├── mutual-funds/            # Mutual Funds Section
│   │   ├── page.tsx             # MF list, search, filters
│   │   └── [schemeCode]/
│   │       └── page.tsx         # Individual MF detail page
│   │
│   ├── ipo/                     # IPOs Section
│   │   └── page.tsx             # Upcoming & Past IPOs
│   │
│   └── api/                     # Backend API Routes
│       ├── mf/
│       │   └── detailed/        # GET /api/mf/detailed?schemeCode=XXX
│       ├── stocks/
│       │   └── detailed/        # GET /api/stocks/detailed?symbol=XXX
│       ├── insights/            # AI Insights API
│       │   ├── route.ts         # POST /api/insights (overall)
│       │   └── mf/              # GET /api/insights/mf?schemeCode=XXX
│       ├── nse/ipos/            # NSE IPO data
│       ├── bse/ipos/            # BSE IPO data
│       └── chittorgarh/ipos/    # Chittorgarh IPO data
│
├── components/                   # React Components
│   ├── navigation/
│   │   └── Navbar.tsx           # Top navigation (desktop + mobile)
│   │
│   ├── dashboard/               # 🆕 Dashboard Components
│   │   ├── WatchlistDashboard.tsx      # Main watchlist container
│   │   ├── WatchlistItemCard.tsx       # Individual item card
│   │   ├── MetricSelector.tsx           # Customize metrics modal
│   │   └── AddToWatchlistButton.tsx    # Add/Remove from watchlist
│   │
│   ├── charts/                  # 🆕 Interactive Charts (Recharts)
│   │   ├── ReturnsChart.tsx            # Bar chart for returns
│   │   ├── RiskRatiosChart.tsx         # Radar chart for risk metrics
│   │   └── AllocationsChart.tsx        # Pie chart for allocations
│   │
│   ├── metrics/                 # Metric Display
│   │   ├── MetricCard.tsx              # Basic metric card
│   │   └── MetricCardWithTooltip.tsx   # 🆕 Metric with hover tooltip
│   │
│   ├── insights/                # 🆕 AI Insights
│   │   ├── AIInsightCard.tsx           # Individual item AI analysis
│   │   └── OverallAIInsights.tsx      # Portfolio-level AI analysis
│   │
│   └── ui/
│       └── Tooltip.tsx          # Reusable tooltip component
│
├── lib/                         # Utilities & Business Logic
│   ├── api/                     # API Clients
│   │   ├── openai.ts            # GPT-5.1 API client
│   │   ├── indian-mf-api.ts    # MF API client
│   │   ├── indian-stock-api.ts # Stock API client
│   │   └── ipo-api.ts          # IPO API client
│   │
│   ├── utils/                   # Utility Functions
│   │   ├── watchlist.ts         # 🆕 Watchlist management (localStorage)
│   │   ├── metric-definitions.ts # 🆕 Metric definitions & tooltips
│   │   ├── moneycontrol-*.ts   # Scrapers (comprehensive, aggressive, etc.)
│   │   ├── cache.ts             # Caching utilities
│   │   ├── retry.ts             # Retry logic
│   │   └── logger.ts            # Logging
│   │
│   └── types/                   # TypeScript Types
│       ├── index.ts             # Main types (Stock, MutualFund, IPO)
│       └── watchlist.ts         # Watchlist types
│
└── data/                        # Data Files
    ├── fund-mapping.json        # 1,361+ MF scheme codes → URLs
    ├── stock-mapping.json       # 426 stock symbols → URLs
    └── all-funds.json           # Complete fund list
```

---

## 🗺️ **Page-by-Page Structure**

### 1. **Home Page** (`/`)
**Purpose**: Market overview and navigation hub

**Features**:
- ✅ Hero section with title and description
- ✅ Market overview cards (Nifty 50, Sensex, Active IPOs, Top MFs)
- ✅ Navigation cards to Stocks, Mutual Funds, IPOs
- ✅ Quick market snapshot (Top Gainer, Top Loser, Most Active, Market Status)

**Design**: Clean, centered layout with large cards, Groww-style green accents

---

### 2. **Dashboard Page** (`/dashboard`) 🆕
**Purpose**: Personalized watchlist with AI insights

**Features**:
- ✅ **Watchlist Management**: Add/remove MFs, Stocks, IPOs
- ✅ **Customizable Metrics**: Select which metrics to display
- ✅ **Interactive Charts**: Returns, Risk Ratios, Allocations
- ✅ **AI Insights**: 
  - Individual item analysis
  - Overall portfolio analysis
- ✅ **Metric Tooltips**: Hover to see definitions and purpose
- ✅ **Real-time Data**: Fetches latest data for all watchlist items

**Layout**:
```
┌─────────────────────────────────────┐
│  Header: "My Dashboard"              │
│  [Customize Metrics Button]         │
├─────────────────────────────────────┤
│  Stats Cards:                        │
│  [Watchlist Items] [Metrics] [AI]   │
├─────────────────────────────────────┤
│  Overall Portfolio AI Insights      │
│  (Purple gradient card)              │
├─────────────────────────────────────┤
│  Mutual Funds Section                │
│  ┌─────────────────────────────┐   │
│  │ Fund Card                   │   │
│  │ - Selected Metrics Grid     │   │
│  │ - Returns Chart             │   │
│  │ - Risk Ratios Chart         │   │
│  │ - Allocations Chart         │   │
│  │ - AI Insights Card          │   │
│  └─────────────────────────────┘   │
├─────────────────────────────────────┤
│  Stocks Section                      │
│  (Similar card structure)           │
├─────────────────────────────────────┤
│  IPOs Section                        │
│  (Similar card structure)           │
└─────────────────────────────────────┘
```

**User Flow**:
1. Add items to watchlist from Stocks/MFs/IPOs pages
2. Go to Dashboard
3. Click "Customize Metrics" to select metrics
4. View charts, metrics, and AI insights
5. Remove items from watchlist as needed

---

### 3. **Stocks Page** (`/stocks`)
**Purpose**: Browse and search stocks

**Features**:
- ✅ Search bar with autocomplete
- ✅ Search results dropdown
- ✅ Stock detail view with:
  - Price metrics (Current, High, Low, Open, Previous Close)
  - Volume
  - Placeholder for charts
  - Placeholder for AI insights
- ✅ **🆕 Add to Watchlist button**

**Design**: Clean search interface, card-based results, Groww-style green/red for gains/losses

---

### 4. **Mutual Funds Page** (`/mutual-funds`)
**Purpose**: Browse and search mutual funds

**Features**:
- ✅ Search bar
- ✅ Category filters (Large Cap, Mid Cap, Small Cap, Debt, Hybrid)
- ✅ MF cards showing:
  - Scheme Name, Category
  - NAV
  - Returns (1Y, 3Y, 5Y)
  - Expense Ratio, AUM
- ✅ **🆕 Add to Watchlist button** (to be added)
- ✅ Click card → Navigate to detail page

**Design**: Grid layout, filter chips, card-based design

---

### 5. **MF Detail Page** (`/mutual-funds/[schemeCode]`)
**Purpose**: Detailed view of a single mutual fund

**Features**:
- ✅ Complete fund information
- ✅ All metrics from CSV
- ✅ Charts (returns, risk ratios, allocations)
- ✅ AI insights
- ✅ **🆕 Add to Watchlist button**

---

### 6. **IPOs Page** (`/ipo`)
**Purpose**: Browse upcoming and past IPOs

**Features**:
- ✅ Tab navigation (Upcoming / Past)
- ✅ IPO cards showing:
  - Company Name, Symbol, Sector
  - Issue Size, Price Range
  - Dates (Open, Close, Listing)
  - Subscription details (QIB, HNI, Retail)
  - Listing Gain (for past IPOs)
  - Current Price (for listed IPOs)
- ✅ **🆕 Add to Watchlist button** (to be added)

**Design**: Tab-based navigation, card grid, color-coded gains/losses

---

## 🎯 **Key Features by Section**

### **Watchlist System** 🆕
- **Storage**: localStorage (persists across sessions)
- **Types Supported**: Mutual Funds, Stocks, IPOs
- **Actions**: Add, Remove, Check status
- **Location**: `lib/utils/watchlist.ts`

### **Customizable Metrics** 🆕
- **Modal Interface**: Search, filter by category, select/deselect
- **Categories**: Returns, Risk, Allocation, Ratio, Other
- **Storage**: localStorage
- **Location**: `components/dashboard/MetricSelector.tsx`

### **Interactive Charts** 🆕
- **Returns Chart**: Bar chart (Recharts)
  - Shows returns across periods
  - Green for positive, Red for negative
- **Risk Ratios Chart**: Radar chart
  - Normalized 0-100 scale
  - Shows Sharpe, Sortino, Beta, etc.
- **Allocations Chart**: Pie chart
  - Large/Mid/Small Cap breakdown
- **Location**: `components/charts/`

### **AI Insights** 🆕
- **Individual Analysis**: Per-item insights
  - Endpoint: `/api/insights/mf`, `/api/insights/stock`
  - Analyzes selected metrics
  - Provides recommendation, reasoning, strengths, risks
- **Overall Portfolio Analysis**: 
  - Endpoint: `/api/insights` (POST)
  - Analyzes entire watchlist
  - Portfolio-level recommendations
- **Location**: `components/insights/`

### **Metric Tooltips** 🆕
- **Hover to See**: Definition, Purpose, Interpretation, Good Range
- **Beginner-Friendly**: Simple explanations
- **Location**: `components/metrics/MetricCardWithTooltip.tsx`

---

## 🔄 **Data Flow**

### Adding to Watchlist
```
User clicks "Add to Watchlist"
  ↓
AddToWatchlistButton component
  ↓
watchlist.ts → addToWatchlist()
  ↓
localStorage updated
  ↓
Dashboard page refreshes
  ↓
WatchlistDashboard loads items
  ↓
Fetches data from API endpoints
  ↓
Displays cards with charts & insights
```

### Customizing Metrics
```
User clicks "Customize Metrics"
  ↓
MetricSelector modal opens
  ↓
User searches/filters metrics
  ↓
User selects/deselects metrics
  ↓
User clicks "Save Changes"
  ↓
localStorage updated
  ↓
Dashboard refreshes with new metrics
```

### AI Insights Generation
```
User views dashboard
  ↓
WatchlistDashboard loads items
  ↓
For each item: AIInsightCard
  ↓
Fetches from /api/insights/mf or /api/insights/stock
  ↓
OpenAI GPT-5.1 analyzes metrics
  ↓
Returns structured insights
  ↓
Displays in card with recommendation badge
```

---

## 🎨 **Groww Design Elements**

### Visual Style
- ✅ **Minimalist Cards**: White background, subtle shadow, rounded corners
- ✅ **Color Coding**: Green (#00D09C) for gains, Red (#FF3A5C) for losses
- ✅ **Typography**: Clean, readable fonts (Inter/Poppins)
- ✅ **Spacing**: Generous padding, clear hierarchy
- ✅ **Icons**: Lucide React icons, consistent sizing
- ✅ **Hover Effects**: Subtle elevation, smooth transitions

### Component Patterns
- ✅ **Metric Cards**: Large numbers, small labels, color-coded changes
- ✅ **Navigation**: Sticky top nav (desktop), bottom nav (mobile)
- ✅ **Search**: Clean input with icon, autocomplete dropdown
- ✅ **Filters**: Chip-based, active state highlighted
- ✅ **Charts**: Clean, minimal, interactive tooltips
- ✅ **AI Insights**: Gradient backgrounds, structured content

---

## 📱 **Responsive Design**

### Breakpoints
- **Mobile**: < 640px (1 column, bottom nav)
- **Tablet**: 640px - 1024px (2 columns)
- **Desktop**: > 1024px (3-4 columns, top nav)

### Mobile Optimizations
- ✅ Bottom navigation bar
- ✅ Touch-friendly buttons (44x44px minimum)
- ✅ Swipeable cards
- ✅ Collapsible sections
- ✅ Optimized chart sizes

---

## 🚀 **API Endpoints**

### Data Endpoints
- `GET /api/mf/detailed?schemeCode=XXX` - Comprehensive MF data
- `GET /api/stocks/detailed?symbol=XXX` - Comprehensive Stock data
- `GET /api/nse/ipos` - NSE IPO data
- `GET /api/bse/ipos` - BSE IPO data
- `GET /api/chittorgarh/ipos` - Chittorgarh IPO data

### AI Insights Endpoints
- `GET /api/insights/mf?schemeCode=XXX` - MF AI analysis
- `GET /api/insights/stock?symbol=XXX` - Stock AI analysis
- `POST /api/insights` - Overall portfolio analysis

---

## ✅ **What's New (Not Removed, Only Added)**

### New Components Added
1. ✅ **Dashboard Page** (`/dashboard`) - Complete personalized dashboard
2. ✅ **WatchlistDashboard** - Container for watchlist items
3. ✅ **WatchlistItemCard** - Individual item display with charts
4. ✅ **MetricSelector** - Customize metrics modal
5. ✅ **AddToWatchlistButton** - Add/remove from watchlist
6. ✅ **ReturnsChart** - Bar chart for returns
7. ✅ **RiskRatiosChart** - Radar chart for risk metrics
8. ✅ **AllocationsChart** - Pie chart for allocations
9. ✅ **OverallAIInsights** - Portfolio-level AI analysis
10. ✅ **MetricCardWithTooltip** - Enhanced metric card with tooltips

### Enhanced Components
1. ✅ **AIInsightCard** - Updated to work with new API structure
2. ✅ **MetricCardWithTooltip** - Added hover tooltips with definitions

### Nothing Removed
- ✅ All existing pages remain (Home, Stocks, MFs, IPOs)
- ✅ All existing components remain
- ✅ All existing functionality preserved

---

## 🎯 **User Journey**

### First-Time User
1. Lands on **Home Page** → Sees market overview
2. Clicks **"Stocks"** → Browses stocks
3. Searches for a stock → Views details
4. Clicks **"Add to Watchlist"** → Item saved
5. Goes to **Dashboard** → Sees watchlist item
6. Clicks **"Customize Metrics"** → Selects metrics
7. Views charts and AI insights
8. Adds more items (MFs, IPOs)
9. Views overall portfolio AI analysis

### Returning User
1. Goes directly to **Dashboard**
2. Sees all watchlist items with latest data
3. Views AI insights for each item
4. Reviews overall portfolio analysis
5. Adds/removes items as needed
6. Adjusts selected metrics

---

## 🔧 **Technical Stack**

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS (Groww-inspired design system)
- **Charts**: Recharts
- **Icons**: Lucide React
- **State Management**: React Hooks + localStorage
- **AI**: OpenAI GPT-5.1
- **Data Sources**: Moneycontrol scraping, MFAPI.in, NSE/BSE APIs

---

## 📊 **Data Sources**

### Mutual Funds
- **Primary**: Moneycontrol scraping (comprehensive)
- **Fallback**: MFAPI.in, Morningstar
- **AI Calculation**: GPT-5.1 for missing metrics

### Stocks
- **Primary**: Moneycontrol scraping (comprehensive)
- **Fallback**: NSE/BSE APIs, Yahoo Finance

### IPOs
- **Multiple Sources**: NSE, BSE, Chittorgarh, IPO Alerts
- **Aggregation**: Multi-source fallback

---

## 🎨 **Groww Design Implementation**

### Color Usage
- **Green (#00D09C)**: 
  - Positive returns
  - Gains
  - Primary buttons
  - Active states
  - Success indicators

- **Red (#FF3A5C)**:
  - Negative returns
  - Losses
  - Warnings
  - Error states

### Typography
- **Headings**: Bold, large (2xl-4xl)
- **Body**: Regular, readable (base)
- **Labels**: Small, secondary color
- **Numbers**: Bold, prominent

### Spacing
- **Cards**: 1.5rem padding, 1rem gap
- **Sections**: 2rem margin
- **Container**: max-width 1280px, centered

### Interactions
- **Hover**: Subtle elevation, color change
- **Click**: Smooth transitions
- **Loading**: Skeleton screens
- **Empty States**: Friendly messages with CTAs

---

## ✅ **Summary**

**Nothing was removed** - only new features were added:
- ✅ Complete personalized dashboard
- ✅ Watchlist system
- ✅ Customizable metrics
- ✅ Interactive charts
- ✅ AI-powered insights
- ✅ Metric tooltips

**Design**: Fully Groww-inspired with minimalist, clean, card-based UI

**Structure**: Well-organized, scalable, production-ready


