import { Connection, PublicKey, TOKEN_PROGRAM_ID } from '@solana/web3.js'
import { prisma } from './database'

const connection = new Connection(
  process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com',
  'confirmed'
)

export interface TokenMetrics {
  contractAddress: string
  symbol: string
  name: string
  marketCap: number
  volume24h: number
  priceChange24h: number
  holders: number
  liquidity: number
  riskScore: number
  trendingScore: number
}

export class SolanaScanner {
  private connection: Connection

  constructor() {
    this.connection = connection
  }

  /**
   * Scan for new memecoins with high growth potential
   */
  async scanForMemecoins(): Promise<TokenMetrics[]> {
    try {
      // Get recent token creation transactions
      const recentBlocks = await this.connection.getRecentBlockhash()
      const signatures = await this.connection.getConfirmedSignaturesForAddress2(
        TOKEN_PROGRAM_ID,
        { limit: 100 }
      )

      const memecoins: TokenMetrics[] = []

      for (const sig of signatures.slice(0, 20)) { // Limit to avoid rate limits
        try {
          const tx = await this.connection.getParsedTransaction(sig.signature)
          if (tx && tx.transaction.message.instructions) {
            // Look for token creation instructions
            const tokenCreations = tx.transaction.message.instructions.filter(
              (ix: any) => ix.programId.toString() === TOKEN_PROGRAM_ID.toString()
            )

            for (const creation of tokenCreations) {
              if (creation.parsed?.type === 'createAccount') {
                const tokenAddress = creation.parsed.info.newAccount

                // Check if this is a potential memecoin
                const metrics = await this.analyzeToken(tokenAddress)
                if (metrics && this.isPotentialMemecoin(metrics)) {
                  memecoins.push(metrics)
                }
              }
            }
          }
        } catch (error) {
          console.error('Error processing transaction:', error)
        }
      }

      return memecoins
    } catch (error) {
      console.error('Error scanning for memecoins:', error)
      return []
    }
  }

  /**
   * Analyze a specific token's metrics
   */
  async analyzeToken(tokenAddress: string): Promise<TokenMetrics | null> {
    try {
      const publicKey = new PublicKey(tokenAddress)

      // Get token supply
      const supply = await this.connection.getTokenSupply(publicKey)

      // Get largest holders
      const largestAccounts = await this.connection.getTokenLargestAccounts(publicKey)

      // Get recent transactions for volume calculation
      const signatures = await this.connection.getConfirmedSignaturesForAddress2(
        publicKey,
        { limit: 100 }
      )

      let volume24h = 0
      const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000

      for (const sig of signatures) {
        if (sig.blockTime && sig.blockTime * 1000 > oneDayAgo) {
          try {
            const tx = await this.connection.getParsedTransaction(sig.signature)
            if (tx && tx.meta) {
              // Estimate volume from transaction size (simplified)
              volume24h += tx.meta.fee || 0
            }
          } catch (error) {
            // Skip failed transactions
          }
        }
      }

      // Calculate risk score based on various factors
      const riskScore = this.calculateRiskScore({
        holderCount: largestAccounts.value.length,
        topHolderPercentage: largestAccounts.value[0]?.uiAmount ?
          (largestAccounts.value[0].uiAmount / supply.value.uiAmount!) * 100 : 0,
        supply: supply.value.uiAmount || 0
      })

      // Calculate trending score (simplified)
      const trendingScore = Math.min(100, volume24h / 1000000 * 10) // Scale volume to 0-100

      return {
        contractAddress: tokenAddress,
        symbol: `TOKEN_${tokenAddress.slice(0, 4)}`, // Placeholder
        name: `Token ${tokenAddress.slice(0, 8)}`, // Placeholder
        marketCap: (supply.value.uiAmount || 0) * 0.000001, // Mock price calculation
        volume24h,
        priceChange24h: Math.random() * 200 - 100, // Mock price change
        holders: largestAccounts.value.length,
        liquidity: volume24h * 0.1, // Simplified liquidity calculation
        riskScore,
        trendingScore
      }
    } catch (error) {
      console.error('Error analyzing token:', error)
      return null
    }
  }

  /**
   * Calculate risk score based on token metrics
   */
  private calculateRiskScore(metrics: {
    holderCount: number
    topHolderPercentage: number
    supply: number
  }): number {
    let riskScore = 50 // Base score

    // Penalize low holder count
    if (metrics.holderCount < 10) riskScore += 30
    else if (metrics.holderCount < 50) riskScore += 15

    // Penalize high concentration in top holder
    if (metrics.topHolderPercentage > 50) riskScore += 25
    else if (metrics.topHolderPercentage > 20) riskScore += 10

    // Penalize very low supply (potential rug pull)
    if (metrics.supply < 1000000) riskScore += 20

    return Math.min(100, Math.max(0, riskScore))
  }

  /**
   * Determine if a token is a potential memecoin
   */
  private isPotentialMemecoin(metrics: TokenMetrics): boolean {
    return (
      metrics.riskScore < 80 && // Not too risky
      metrics.trendingScore > 20 && // Some trending activity
      metrics.holders > 5 && // Has some holders
      metrics.volume24h > 1000 // Has some volume
    )
  }

  /**
   * Get trending memecoins from database
   */
  async getTrendingMemecoins(limit: number = 20): Promise<TokenMetrics[]> {
    try {
      const memecoins = await prisma.memecoin.findMany({
        where: {
          trendingScore: {
            gt: 20
          }
        },
        orderBy: {
          trendingScore: 'desc'
        },
        take: limit
      })

      return memecoins.map(coin => ({
        contractAddress: coin.contractAddress,
        symbol: coin.symbol,
        name: coin.name,
        marketCap: coin.marketCap,
        volume24h: coin.volume24h,
        priceChange24h: coin.priceChange24h,
        holders: coin.holders,
        liquidity: coin.liquidity,
        riskScore: coin.riskScore,
        trendingScore: coin.trendingScore
      }))
    } catch (error) {
      console.error('Error getting trending memecoins:', error)
      return []
    }
  }

  /**
   * Update memecoin data in database
   */
  async updateMemecoinData(tokenAddress: string, metrics: Partial<TokenMetrics>): Promise<void> {
    try {
      await prisma.memecoin.upsert({
        where: { contractAddress: tokenAddress },
        update: {
          ...metrics,
          scanTimestamp: new Date()
        },
        create: {
          contractAddress: tokenAddress,
          symbol: metrics.symbol || '',
          name: metrics.name || '',
          marketCap: metrics.marketCap || 0,
          volume24h: metrics.volume24h || 0,
          priceChange24h: metrics.priceChange24h || 0,
          holders: metrics.holders || 0,
          liquidity: metrics.liquidity || 0,
          riskScore: metrics.riskScore || 50,
          trendingScore: metrics.trendingScore || 0
        }
      })
    } catch (error) {
      console.error('Error updating memecoin data:', error)
    }
  }
}

// Export singleton instance
export const solanaScanner = new SolanaScanner()

