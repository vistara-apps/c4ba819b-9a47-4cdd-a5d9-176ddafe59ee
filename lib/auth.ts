import jwt from 'jsonwebtoken'
import { prisma } from './database'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'

export interface AuthUser {
  userId: string
  farcasterId?: string
  subscriptionTier: string
}

export function generateToken(user: AuthUser): string {
  return jwt.sign(user, JWT_SECRET, { expiresIn: '7d' })
}

export function verifyToken(token: string): AuthUser | null {
  try {
    return jwt.verify(token, JWT_SECRET) as AuthUser
  } catch (error) {
    return null
  }
}

export async function getUserFromToken(token: string): Promise<AuthUser | null> {
  const decoded = verifyToken(token)
  if (!decoded) return null

  // Verify session is still valid
  const session = await prisma.userSession.findUnique({
    where: { token },
    include: { user: true }
  })

  if (!session || session.expiresAt < new Date()) {
    return null
  }

  return {
    userId: session.user.userId,
    farcasterId: session.user.farcasterId || undefined,
    subscriptionTier: session.user.subscriptionTier
  }
}

export async function requireAuth(token: string): Promise<AuthUser> {
  const user = await getUserFromToken(token)
  if (!user) {
    throw new Error('Authentication required')
  }
  return user
}

export function getUserFromRequest(request: Request): AuthUser | null {
  const authHeader = request.headers.get('authorization')
  if (!authHeader?.startsWith('Bearer ')) {
    return null
  }

  const token = authHeader.substring(7)
  return verifyToken(token)
}

export async function getUserFromRequestAsync(request: Request): Promise<AuthUser | null> {
  const user = getUserFromRequest(request)
  if (!user) return null

  // Verify session
  const session = await prisma.userSession.findUnique({
    where: { token: request.headers.get('authorization')?.substring(7) || '' },
    include: { user: true }
  })

  if (!session || session.expiresAt < new Date()) {
    return null
  }

  return user
}

