import { NextResponse } from 'next/server'
import { isLiveMode, getPipelineStatus } from '@/lib/db'

// Static, refreshed hourly. Without `revalidate` this was generated at build time
// and never again, so the Refresh button could only ever return the last deploy.
export const revalidate = 3600

export async function GET() {
  const liveMode = isLiveMode()

  if (liveMode) {
    try {
      const status = await getPipelineStatus()
      return NextResponse.json(status)
    } catch (error) {
      // Log full detail server-side only — raw DB errors can reveal schema/internal info
      console.error('DB error:', error instanceof Error ? error.message : String(error))
      return NextResponse.json({
        lastRun: null,
        articleCount: 0,
        storyCount: 0,
        status: 'error',
        dataSource: 'live',
        error: 'Database query failed',
      })
    }
  }

  return NextResponse.json({
    lastRun: null,
    articleCount: 0,
    storyCount: 0,
    status: 'never',
    dataSource: 'demo',
    debug: {
      hasSupabaseUrl: !!process.env.SUPABASE_URL,
      hasAnonKey: !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    },
  })
}
