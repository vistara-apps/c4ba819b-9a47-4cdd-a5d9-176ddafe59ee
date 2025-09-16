export interface User {
  userId: string;
  farcasterId?: string;
  walletAddress?: string;
  subscriptionTier: 'free' | 'basic' | 'premium';
  createdAt: Date;
}

export interface Wallet {
  walletId: string;
  userId: string;
  address: string;
  network: 'solana' | 'base';
}

export interface Memecoin {
  memecoinId: string;
  contractAddress: string;
  symbol: string;
  name: string;
  chain: 'solana';
  scanTimestamp: Date;
  riskScore: number; // 0-100
  trendingScore: number; // 0-100
  liquidity: number;
  marketCap: number;
  volume24h: number;
  priceChange24h: number;
  holders: number;
  logoUrl?: string;
}

export interface PortfolioEntry {
  entryId: string;
  userId: string;
  walletId: string;
  memecoinId: string;
  quantity: number;
  buyPrice: number;
  currentPrice: number;
  timestamp: Date;
}

export interface Watchlist {
  watchId: string;
  userId: string;
  memecoinId: string;
}

export interface Alert {
  alertId: string;
  userId: string;
  memecoinId: string;
  type: 'price_up' | 'price_down' | 'volume_spike' | 'risk_change';
  threshold: number;
  isActive: boolean;
}

export interface TradingStrategy {
  strategyId: string;
  name: string;
  description: string;
  performance: number; // percentage
  riskLevel: 'low' | 'medium' | 'high';
  backtestResults: {
    totalReturn: number;
    winRate: number;
    maxDrawdown: number;
  };
}

export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
  error?: string;
}
