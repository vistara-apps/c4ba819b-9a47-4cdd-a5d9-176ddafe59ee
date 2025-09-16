import { AppShell } from '../components/AppShell';
import { PortfolioSummary } from '../components/PortfolioSummary';
import { MemecoinScanner } from '../components/MemecoinScanner';
import { StrategyTracker } from '../components/StrategyTracker';

export default function HomePage() {
  return (
    <AppShell>
      <div className="space-y-6">
        <PortfolioSummary />
        <MemecoinScanner />
        <StrategyTracker />
      </div>
    </AppShell>
  );
}
