# MemeScout - Solana Memecoin Discovery Platform

MemeScout is a comprehensive Base Mini App for discovering, tracking, and profiting from Solana's hottest memecoins. Built with Next.js 15, MiniKit, and OnchainKit, featuring real-time scanning, risk assessment, and social integration.

## 🚀 Features

### Core Features
- **🔍 Solana Memecoin Scanner**: Real-time discovery of emerging memecoins with high potential
- **📊 Portfolio Tracker**: Unified dashboard for all memecoin holdings across multiple wallets
- **⚠️ Risk Scoring**: Proprietary risk assessment for each memecoin based on on-chain data
- **🎯 Smart Strategies**: Backtested trading strategies with performance metrics
- **🌐 Farcaster Integration**: Seamless social sharing and in-frame actions

### Advanced Features
- **📈 Real-time Analytics**: Live price tracking and volume monitoring
- **🔒 Secure Authentication**: Farcaster-based identity with JWT tokens
- **📱 Mobile-First Design**: Optimized for Base Mini App experience
- **⚡ High Performance**: Optimized API calls with caching and rate limiting
- **🎨 Custom Design System**: Consistent UI with Tailwind CSS

## 🛠️ Tech Stack

- **Framework**: Next.js 15 with App Router
- **Blockchain**: Base (via MiniKit) + Solana integration
- **Database**: PostgreSQL with Prisma ORM
- **UI**: Tailwind CSS with custom design system
- **Components**: OnchainKit for wallet functionality
- **TypeScript**: Full type safety throughout
- **Authentication**: JWT with Farcaster integration

## 📋 Prerequisites

- Node.js 18+
- PostgreSQL database
- Coinbase Developer Platform account (for OnchainKit API key)

## 🚀 Getting Started

### 1. Clone and Install

```bash
git clone <repository-url>
cd memescout
npm install
```

### 2. Environment Setup

Copy the environment template and configure your variables:

```bash
cp .env.example .env.local
```

Edit `.env.local` with your configuration:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/memescout"

# Authentication
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"

# Solana RPC
SOLANA_RPC_URL="https://api.mainnet-beta.solana.com"

# CoinGecko API (optional - for higher rate limits)
COINGECKO_API_KEY="your-coingecko-api-key"

# OnchainKit API Key (required)
NEXT_PUBLIC_ONCHAINKIT_API_KEY="your-onchainkit-api-key"

# Next.js URL (for Farcaster frames)
NEXT_PUBLIC_URL="http://localhost:3000"
```

### 3. Database Setup

```bash
# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate dev

# (Optional) Seed with sample data
npx prisma db seed
```

### 4. Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
├── app/                          # Next.js App Router
│   ├── api/                      # API routes
│   │   ├── auth/                 # Authentication endpoints
│   │   ├── farcaster/            # Farcaster integration
│   │   ├── memecoins/            # Memecoin data endpoints
│   │   ├── solana/               # Solana RPC integration
│   │   └── coingecko/            # Market data integration
│   ├── layout.tsx               # Root layout with providers
│   ├── page.tsx                 # Home page
│   ├── providers.tsx            # MiniKit & OnchainKit providers
│   └── globals.css              # Global styles
├── components/                   # Reusable UI components
│   ├── AppShell.tsx             # Main app layout
│   ├── AuthProvider.tsx         # Authentication context
│   ├── WalletConnect.tsx        # Wallet connection component
│   ├── MemecoinScanner.tsx      # Memecoin discovery
│   ├── PortfolioSummary.tsx     # Portfolio overview
│   ├── StrategyTracker.tsx      # Trading strategies
│   ├── RiskMeter.tsx            # Risk visualization
│   └── ui/                      # Base UI components
├── lib/                         # Utilities and business logic
│   ├── database.ts              # Prisma client
│   ├── auth.ts                  # Authentication utilities
│   ├── solana-scanner.ts        # Blockchain scanning
│   ├── risk-scoring.ts          # Risk assessment
│   ├── types.ts                 # TypeScript interfaces
│   └── utils.ts                 # Helper functions
├── prisma/                      # Database schema
│   └── schema.prisma            # Prisma schema definition
└── public/                      # Static assets
```

## 🔧 API Endpoints

### Authentication
- `POST /api/auth` - User authentication
- `GET /api/auth?action=me` - Get current user

### Memecoins
- `GET /api/memecoins?action=trending` - Get trending memecoins
- `GET /api/memecoins?action=scan` - Scan for new memecoins
- `GET /api/memecoins?action=details&contractAddress=...` - Get detailed memecoin info
- `POST /api/memecoins` - Watchlist management

### External APIs
- `GET /api/solana` - Solana blockchain data
- `GET /api/coingecko` - Market data from CoinGecko
- `GET /api/farcaster` - Farcaster integration

### Health Check
- `GET /api/health` - Application health status

## 🎨 Design System

### Colors
- **Primary**: `hsl(240 80% 50%)` - Blue for primary actions
- **Accent**: `hsl(40 90% 55%)` - Gold for highlights
- **Success**: `hsl(140 60% 45%)` - Green for positive states
- **Danger**: `hsl(0 70% 50%)` - Red for errors/warnings
- **Surface**: `hsl(0 0% 100%)` - White for cards/backgrounds
- **Background**: `hsl(240 5% 98%)` - Light gray background

### Typography
- **Font Family**: Inter (Google Fonts)
- **Display**: `text-3xl font-bold` - Large headings
- **Heading**: `text-xl font-semibold` - Section headings
- **Body**: `text-base font-normal` - Main content
- **Caption**: `text-sm font-normal` - Secondary text

### Spacing Scale
- **xs**: 4px
- **sm**: 8px
- **md**: 12px
- **lg**: 16px
- **xl**: 24px

## 🚀 Deployment

### Production Build

```bash
npm run build
npm start
```

### Environment Variables for Production

Ensure all environment variables are set in your production environment:

```env
NODE_ENV=production
DATABASE_URL="your-production-database-url"
JWT_SECRET="strong-production-jwt-secret"
SOLANA_RPC_URL="https://api.mainnet-beta.solana.com"
NEXT_PUBLIC_URL="https://your-domain.com"
```

### Base Mini App Deployment

1. Build the application for production
2. Deploy to Vercel, Netlify, or your preferred hosting platform
3. Configure the Base Mini App manifest
4. Test Farcaster frame integration

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature-name`
3. Make your changes with proper TypeScript types
4. Add tests if applicable
5. Ensure all linting passes: `npm run lint`
6. Submit a pull request with a clear description

## 📝 Business Model

MemeScout operates on a freemium model:

- **Free Tier**: Basic scanning and portfolio tracking
- **Basic ($5/mo)**: Advanced analytics and risk scoring
- **Premium ($15/mo)**: Full strategy access and real-time alerts

## 🔒 Security

- JWT-based authentication with secure token handling
- Rate limiting on API endpoints
- Input validation and sanitization
- Secure database connections with connection pooling

## 📊 Performance

- Optimized API calls with intelligent caching
- Lazy loading for components
- Image optimization with Next.js
- Database query optimization with Prisma

## 📄 License

MIT License - see LICENSE file for details

## 🆘 Support

For support and questions:
- Create an issue on GitHub
- Check the documentation
- Join our Discord community

---

Built with ❤️ for the Solana and Base ecosystems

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
