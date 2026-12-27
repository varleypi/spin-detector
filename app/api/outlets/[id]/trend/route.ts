import { NextRequest, NextResponse } from 'next/server'
import { isLiveMode, getOutletTrend } from '@/lib/db'
import { OUTLET_TRENDS } from '@/lib/mockData'
import { cdnCache, HOUR } from '@/lib/cache'

const OUTLET_ID_RE = /^[a-z0-9]{1,40}$/

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const outletId = params.id

  if (!OUTLET_ID_RE.test(outletId)) {
    return NextResponse.json({ error: 'Invalid outlet id' }, { status: 400 })
  }

  if (isLiveMode()) {
    try {
      const trend = await getOutletTrend(outletId)
      // One point is added a day, and the Trends tab asks for all 56 outlets at once.
      return NextResponse.json({ outletId, trend, dataSource: 'live' }, { headers: cdnCache(HOUR) })
    } catch (error) {
      console.error('DB error, falling back to mock:', error)
    }
  }

  const trend = OUTLET_TRENDS[outletId] ?? []
  return NextResponse.json({ outletId, trend, dataSource: 'demo' })
}
