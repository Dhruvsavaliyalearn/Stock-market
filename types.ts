export interface HistoricalDataPoint {
  date: string;
  price: number;
}

export interface Competitor {
  symbol: string;
  name: string;
  price: number;
  marketCap: string;
  peRatio: number;
  revenue: string;
}

export interface NewsItem {
  title: string;
  source: string;
  time: string;
  sentiment: 'Positive' | 'Negative' | 'Neutral';
}

export interface StockData {
  symbol: string;
  name: string;
  exchange: string;
  currency: string;
  price: number;
  change: number;
  changePercent: number;
  isOpen: boolean;
  lastUpdated: string;
  dayHigh: number;
  dayLow: number;
  open: number;
  prevClose: number;
  volume: string;
  marketCap: string;
  peRatio: number;
  eps: number;
  dividendYield: number;
  sector: string;
  industry: string;
  description: string;
  ceo: string;
  founded: string;
  headquarters: string;
  technicals: {
    trend: 'Bullish' | 'Bearish' | 'Sideways';
    support: number;
    resistance: number;
    rsi: number;
    macd: string;
  };
  aiAnalysis: {
    strengths: string[];
    weaknesses: string[];
    summary: string;
  };
  competitors: Competitor[];
  history: HistoricalDataPoint[];
  news: NewsItem[];
}

export interface WatchlistItem {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
}
