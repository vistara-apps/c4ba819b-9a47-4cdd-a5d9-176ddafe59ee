'use client';

import { Card, CardContent, CardHeader, CardTitle } from './Card';
import { generateMockData, formatPercentage } from '../lib/utils';
import { Target, TrendingUp, Shield, AlertTriangle } from 'lucide-react';
import { Button } from './Button';

export function StrategyTracker() {
  const { strategies } = generateMockData();

  const getRiskIcon = (riskLevel: string) => {
    switch (riskLevel) {
      case 'low':
        return <Shield className="w-4 h-4 text-success" />;
      case 'medium':
        return <AlertTriangle className="w-4 h-4 text-warning" />;
      case 'high':
        return <AlertTriangle className="w-4 h-4 text-danger" />;
      default:
        return <Shield className="w-4 h-4 text-text-secondary" />;
    }
  };

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'low':
        return 'text-success bg-success/10';
      case 'medium':
        return 'text-warning bg-warning/10';
      case 'high':
        return 'text-danger bg-danger/10';
      default:
        return 'text-text-secondary bg-gray-100';
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Target className="w-5 h-5 text-primary" />
            <CardTitle>Smart Strategies</CardTitle>
          </div>
          <Button variant="outline" size="sm">
            View All
          </Button>
        </div>
        <p className="text-text-secondary text-sm mt-1">
          Backtested trading strategies for memecoin profits
        </p>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-4">
          {strategies.map((strategy) => (
            <div
              key={strategy.strategyId}
              className="bg-gradient-card rounded-lg p-4 border border-gray-100"
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-text-primary">{strategy.name}</h3>
                  <p className="text-text-secondary text-sm">{strategy.description}</p>
                </div>
                <div className="text-right">
                  <div className="flex items-center space-x-1 mb-1">
                    <TrendingUp className="w-4 h-4 text-success" />
                    <span className="font-bold text-success">
                      {formatPercentage(strategy.performance)}
                    </span>
                  </div>
                  <div className={`px-2 py-1 rounded-md text-xs font-medium capitalize ${getRiskColor(strategy.riskLevel)}`}>
                    <div className="flex items-center space-x-1">
                      {getRiskIcon(strategy.riskLevel)}
                      <span>{strategy.riskLevel} Risk</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-4">
                <div className="text-center">
                  <p className="text-xs text-text-secondary mb-1">Win Rate</p>
                  <p className="font-semibold text-sm text-text-primary">
                    {strategy.backtestResults.winRate}%
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-text-secondary mb-1">Total Return</p>
                  <p className="font-semibold text-sm text-success">
                    {formatPercentage(strategy.backtestResults.totalReturn)}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-text-secondary mb-1">Max Drawdown</p>
                  <p className="font-semibold text-sm text-danger">
                    {formatPercentage(strategy.backtestResults.maxDrawdown)}
                  </p>
                </div>
              </div>

              <Button variant="primary" size="sm" className="w-full">
                Deploy Strategy
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
