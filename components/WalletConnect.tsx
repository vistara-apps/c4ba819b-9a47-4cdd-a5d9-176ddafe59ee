'use client';

import { useState } from 'react';
import { useAuth } from './AuthProvider';
import { Button } from './Button';
import { Wallet, Loader2 } from 'lucide-react';

export function WalletConnect() {
  const { user, login, logout, isLoading } = useAuth();
  const [isConnecting, setIsConnecting] = useState(false);
  const [farcasterId, setFarcasterId] = useState('');

  const handleConnect = async () => {
    if (!farcasterId.trim()) {
      alert('Please enter your Farcaster ID');
      return;
    }

    setIsConnecting(true);
    try {
      // For demo purposes, we'll use a mock wallet address
      // In production, this would integrate with actual wallet connection
      const mockWalletAddress = '11111111111111111111111111111112'; // Mock Solana address

      await login(farcasterId.trim(), mockWalletAddress);
    } catch (error) {
      console.error('Connection failed:', error);
      alert('Failed to connect. Please try again.');
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDisconnect = () => {
    logout();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-4">
        <Loader2 className="w-6 h-6 animate-spin" />
        <span className="ml-2">Loading...</span>
      </div>
    );
  }

  if (user) {
    return (
      <div className="flex items-center space-x-4 p-4 bg-surface rounded-lg">
        <div className="flex items-center space-x-2">
          <Wallet className="w-5 h-5 text-primary" />
          <div>
            <p className="text-sm font-medium text-text-primary">
              Connected as {user.farcasterId}
            </p>
            <p className="text-xs text-text-secondary">
              Tier: {user.subscriptionTier}
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleDisconnect}
        >
          Disconnect
        </Button>
      </div>
    );
  }

  return (
    <div className="p-6 bg-surface rounded-lg space-y-4">
      <div className="text-center">
        <Wallet className="w-12 h-12 text-primary mx-auto mb-2" />
        <h3 className="text-lg font-semibold text-text-primary mb-2">
          Connect Your Wallet
        </h3>
        <p className="text-sm text-text-secondary">
          Connect your Farcaster account and wallet to access MemeScout features
        </p>
      </div>

      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium text-text-primary mb-1">
            Farcaster ID
          </label>
          <input
            type="text"
            value={farcasterId}
            onChange={(e) => setFarcasterId(e.target.value)}
            placeholder="Enter your Farcaster ID"
            className="w-full px-3 py-2 bg-bg border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          />
        </div>

        <Button
          onClick={handleConnect}
          disabled={isConnecting}
          className="w-full"
        >
          {isConnecting ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Connecting...
            </>
          ) : (
            <>
              <Wallet className="w-4 h-4 mr-2" />
              Connect Wallet
            </>
          )}
        </Button>
      </div>

      <div className="text-xs text-text-secondary text-center">
        By connecting, you agree to our Terms of Service and Privacy Policy
      </div>
    </div>
  );
}

