import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/database'
import { generateToken, verifyToken } from '@/lib/auth'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { action, farcasterId, walletAddress, token } = body

    switch (action) {
      case 'login':
        if (!farcasterId || !walletAddress) {
          return NextResponse.json(
            { error: 'Farcaster ID and wallet address are required' },
            { status: 400 }
          )
        }

        // Find or create user
        let user = await prisma.user.findUnique({
          where: { farcasterId }
        })

        if (!user) {
          user = await prisma.user.create({
            data: {
              farcasterId,
              walletAddress,
              subscriptionTier: 'free'
            }
          })

          // Create default wallet entry
          await prisma.wallet.create({
            data: {
              userId: user.userId,
              address: walletAddress,
              network: 'solana'
            }
          })
        } else {
          // Update wallet address if different
          if (user.walletAddress !== walletAddress) {
            await prisma.user.update({
              where: { userId: user.userId },
              data: { walletAddress }
            })
          }
        }

        // Generate JWT token
        const authToken = generateToken({
          userId: user.userId,
          farcasterId: user.farcasterId!,
          subscriptionTier: user.subscriptionTier
        })

        // Create session
        await prisma.userSession.create({
          data: {
            userId: user.userId,
            token: authToken,
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
          }
        })

        return NextResponse.json({
          success: true,
          token: authToken,
          user: {
            userId: user.userId,
            farcasterId: user.farcasterId,
            subscriptionTier: user.subscriptionTier
          }
        })

      case 'verify':
        if (!token) {
          return NextResponse.json(
            { error: 'Token is required' },
            { status: 400 }
          )
        }

        const decoded = verifyToken(token)
        if (!decoded) {
          return NextResponse.json(
            { error: 'Invalid token' },
            { status: 401 }
          )
        }

        // Verify session exists and is valid
        const session = await prisma.userSession.findUnique({
          where: { token },
          include: { user: true }
        })

        if (!session || session.expiresAt < new Date()) {
          return NextResponse.json(
            { error: 'Session expired' },
            { status: 401 }
          )
        }

        return NextResponse.json({
          success: true,
          user: {
            userId: session.user.userId,
            farcasterId: session.user.farcasterId,
            subscriptionTier: session.user.subscriptionTier
          }
        })

      case 'logout':
        if (!token) {
          return NextResponse.json(
            { error: 'Token is required' },
            { status: 400 }
          )
        }

        // Delete session
        await prisma.userSession.deleteMany({
          where: { token }
        })

        return NextResponse.json({
          success: true,
          message: 'Logged out successfully'
        })

      default:
        return NextResponse.json(
          { error: 'Invalid action. Supported actions: login, verify, logout' },
          { status: 400 }
        )
    }
  } catch (error) {
    console.error('Auth API error:', error)
    return NextResponse.json(
      { error: 'Authentication failed' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const action = searchParams.get('action')
  const token = request.headers.get('authorization')?.replace('Bearer ', '')

  if (action === 'me' && token) {
    try {
      const decoded = verifyToken(token)
      if (!decoded) {
        return NextResponse.json({ error: 'Invalid token' }, { status: 401 })
      }

      const session = await prisma.userSession.findUnique({
        where: { token },
        include: {
          user: {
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
          }
        }
      })

      if (!session || session.expiresAt < new Date()) {
        return NextResponse.json({ error: 'Session expired' }, { status: 401 })
      }

      return NextResponse.json({
        user: {
          userId: session.user.userId,
          farcasterId: session.user.farcasterId,
          subscriptionTier: session.user.subscriptionTier,
          wallets: session.user.wallets,
          portfolioCount: session.user.portfolios.length,
          watchlistCount: session.user.watchlists.length
        }
      })
    } catch (error) {
      console.error('Get user error:', error)
      return NextResponse.json({ error: 'Failed to get user data' }, { status: 500 })
    }
  }

  return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
}

