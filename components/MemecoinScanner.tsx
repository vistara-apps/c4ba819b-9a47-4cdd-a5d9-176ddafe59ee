'use client';

import { Card, CardContent, CardHeader, CardTitle } from './Card';
import { MemecoinListItem } from './MemecoinListItem';
import { generateMockData } from '../lib/utils';
import { Search, Filter, Zap } from 'lucide-react';
import { Button } from './Button';

export function MemecoinScanner() {
  const { trending } = generateMockData();

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Zap className="w-5 h-5 text-accent" />
            <CardTitle>Trending Memecoins</CardTitle>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm">
              <Filter className="w-4 h-4 mr-1" />
              Filter
            </Button>
            <Button variant="outline" size="sm">
              <Search className="w-4 h-4 mr-1" />
              Search
            </Button>
          </div>
        </div>
        <p className="text-text-secondary text-sm mt-1">
          Real-time discovery of high-potential Solana memecoins
        </p>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-4">
          {trending.map((memecoin) => (
            <MemecoinListItem
              key={memecoin.memecoinId}
              memecoin={memecoin}
              onClick={() => console.log('View details:', memecoin.symbol)}
            />
          ))}
        </div>
        
        <div className="mt-6 text-center">
          <Button variant="outline" className="w-full">
            Load More Memecoins
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
