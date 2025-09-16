import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/database'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const action = searchParams.get('action')
  const fid = searchParams.get('fid')
  const address = searchParams.get('address')

  try {
    switch (action) {
      case 'user-info':
        if (!fid) {
          return NextResponse.json({ error: 'Farcaster ID is required' }, { status: 400 })
        }

        const user = await prisma.user.findUnique({
          where: { farcasterId: fid },
          include: {
            wallets: true,
            portfolios: {
              include: {
                memecoin: true,
                wallet: true
              }
            },
            watchlists: {
              include: {
                memecoin: true
              }
            }
          }
        })

        if (!user) {
          return NextResponse.json({ error: 'User not found' }, { status: 404 })
        }

        return NextResponse.json({
          user: {
            userId: user.userId,
            farcasterId: user.farcasterId,
            subscriptionTier: user.subscriptionTier,
            walletCount: user.wallets.length,
            portfolioValue: user.portfolios.reduce((total, entry) =>
              total + (entry.quantity * entry.currentPrice), 0
            ),
            watchlistCount: user.watchlists.length
          }
        })

      case 'verify-address':
        if (!address) {
          return NextResponse.json({ error: 'Address is required' }, { status: 400 })
        }

        const walletUser = await prisma.user.findFirst({
          where: { walletAddress: address },
          select: {
            userId: true,
            farcasterId: true,
            subscriptionTier: true
          }
        })

        return NextResponse.json({
          verified: !!walletUser,
          user: walletUser || null
        })

      default:
        return NextResponse.json({
          error: 'Invalid action. Supported actions: user-info, verify-address'
        }, { status: 400 })
    }
  } catch (error) {
    console.error('Farcaster API error:', error)
    return NextResponse.json(
      { error: 'Failed to process Farcaster request' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { action, fid, address, signature, message } = body

    switch (action) {
      case 'authenticate':
        if (!fid || !address) {
          return NextResponse.json({ error: 'Farcaster ID and address are required' }, { status: 400 })
        }

        // Find or create user
        let user = await prisma.user.findUnique({
          where: { farcasterId: fid }
        })

        if (!user) {
          user = await prisma.user.create({
            data: {
              farcasterId: fid,
              walletAddress: address,
              subscriptionTier: 'free'
            }
          })

          // Create default wallet entry
          await prisma.wallet.create({
            data: {
              userId: user.userId,
              address: address,
              network: 'solana'
            }
          })
        } else {
          // Update wallet address if different
          if (user.walletAddress !== address) {
            await prisma.user.update({
              where: { userId: user.userId },
              data: { walletAddress: address }
            })
          }
        }

        // Generate JWT token
        const token = jwt.sign(
          {
            userId: user.userId,
            farcasterId: user.farcasterId,
            subscriptionTier: user.subscriptionTier
          },
          JWT_SECRET,
          { expiresIn: '7d' }
        )

        // Create session
        await prisma.userSession.create({
          data: {
            userId: user.userId,
            token: token,
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
          }
        })

        return NextResponse.json({
          success: true,
          token,
          user: {
            userId: user.userId,
            farcasterId: user.farcasterId,
            subscriptionTier: user.subscriptionTier
          }
        })

      case 'frame-action':
        const { buttonIndex, inputText, castHash } = body

        // Handle different frame actions
        switch (buttonIndex) {
          case 1: // Add to watchlist
            return handleWatchlistAction(body)

          case 2: // View portfolio
            return handlePortfolioAction(body)

          case 3: // Get risk score
            return handleRiskScoreAction(body)

          case 4: // Share discovery
            return handleShareAction(body)

          default:
            return NextResponse.json({
              error: 'Unknown frame action'
            }, { status: 400 })
        }

      default:
        return NextResponse.json({
          error: 'Invalid action. Supported actions: authenticate, frame-action'
        }, { status: 400 })
    }
  } catch (error) {
    console.error('Farcaster API POST error:', error)
    return NextResponse.json(
      { error: 'Failed to process request' },
      { status: 500 }
    )
  }
}

// Frame action handlers
async function handleWatchlistAction(body: any) {
  const { fid, memecoinId } = body

  if (!fid || !memecoinId) {
    return NextResponse.json({ error: 'Missing required parameters' }, { status: 400 })
  }

  const user = await prisma.user.findUnique({
    where: { farcasterId: fid }
  })

  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 })
  }

  // Add to watchlist
  await prisma.watchlist.upsert({
    where: {
      userId_memecoinId: {
        userId: user.userId,
        memecoinId: memecoinId
      }
    },
    update: {},
    create: {
      userId: user.userId,
      memecoinId: memecoinId
    }
  })

  return NextResponse.json({
    success: true,
    message: 'Added to watchlist',
    frame: {
      text: '✅ Added to your watchlist!',
      buttons: [
        { label: 'View Watchlist', action: 'post', target: '/api/farcaster?action=watchlist' },
        { label: 'Discover More', action: 'post', target: '/api/farcaster?action=discover' }
      ]
    }
  })
}

async function handlePortfolioAction(body: any) {
  const { fid } = body

  if (!fid) {
    return NextResponse.json({ error: 'Farcaster ID is required' }, { status: 400 })
  }

  const user = await prisma.user.findUnique({
    where: { farcasterId: fid },
    include: {
      portfolios: {
        include: {
          memecoin: true
        }
      }
    }
  })

  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 })
  }

  const totalValue = user.portfolios.reduce((total, entry) =>
    total + (entry.quantity * entry.currentPrice), 0
  )

  const topHolding = user.portfolios
    .sort((a, b) => (b.quantity * b.currentPrice) - (a.quantity * a.currentPrice))[0]

  return NextResponse.json({
    success: true,
    frame: {
      text: `Portfolio: $${totalValue.toFixed(2)}\nTop: ${topHolding?.memecoin.symbol || 'None'}`,
      buttons: [
        { label: 'View Details', action: 'post', target: '/api/farcaster?action=portfolio-details' },
        { label: 'Add Wallet', action: 'post', target: '/api/farcaster?action=add-wallet' }
      ]
    }
  })
}

async function handleRiskScoreAction(body: any) {
  const { memecoinId } = body

  if (!memecoinId) {
    return NextResponse.json({ error: 'Memecoin ID is required' }, { status: 400 })
  }

  const memecoin = await prisma.memecoin.findUnique({
    where: { memecoinId }
  })

  if (!memecoin) {
    return NextResponse.json({ error: 'Memecoin not found' }, { status: 404 })
  }

  const riskLabel = memecoin.riskScore <= 30 ? 'Low' :
                   memecoin.riskScore <= 70 ? 'Medium' : 'High'

  return NextResponse.json({
    success: true,
    frame: {
      text: `${memecoin.symbol} Risk: ${riskLabel} (${memecoin.riskScore}/100)`,
      buttons: [
        { label: 'View Analysis', action: 'post', target: `/api/farcaster?action=analysis&memecoinId=${memecoinId}` },
        { label: 'Add to Watchlist', action: 'post', target: `/api/farcaster?action=watchlist&memecoinId=${memecoinId}` }
      ]
    }
  })
}

async function handleShareAction(body: any) {
  const { memecoinId, fid } = body

  return NextResponse.json({
    success: true,
    frame: {
      text: 'Share this discovery with your network!',
      buttons: [
        { label: 'Cast About It', action: 'post', target: '/api/farcaster?action=cast' },
        { label: 'Back to Discover', action: 'post', target: '/api/farcaster?action=discover' }
      ]
    }
  })
}

