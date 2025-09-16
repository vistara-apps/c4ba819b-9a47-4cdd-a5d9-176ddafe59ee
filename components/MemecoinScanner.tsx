'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './Card';
import { MemecoinListItem } from './MemecoinListItem';
import { Search, Filter, Zap, RefreshCw, Loader2 } from 'lucide-react';
import { Button } from './Button';
import { useAuth } from './AuthProvider';

interface Memecoin {
  memecoinId: string;
  contractAddress: string;
  symbol: string;
  name: string;
  marketCap: number;
  volume24h: number;
  priceChange24h: number;
  holders: number;
  liquidity: number;
  riskScore: number;
  trendingScore: number;
}

export function MemecoinScanner() {
  const { user } = useAuth();
  const [memecoins, setMemecoins] = useState<Memecoin[]>([]);
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRisk, setFilterRisk] = useState<'all' | 'low' | 'medium' | 'high'>('all');

  useEffect(() => {
    loadTrendingMemecoins();
  }, []);

  const loadTrendingMemecoins = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/memecoins?action=trending&limit=20');
      if (response.ok) {
        const data = await response.json();
        setMemecoins(data.memecoins || []);
      }
    } catch (error) {
      console.error('Error loading trending memecoins:', error);
    } finally {
      setLoading(false);
    }
  };

  const scanForNewMemecoins = async () => {
    try {
      setScanning(true);
      const response = await fetch('/api/memecoins?action=scan');
      if (response.ok) {
        const data = await response.json();
        if (data.memecoins && data.memecoins.length > 0) {
          setMemecoins(prev => [...data.memecoins, ...prev]);
        }
      }
    } catch (error) {
      console.error('Error scanning for memecoins:', error);
    } finally {
      setScanning(false);
    }
  };

  const handleAddToWatchlist = async (contractAddress: string) => {
    if (!user) return;

    try {
      const response = await fetch('/api/memecoins', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'add-to-watchlist',
          contractAddress
        })
      });

      if (response.ok) {
        // Could show a success toast here
        console.log('Added to watchlist');
      }
    } catch (error) {
      console.error('Error adding to watchlist:', error);
    }
  };

  const filteredMemecoins = memecoins.filter(memecoin => {
    const matchesSearch = !searchQuery ||
      memecoin.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
      memecoin.name.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesRisk = filterRisk === 'all' ||
      (filterRisk === 'low' && memecoin.riskScore <= 30) ||
      (filterRisk === 'medium' && memecoin.riskScore > 30 && memecoin.riskScore <= 70) ||
      (filterRisk === 'high' && memecoin.riskScore > 70);

    return matchesSearch && matchesRisk;
  });

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Zap className="w-5 h-5 text-accent" />
            <CardTitle>Trending Memecoins</CardTitle>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={scanForNewMemecoins}
              disabled={scanning}
            >
              {scanning ? (
                <Loader2 className="w-4 h-4 mr-1 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4 mr-1" />
              )}
              Scan
            </Button>
            <Button variant="outline" size="sm">
              <Filter className="w-4 h-4 mr-1" />
              Filter
            </Button>
          </div>
        </div>
        <p className="text-text-secondary text-sm mt-1">
          Real-time discovery of high-potential Solana memecoins
        </p>

        {/* Search and Filter Controls */}
        <div className="flex items-center space-x-4 mt-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search memecoins..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-3 py-2 bg-bg border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm"
            />
          </div>
          <select
            value={filterRisk}
            onChange={(e) => setFilterRisk(e.target.value as any)}
            className="px-3 py-2 bg-bg border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm"
          >
            <option value="all">All Risk Levels</option>
            <option value="low">Low Risk</option>
            <option value="medium">Medium Risk</option>
            <option value="high">High Risk</option>
          </select>
        </div>
      </CardHeader>

      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span className="ml-2">Loading trending memecoins...</span>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredMemecoins.length === 0 ? (
              <div className="text-center py-8 text-text-secondary">
                {searchQuery || filterRisk !== 'all'
                  ? 'No memecoins match your filters'
                  : 'No trending memecoins found'
                }
              </div>
            ) : (
              filteredMemecoins.map((memecoin) => (
                <MemecoinListItem
                  key={memecoin.memecoinId}
                  memecoin={memecoin}
                  onClick={() => console.log('View details:', memecoin.symbol)}
                  onAddToWatchlist={() => handleAddToWatchlist(memecoin.contractAddress)}
                  showWatchlistButton={!!user}
                />
              ))
            )}
          </div>
        )}

        {!loading && filteredMemecoins.length > 0 && (
          <div className="mt-6 text-center">
            <Button
              variant="outline"
              className="w-full"
              onClick={loadTrendingMemecoins}
            >
              Refresh List
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
