import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/database'
import { solanaScanner } from '@/lib/solana-scanner'
import { riskScorer } from '@/lib/risk-scoring'
import { getUserFromRequestAsync } from '@/lib/auth'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const action = searchParams.get('action')
  const contractAddress = searchParams.get('contractAddress')
  const limit = parseInt(searchParams.get('limit') || '20')

  try {
    switch (action) {
      case 'trending':
        const trendingMemecoins = await solanaScanner.getTrendingMemecoins(limit)
        return NextResponse.json({ memecoins: trendingMemecoins })

      case 'scan':
        const scannedMemecoins = await solanaScanner.scanForMemecoins()
        return NextResponse.json({ memecoins: scannedMemecoins })

      case 'details':
        if (!contractAddress) {
          return NextResponse.json({ error: 'Contract address is required' }, { status: 400 })
        }

        // Get from database first
        let memecoin = await prisma.memecoin.findUnique({
          where: { contractAddress }
        })

        // If not in database or old, scan fresh data
        if (!memecoin || (new Date().getTime() - memecoin.scanTimestamp.getTime()) > 3600000) { // 1 hour
          const freshData = await solanaScanner.analyzeToken(contractAddress)
          if (freshData) {
            await solanaScanner.updateMemecoinData(contractAddress, freshData)
            memecoin = await prisma.memecoin.findUnique({
              where: { contractAddress }
            })
          }
        }

        if (!memecoin) {
          return NextResponse.json({ error: 'Memecoin not found' }, { status: 404 })
        }

        // Get risk analysis
        const riskAnalysis = await riskScorer.calculateRiskScore(contractAddress)

        return NextResponse.json({
          memecoin: {
            ...memecoin,
            riskAnalysis
          }
        })

      case 'search':
        const query = searchParams.get('q')
        if (!query) {
          return NextResponse.json({ error: 'Search query is required' }, { status: 400 })
        }

        const searchResults = await prisma.memecoin.findMany({
          where: {
            OR: [
              { symbol: { contains: query, mode: 'insensitive' } },
              { name: { contains: query, mode: 'insensitive' } },
              { contractAddress: { contains: query } }
            ]
          },
          take: limit,
          orderBy: { trendingScore: 'desc' }
        })

        return NextResponse.json({ memecoins: searchResults })

      default:
        return NextResponse.json({
          error: 'Invalid action. Supported actions: trending, scan, details, search'
        }, { status: 400 })
    }
  } catch (error) {
    console.error('Memecoins API error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch memecoin data' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getUserFromRequestAsync(request)
    if (!user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }

    const body = await request.json()
    const { action, contractAddress, symbol, name } = body

    switch (action) {
      case 'add-to-watchlist':
        if (!contractAddress) {
          return NextResponse.json({ error: 'Contract address is required' }, { status: 400 })
        }

        // Ensure memecoin exists in database
        let memecoin = await prisma.memecoin.findUnique({
          where: { contractAddress }
        })

        if (!memecoin) {
          // Create basic entry if not exists
          const tokenData = await solanaScanner.analyzeToken(contractAddress)
          if (tokenData) {
            await solanaScanner.updateMemecoinData(contractAddress, tokenData)
            memecoin = await prisma.memecoin.findUnique({
              where: { contractAddress }
            })
          } else {
            // Create with provided data
            memecoin = await prisma.memecoin.create({
              data: {
                contractAddress,
                symbol: symbol || `TOKEN_${contractAddress.slice(0, 4)}`,
                name: name || `Token ${contractAddress.slice(0, 8)}`,
                riskScore: 50,
                trendingScore: 0
              }
            })
          }
        }

        if (!memecoin) {
          return NextResponse.json({ error: 'Failed to create memecoin entry' }, { status: 500 })
        }

        // Add to watchlist
        await prisma.watchlist.upsert({
          where: {
            userId_memecoinId: {
              userId: user.userId,
              memecoinId: memecoin.memecoinId
            }
          },
          update: {},
          create: {
            userId: user.userId,
            memecoinId: memecoin.memecoinId
          }
        })

        return NextResponse.json({
          success: true,
          message: 'Added to watchlist'
        })

      case 'remove-from-watchlist':
        if (!contractAddress) {
          return NextResponse.json({ error: 'Contract address is required' }, { status: 400 })
        }

        const memecoinToRemove = await prisma.memecoin.findUnique({
          where: { contractAddress }
        })

        if (!memecoinToRemove) {
          return NextResponse.json({ error: 'Memecoin not found' }, { status: 404 })
        }

        await prisma.watchlist.deleteMany({
          where: {
            userId: user.userId,
            memecoinId: memecoinToRemove.memecoinId
          }
        })

        return NextResponse.json({
          success: true,
          message: 'Removed from watchlist'
        })

      case 'update-data':
        if (!contractAddress) {
          return NextResponse.json({ error: 'Contract address is required' }, { status: 400 })
        }

        // Force refresh token data
        const updatedData = await solanaScanner.analyzeToken(contractAddress)
        if (updatedData) {
          await solanaScanner.updateMemecoinData(contractAddress, updatedData)

          // Recalculate risk score
          const riskAnalysis = await riskScorer.calculateRiskScore(contractAddress)

          return NextResponse.json({
            success: true,
            data: updatedData,
            riskAnalysis
          })
        }

        return NextResponse.json({ error: 'Failed to update token data' }, { status: 500 })

      default:
        return NextResponse.json({
          error: 'Invalid action. Supported actions: add-to-watchlist, remove-from-watchlist, update-data'
        }, { status: 400 })
    }
  } catch (error) {
    console.error('Memecoins API POST error:', error)
    return NextResponse.json(
      { error: 'Failed to process request' },
      { status: 500 }
    )
  }
}

