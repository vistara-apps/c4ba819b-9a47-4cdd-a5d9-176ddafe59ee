import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'MemeScout - Discover Solana Memecoins',
  description: 'Discover, Track, and Profit from Solana\'s Hottest Memecoins',
  openGraph: {
    title: 'MemeScout',
    description: 'Discover, Track, and Profit from Solana\'s Hottest Memecoins',
    type: 'website',
  },
  other: {
    'fc:frame': 'vNext',
    'fc:frame:name': 'MemeScout',
    'fc:frame:icon': '/icon.png',
    'fc:frame:home_url': process.env.NEXT_PUBLIC_URL || 'http://localhost:3000',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
