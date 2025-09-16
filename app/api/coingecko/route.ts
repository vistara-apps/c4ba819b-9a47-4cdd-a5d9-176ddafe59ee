import { NextRequest, NextResponse } from 'next/server'
import axios from 'axios'

const COINGECKO_API_BASE = 'https://api.coingecko.com/api/v3'
const API_KEY = process.env.COINGECKO_API_KEY // Optional: for higher rate limits

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const action = searchParams.get('action')
  const ids = searchParams.get('ids')
  const contractAddress = searchParams.get('contractAddress')
  const chain = searchParams.get('chain') || 'solana'

  try {
    let url: string
    let params: any = {}

    if (API_KEY) {
      params.x_cg_demo_api_key = API_KEY
    }

    switch (action) {
      case 'trending':
        url = `${COINGECKO_API_BASE}/search/trending`
        break

      case 'coins':
        if (!ids) {
          return NextResponse.json({ error: 'Coin IDs are required' }, { status: 400 })
        }
        url = `${COINGECKO_API_BASE}/coins/markets`
        params.ids = ids
        params.vs_currency = 'usd'
        params.order = 'market_cap_desc'
        params.per_page = 100
        params.page = 1
        params.sparkline = false
        break

      case 'token-info':
        if (!contractAddress) {
          return NextResponse.json({ error: 'Contract address is required' }, { status: 400 })
        }
        // Map chain names to CoinGecko platform IDs
        const platformMap: { [key: string]: string } = {
          solana: 'solana',
          ethereum: 'ethereum',
          bsc: 'binance-smart-chain',
          polygon: 'polygon-pos',
          arbitrum: 'arbitrum-one',
          optimism: 'optimistic-ethereum',
          base: 'base'
        }

        const platform = platformMap[chain.toLowerCase()] || chain.toLowerCase()
        url = `${COINGECKO_API_BASE}/coins/${platform}/contract/${contractAddress}`
        break

      case 'price-history':
        if (!ids) {
          return NextResponse.json({ error: 'Coin IDs are required' }, { status: 400 })
        }
        const days = searchParams.get('days') || '7'
        url = `${COINGECKO_API_BASE}/coins/${ids}/market_chart`
        params.vs_currency = 'usd'
        params.days = days
        break

      case 'global':
        url = `${COINGECKO_API_BASE}/global`
        break

      default:
        return NextResponse.json({
          error: 'Invalid action. Supported actions: trending, coins, token-info, price-history, global'
        }, { status: 400 })
    }

    const response = await axios.get(url, { params })

    // Transform the response to match our expected format
    if (action === 'trending') {
      const transformedData = response.data.coins.map((coin: any) => ({
        id: coin.item.id,
        symbol: coin.item.symbol,
        name: coin.item.name,
        thumb: coin.item.thumb,
        marketCapRank: coin.item.market_cap_rank,
        priceChange24h: coin.item.price_btc * 100, // Approximate percentage
        score: coin.item.score
      }))

      return NextResponse.json({
        trending: transformedData,
        lastUpdated: new Date().toISOString()
      })
    }

    if (action === 'coins') {
      const transformedData = response.data.map((coin: any) => ({
        id: coin.id,
        symbol: coin.symbol,
        name: coin.name,
        image: coin.image,
        currentPrice: coin.current_price,
        marketCap: coin.market_cap,
        marketCapRank: coin.market_cap_rank,
        fullyDilutedValuation: coin.fully_diluted_valuation,
        totalVolume: coin.total_volume,
        high24h: coin.high_24h,
        low24h: coin.low_24h,
        priceChange24h: coin.price_change_24h,
        priceChangePercentage24h: coin.price_change_percentage_24h,
        marketCapChange24h: coin.market_cap_change_24h,
        marketCapChangePercentage24h: coin.market_cap_change_percentage_24h,
        circulatingSupply: coin.circulating_supply,
        totalSupply: coin.total_supply,
        maxSupply: coin.max_supply,
        ath: coin.ath,
        athChangePercentage: coin.ath_change_percentage,
        athDate: coin.ath_date,
        atl: coin.atl,
        atlChangePercentage: coin.atl_change_percentage,
        atlDate: coin.atl_date,
        lastUpdated: coin.last_updated
      }))

      return NextResponse.json({ coins: transformedData })
    }

    return NextResponse.json(response.data)

  } catch (error: any) {
    console.error('CoinGecko API error:', error.response?.data || error.message)

    if (error.response?.status === 429) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please try again later.' },
        { status: 429 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to fetch data from CoinGecko' },
      { status: 500 }
    )
  }
}

