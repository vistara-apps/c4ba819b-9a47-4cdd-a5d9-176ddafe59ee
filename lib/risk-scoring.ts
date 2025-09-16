import { Connection, PublicKey } from '@solana/web3.js'

const connection = new Connection(
  process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com',
  'confirmed'
)

export interface RiskFactors {
  holderDistribution: number // 0-100, higher = more concentrated
  liquidityLocked: number // 0-100, percentage of liquidity locked
  contractAge: number // days since creation
  transactionVolume: number // recent transaction volume
  socialMetrics: number // social media mentions/activity
  teamTransparency: number // 0-100, based on available info
  auditStatus: boolean // whether contract has been audited
  similarScams: number // number of similar scam patterns detected
}

export interface RiskScore {
  totalScore: number // 0-100
  riskLevel: 'low' | 'medium' | 'high' | 'extreme'
  factors: RiskFactors
  recommendations: string[]
}

/**
 * Comprehensive risk scoring system for memecoins
 */
export class RiskScorer {
  /**
   * Calculate comprehensive risk score for a memecoin
   */
  async calculateRiskScore(contractAddress: string): Promise<RiskScore> {
    try {
      const factors = await this.analyzeRiskFactors(contractAddress)
      const totalScore = this.computeTotalScore(factors)
      const riskLevel = this.determineRiskLevel(totalScore)
      const recommendations = this.generateRecommendations(factors, riskLevel)

      return {
        totalScore,
        riskLevel,
        factors,
        recommendations
      }
    } catch (error) {
      console.error('Error calculating risk score:', error)
      return this.getDefaultRiskScore()
    }
  }

  /**
   * Analyze various risk factors for a contract
   */
  private async analyzeRiskFactors(contractAddress: string): Promise<RiskFactors> {
    const publicKey = new PublicKey(contractAddress)

    // Analyze holder distribution
    const holderDistribution = await this.analyzeHolderDistribution(publicKey)

    // Check liquidity locking (simplified)
    const liquidityLocked = await this.checkLiquidityLocking(contractAddress)

    // Get contract age
    const contractAge = await this.getContractAge(publicKey)

    // Analyze transaction patterns
    const transactionVolume = await this.analyzeTransactionVolume(publicKey)

    // Social metrics (placeholder - would integrate with social APIs)
    const socialMetrics = await this.getSocialMetrics(contractAddress)

    // Team transparency (placeholder)
    const teamTransparency = await this.assessTeamTransparency(contractAddress)

    // Audit status (placeholder)
    const auditStatus = await this.checkAuditStatus(contractAddress)

    // Similar scam detection
    const similarScams = await this.detectSimilarScams(contractAddress)

    return {
      holderDistribution,
      liquidityLocked,
      contractAge,
      transactionVolume,
      socialMetrics,
      teamTransparency,
      auditStatus,
      similarScams
    }
  }

  /**
   * Analyze holder distribution concentration
   */
  private async analyzeHolderDistribution(publicKey: PublicKey): Promise<number> {
    try {
      const largestAccounts = await connection.getTokenLargestAccounts(publicKey)
      const supply = await connection.getTokenSupply(publicKey)

      if (largestAccounts.value.length === 0 || !supply.value.uiAmount) {
        return 100 // Maximum risk if no data
      }

      // Calculate concentration in top 10 holders
      const top10Percentage = largestAccounts.value
        .slice(0, 10)
        .reduce((sum, account) => sum + (account.uiAmount || 0), 0) / supply.value.uiAmount * 100

      // Convert to 0-100 scale where higher = more concentrated = higher risk
      return Math.min(100, top10Percentage * 2)
    } catch (error) {
      console.error('Error analyzing holder distribution:', error)
      return 50 // Medium risk if analysis fails
    }
  }

  /**
   * Check liquidity locking status
   */
  private async checkLiquidityLocking(contractAddress: string): Promise<number> {
    // This is a simplified check - in production, you'd check actual liquidity pools
    // and locked liquidity contracts
    try {
      // Placeholder logic - would check Raydium, Orca, etc. pools
      const lockedPercentage = Math.random() * 100 // Mock value
      return 100 - lockedPercentage // Higher locked liquidity = lower risk
    } catch (error) {
      return 50 // Unknown liquidity status
    }
  }

  /**
   * Get contract age in days
   */
  private async getContractAge(publicKey: PublicKey): Promise<number> {
    try {
      const accountInfo = await connection.getAccountInfo(publicKey)
      if (!accountInfo) return 0

      const creationTime = accountInfo.lamports // This is not accurate, but for demo
      const ageInDays = (Date.now() - creationTime) / (1000 * 60 * 60 * 24)

      return Math.max(0, ageInDays)
    } catch (error) {
      return 0
    }
  }

