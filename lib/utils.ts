export function formatCurrency(amount: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatNumber(num: number): string {
  if (num >= 1e9) {
    return (num / 1e9).toFixed(1) + 'B';
  }
  if (num >= 1e6) {
    return (num / 1e6).toFixed(1) + 'M';
  }
  if (num >= 1e3) {
    return (num / 1e3).toFixed(1) + 'K';
  }
  return num.toFixed(2);
}

export function formatPercentage(value: number): string {
  const sign = value >= 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}%`;
}

export function getRiskColor(riskScore: number): string {
  if (riskScore <= 30) return 'text-success';
  if (riskScore <= 70) return 'text-warning';
  return 'text-danger';
}

export function getRiskLabel(riskScore: number): string {
  if (riskScore <= 30) return 'Low Risk';
  if (riskScore <= 70) return 'Medium Risk';
  return 'High Risk';
}

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function truncateAddress(address: string, chars: number = 4): string {
  if (!address) return '';
  return `${address.slice(0, chars)}...${address.slice(-chars)}`;
}

export function generateMockData() {
  return {
    portfolio: {
      totalValue: 18013000,
      totalPnL: 15200,
      pnlPercentage: 8.7,
      tokens: [
        {
          symbol: 'BONK',
          name: 'Bonk',
          balance: 1500000,
          value: 7500,
          pnl: 2100,
          pnlPercentage: 38.9,
        },
        {
          symbol: 'WIF',
          name: 'dogwifhat',
          balance: 850,
          value: 4200,
          pnl: -320,
          pnlPercentage: -7.1,
        },
      ],
    },
    trending: [
      {
        memecoinId: '1',
        symbol: 'PEPE2',
        name: 'Pepe 2.0',
        contractAddress: '0x123...',
        chain: 'solana' as const,
        riskScore: 25,
        trendingScore: 95,
        marketCap: 2500000,
        volume24h: 850000,
        priceChange24h: 156.7,
        holders: 12500,
        liquidity: 450000,
        scanTimestamp: new Date(),
        logoUrl: 'https://api.dicebear.com/7.x/identicon/svg?seed=pepe2',
      },
      {
        memecoinId: '2',
        symbol: 'DOGE2',
        name: 'Doge Classic',
        contractAddress: '0x456...',
        chain: 'solana' as const,
        riskScore: 45,
        trendingScore: 87,
        marketCap: 1800000,
        volume24h: 620000,
        priceChange24h: 89.3,
        holders: 8900,
        liquidity: 320000,
        scanTimestamp: new Date(),
        logoUrl: 'https://api.dicebear.com/7.x/identicon/svg?seed=doge2',
      },
    ],
    strategies: [
      {
        strategyId: '1',
        name: 'Momentum Scalper',
        description: 'Quick profits on volume spikes',
        performance: 24.6,
        riskLevel: 'medium' as const,
        backtestResults: {
          totalReturn: 24.6,
          winRate: 68.5,
          maxDrawdown: -12.3,
        },
      },
      {
        strategyId: '2',
        name: 'Risk Arbitrage',
        description: 'Low-risk cross-DEX opportunities',
        performance: 12.8,
        riskLevel: 'low' as const,
        backtestResults: {
          totalReturn: 12.8,
          winRate: 82.1,
          maxDrawdown: -5.2,
        },
      },
    ],
  };
}
