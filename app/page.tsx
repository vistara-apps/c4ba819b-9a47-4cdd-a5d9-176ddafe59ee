import { AppShell } from '../components/AppShell';
import { PortfolioSummary } from '../components/PortfolioSummary';
import { MemecoinScanner } from '../components/MemecoinScanner';
import { StrategyTracker } from '../components/StrategyTracker';
import { WalletConnect } from '../components/WalletConnect';
import { useAuth } from '../components/AuthProvider';

function HomeContent() {
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <WalletConnect />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PortfolioSummary />
      <MemecoinScanner />
      <StrategyTracker />
    </div>
  );
}

export default function HomePage() {
  return (
    <AppShell>
      <HomeContent />
    </AppShell>
  );
}