  /**
   * Analyze recent transaction volume
   */
  private async analyzeTransactionVolume(publicKey: PublicKey): Promise<number> {
    try {
      const signatures = await connection.getConfirmedSignaturesForAddress2(
        publicKey,
        { limit: 100 }
      )

      const recentTxs = signatures.filter(sig =>
        sig.blockTime && (Date.now() - sig.blockTime * 1000) < 24 * 60 * 60 * 1000
      )

      // Normalize to 0-100 scale
      return Math.min(100, recentTxs.length * 2)
    } catch (error) {
      return 0
    }
  }

  /**
   * Get social media metrics
   */
  private async getSocialMetrics(contractAddress: string): Promise<number> {
    // Placeholder - would integrate with Twitter, Telegram, Discord APIs
    // For now, return a random score
    return Math.random() * 100
  }

  /**
   * Assess team transparency
   */
  private async assessTeamTransparency(contractAddress: string): Promise<number> {
    // Placeholder - would check for team info, website, docs, etc.
    return Math.random() * 100
  }

  /**
   * Check audit status
   */
  private async checkAuditStatus(contractAddress: string): Promise<boolean> {
    // Placeholder - would check audit databases
    return Math.random() > 0.7 // 30% chance of being audited
  }

  /**
   * Detect similar scam patterns
   */
  private async detectSimilarScams(contractAddress: string): Promise<number> {
    // Placeholder - would use ML models to detect scam patterns
    return Math.floor(Math.random() * 5) // 0-4 similar scams detected
  }

  /**
   * Compute total risk score from factors
   */
  private computeTotalScore(factors: RiskFactors): number {
    const weights = {
      holderDistribution: 0.25,
      liquidityLocked: 0.20,
      contractAge: 0.15,
      transactionVolume: 0.15,
      socialMetrics: 0.10,
      teamTransparency: 0.10,
      auditStatus: 0.03,
      similarScams: 0.02
    }

    let score = 0

    // Holder distribution (higher concentration = higher risk)
    score += factors.holderDistribution * weights.holderDistribution

    // Liquidity locked (lower locked liquidity = higher risk)
    score += (100 - factors.liquidityLocked) * weights.liquidityLocked

    // Contract age (newer contracts = higher risk)
    const ageRisk = Math.max(0, 30 - factors.contractAge) // 30 days of high risk
    score += (ageRisk / 30) * 100 * weights.contractAge

    // Transaction volume (lower volume = higher risk for new tokens)
    score += (100 - factors.transactionVolume) * weights.transactionVolume

    // Social metrics (lower social presence = higher risk)
    score += (100 - factors.socialMetrics) * weights.socialMetrics

    // Team transparency (lower transparency = higher risk)
    score += (100 - factors.teamTransparency) * weights.teamTransparency

    // Audit status (no audit = higher risk)
    if (!factors.auditStatus) {
      score += 100 * weights.auditStatus
    }

    // Similar scams (more similar scams = higher risk)
    score += (factors.similarScams / 5) * 100 * weights.similarScams

    return Math.min(100, Math.max(0, score))
  }

  /**
   * Determine risk level from total score
   */
  private determineRiskLevel(score: number): 'low' | 'medium' | 'high' | 'extreme' {
    if (score <= 25) return 'low'
    if (score <= 50) return 'medium'
    if (score <= 75) return 'high'
    return 'extreme'
  }

  /**
   * Generate recommendations based on risk factors
   */
  private generateRecommendations(factors: RiskFactors, riskLevel: string): string[] {
    const recommendations: string[] = []

    if (factors.holderDistribution > 70) {
      recommendations.push('High holder concentration detected - monitor for potential sell-offs')
    }

    if (factors.liquidityLocked < 30) {
      recommendations.push('Low liquidity locking - consider waiting for more liquidity to be locked')
    }

    if (factors.contractAge < 7) {
      recommendations.push('Very new contract - exercise extra caution with new tokens')
    }

    if (!factors.auditStatus) {
      recommendations.push('Contract not audited - consider tokens with security audits')
    }

    if (factors.similarScams > 2) {
      recommendations.push('Similar scam patterns detected - research thoroughly before investing')
    }

    if (recommendations.length === 0) {
      recommendations.push('Token appears to have reasonable risk metrics')
    }

    return recommendations
  }

  /**
   * Get default risk score when analysis fails
   */
  private getDefaultRiskScore(): RiskScore {
    return {
      totalScore: 75,
      riskLevel: 'high',
      factors: {
        holderDistribution: 50,
        liquidityLocked: 50,
        contractAge: 0,
        transactionVolume: 0,
        socialMetrics: 50,
        teamTransparency: 50,
        auditStatus: false,
        similarScams: 0
      },
      recommendations: ['Unable to analyze token - exercise caution']
    }
  }
}

// Export singleton instance
export const riskScorer = new RiskScorer()

