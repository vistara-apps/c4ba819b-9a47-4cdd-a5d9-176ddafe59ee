import { NextRequest, NextResponse } from 'next/server'
import { Connection, PublicKey, LAMPORTS_PER_SOL } from '@solana/web3.js'
import { TOKEN_PROGRAM_ID } from '@solana/spl-token'

// Initialize Solana connection
const connection = new Connection(
  process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com',
  'confirmed'
)

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const action = searchParams.get('action')
  const address = searchParams.get('address')

  try {
    switch (action) {
      case 'balance':
        if (!address) {
          return NextResponse.json({ error: 'Address is required' }, { status: 400 })
        }
        const balance = await connection.getBalance(new PublicKey(address))
        return NextResponse.json({
          address,
          balance: balance / LAMPORTS_PER_SOL,
          lamports: balance
        })

      case 'tokens':
        if (!address) {
          return NextResponse.json({ error: 'Address is required' }, { status: 400 })
        }
        const tokenAccounts = await connection.getTokenAccountsByOwner(
          new PublicKey(address),
          { programId: TOKEN_PROGRAM_ID }
        )

        const tokens = await Promise.all(
          tokenAccounts.value.map(async (account) => {
            const accountInfo = await connection.getAccountInfo(account.account.owner)
            const tokenAmount = await connection.getTokenAccountBalance(account.pubkey)

            return {
              mint: account.account.data.slice(0, 32), // Token mint address
              amount: tokenAmount.value.uiAmount,
              decimals: tokenAmount.value.decimals,
              address: account.pubkey.toString()
            }
          })
        )

        return NextResponse.json({ tokens })

      case 'recent-blocks':
        const recentBlockhash = await connection.getRecentBlockhash()
        const blockHeight = await connection.getBlockHeight()

        return NextResponse.json({
          blockHeight,
          recentBlockhash: recentBlockhash.blockhash,
          lastValidBlockHeight: recentBlockhash.lastValidBlockHeight
        })

      case 'token-info':
        const tokenAddress = searchParams.get('tokenAddress')
        if (!tokenAddress) {
          return NextResponse.json({ error: 'Token address is required' }, { status: 400 })
        }

        // Get token supply
        const supply = await connection.getTokenSupply(new PublicKey(tokenAddress))

        // Get largest accounts (holders)
        const largestAccounts = await connection.getTokenLargestAccounts(new PublicKey(tokenAddress))

        return NextResponse.json({
          address: tokenAddress,
          supply: supply.value.uiAmount,
          decimals: supply.value.decimals,
          largestHolders: largestAccounts.value.map(account => ({
            address: account.address.toString(),
            amount: account.uiAmount,
            percentage: (account.uiAmount! / supply.value.uiAmount!) * 100
          }))
        })

      default:
        return NextResponse.json({
          error: 'Invalid action. Supported actions: balance, tokens, recent-blocks, token-info'
        }, { status: 400 })
    }
  } catch (error) {
    console.error('Solana API error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch data from Solana' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { action, addresses } = body

    if (action === 'batch-balance' && addresses) {
      const balances = await Promise.all(
        addresses.map(async (address: string) => {
          try {
            const balance = await connection.getBalance(new PublicKey(address))
            return {
              address,
              balance: balance / LAMPORTS_PER_SOL,
              success: true
            }
          } catch (error) {
            return {
              address,
              balance: 0,
              success: false,
              error: 'Invalid address or network error'
            }
          }
        })
      )

      return NextResponse.json({ balances })
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  } catch (error) {
    console.error('Solana API POST error:', error)
    return NextResponse.json(
      { error: 'Failed to process request' },
      { status: 500 }
    )
  }
}

