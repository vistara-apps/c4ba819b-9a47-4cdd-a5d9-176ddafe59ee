# MemeScout - Solana Memecoin Discovery Platform

MemeScout is a Base Mini App for discovering, tracking, and profiting from Solana's hottest memecoins. Built with Next.js 15, MiniKit, and OnchainKit.

## Features

- **Solana Memecoin Scanner**: Real-time discovery of emerging memecoins with high potential
- **Portfolio Tracker**: Unified dashboard for all memecoin holdings across multiple wallets  
- **Risk Scoring**: Proprietary risk assessment for each memecoin based on on-chain data
- **Smart Strategies**: Backtested trading strategies with performance metrics
- **Farcaster Integration**: Seamless social sharing and in-frame actions

## Tech Stack

- **Framework**: Next.js 15 with App Router
- **Blockchain**: Base (via MiniKit) + Solana integration
- **UI**: Tailwind CSS with custom design system
- **Components**: OnchainKit for wallet functionality
- **TypeScript**: Full type safety throughout

## Getting Started

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.local.example .env.local
   ```
   Add your OnchainKit API key from [Coinbase Developer Platform](https://portal.cdp.coinbase.com/products/onchainkit)

4. Run the development server:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
├── app/                 # Next.js App Router
│   ├── layout.tsx      # Root layout with providers
│   ├── page.tsx        # Home page
│   ├── providers.tsx   # MiniKit & OnchainKit providers
│   └── globals.css     # Global styles
├── components/         # Reusable UI components
│   ├── AppShell.tsx    # Main app layout
│   ├── Card.tsx        # Card components
│   ├── Button.tsx      # Button component
│   └── ...
├── lib/               # Utilities and types
│   ├── types.ts       # TypeScript interfaces
│   └── utils.ts       # Helper functions
└── public/            # Static assets
```

## Key Components

- **AppShell**: Main app layout with navigation
- **PortfolioSummary**: Portfolio overview with P&L tracking
- **MemecoinScanner**: Real-time memecoin discovery
- **StrategyTracker**: Trading strategy recommendations
- **RiskMeter**: Visual risk assessment component

## Design System

The app uses a custom design system with:
- **Colors**: Primary (blue), accent (gold), success (green), danger (red)
- **Typography**: Inter font with semantic text sizes
- **Spacing**: Consistent spacing scale (xs: 4px, sm: 8px, md: 12px, lg: 16px, xl: 24px)
- **Shadows**: Card and modal shadows for depth
- **Animations**: Smooth transitions with 200ms duration

## API Integration

- **Solana RPC**: For on-chain data fetching
- **CoinGecko API**: Market data and token information
- **Farcaster Protocol**: Social identity and frame actions

## Deployment

The app is designed to be deployed as a Base Mini App and can be accessed through:
- Base App (primary)
- Farcaster frames
- Direct web access

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details
