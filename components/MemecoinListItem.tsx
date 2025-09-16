import { Memecoin } from '../lib/types';
import { formatCurrency, formatNumber, formatPercentage } from '../lib/utils';
import { RiskMeter } from './RiskMeter';
import { TrendingUp, Users, Droplets, Plus, Check } from 'lucide-react';
import { Button } from './Button';
import { useState } from 'react';

interface MemecoinListItemProps {
  memecoin: Memecoin;
  onClick?: () => void;
  onAddToWatchlist?: () => void;
  showWatchlistButton?: boolean;
}

export function MemecoinListItem({
  memecoin,
  onClick,
  onAddToWatchlist,
  showWatchlistButton = false
}: MemecoinListItemProps) {
  const [isInWatchlist, setIsInWatchlist] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  const handleAddToWatchlist = async (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent triggering the onClick
    if (isAdding || !onAddToWatchlist) return;

    setIsAdding(true);
    try {
      await onAddToWatchlist();
      setIsInWatchlist(true);
    } catch (error) {
      console.error('Error adding to watchlist:', error);
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <div
      onClick={onClick}
      className="bg-surface rounded-xl p-4 border border-gray-100 hover:shadow-card transition-all duration-200 cursor-pointer"
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center">
            <span className="text-white font-bold text-sm">
              {memecoin.symbol.charAt(0)}
            </span>
          </div>
          <div>
            <h3 className="font-semibold text-text-primary">{memecoin.symbol}</h3>
            <p className="text-text-secondary text-sm">{memecoin.name}</p>
          </div>
        </div>
        <RiskMeter riskScore={memecoin.riskScore} size="sm" />
      </div>

      <div className="grid grid-cols-3 gap-4 mb-3">
        <div className="text-center">
          <div className="flex items-center justify-center space-x-1 mb-1">
            <TrendingUp className="w-3 h-3 text-text-secondary" />
            <span className="text-xs text-text-secondary">MCap</span>
          </div>
          <p className="font-semibold text-sm text-text-primary">
            {formatNumber(memecoin.marketCap)}
          </p>
        </div>
        <div className="text-center">
          <div className="flex items-center justify-center space-x-1 mb-1">
            <Users className="w-3 h-3 text-text-secondary" />
            <span className="text-xs text-text-secondary">Holders</span>
          </div>
          <p className="font-semibold text-sm text-text-primary">
            {formatNumber(memecoin.holders)}
          </p>
        </div>
        <div className="text-center">
          <div className="flex items-center justify-center space-x-1 mb-1">
            <Droplets className="w-3 h-3 text-text-secondary" />
            <span className="text-xs text-text-secondary">Volume</span>
          </div>
          <p className="font-semibold text-sm text-text-primary">
            {formatNumber(memecoin.volume24h)}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className={`px-2 py-1 rounded-md text-xs font-medium ${
          memecoin.priceChange24h >= 0
            ? 'bg-success/10 text-success'
            : 'bg-danger/10 text-danger'
        }`}>
          {formatPercentage(memecoin.priceChange24h)}
        </div>
        <div className="flex items-center space-x-2">
          {showWatchlistButton && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleAddToWatchlist}
              disabled={isAdding || isInWatchlist}
              className="text-xs px-2 py-1"
            >
              {isInWatchlist ? (
                <Check className="w-3 h-3" />
              ) : isAdding ? (
                <div className="w-3 h-3 border border-current border-t-transparent rounded-full animate-spin" />
              ) : (
                <Plus className="w-3 h-3" />
              )}
            </Button>
          )}
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
            <span className="text-xs text-text-secondary">Live</span>
          </div>
        </div>
      </div>
    </div>
  );
}
