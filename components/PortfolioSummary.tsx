'use client';

import { Card, CardContent, CardHeader, CardTitle } from './Card';
import { formatCurrency, formatPercentage, generateMockData } from '../lib/utils';
import { TrendingUp, TrendingDown, Wallet } from 'lucide-react';

export function PortfolioSummary() {
  const { portfolio } = generateMockData();

  return (
    <Card variant="elevated" className="gradient-bg text-white">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-white text-2xl">
              {formatCurrency(portfolio.totalValue)}
            </CardTitle>
            <p className="text-white/80 text-sm">Solana Portfolio</p>
          </div>
          <Wallet className="w-6 h-6 text-white/80" />
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="flex items-center space-x-4 mb-6">
          <div className="flex items-center space-x-2">
            {portfolio.pnlPercentage >= 0 ? (
              <TrendingUp className="w-4 h-4 text-success" />
            ) : (
              <TrendingDown className="w-4 h-4 text-danger" />
            )}
            <span className="font-semibold">
              {formatCurrency(portfolio.totalPnL)}
            </span>
          </div>
          <div className={`px-2 py-1 rounded-md text-sm font-medium ${
            portfolio.pnlPercentage >= 0 
              ? 'bg-success/20 text-success' 
              : 'bg-danger/20 text-danger'
          }`}>
            {formatPercentage(portfolio.pnlPercentage)}
          </div>
        </div>

        <div className="space-y-3">
          <h4 className="text-white/90 font-medium text-sm">Top Holdings</h4>
          {portfolio.tokens.map((token, index) => (
            <div key={index} className="flex items-center justify-between bg-white/10 rounded-lg p-3">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                  <span className="text-xs font-bold text-white">
                    {token.symbol.charAt(0)}
                  </span>
                </div>
                <div>
                  <p className="font-medium text-white text-sm">{token.symbol}</p>
                  <p className="text-white/70 text-xs">{token.name}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-medium text-white text-sm">
                  {formatCurrency(token.value)}
                </p>
                <p className={`text-xs ${
                  token.pnlPercentage >= 0 ? 'text-success' : 'text-danger'
                }`}>
                  {formatPercentage(token.pnlPercentage)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
