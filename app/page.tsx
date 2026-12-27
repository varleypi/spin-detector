import SpinDetectorApp from '@/components/SpinDetectorApp'
import { getHomeData } from '@/lib/homeData'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Spin Detector — Political Media Bias Tracker',
  description:
    'Real-time AI analysis of political bias across 56 major news outlets. See how CNN, Fox News, BBC, NYT, and more frame the same stories — scored from Far Left to Far Right by Claude and Grok.',
  alternates: { canonical: '/' },
  openGraph: {
    title: 'Spin Detector — Political Media Bias Tracker',
    description:
      'Real-time AI analysis of political bias across 56 major news outlets. Same story, multiple outlets, measurable bias.',
    url: 'https://spindetector.com',
    siteName: 'Spin Detector',
    type: 'website',
  },
}

// Regenerate the page (ISR) at most hourly. The data changes once a day, and the
// pipeline's commit of latest.json redeploys the site right after each run, so
// the page still tracks the daily X post; the hour only bounds the lag if that
// deploy does not happen. At the previous 2 minutes, every 5-minute uptime check
// found the page expired and paid for a full render. Data is queried directly from Supabase in getHomeData — no
// self-HTTP hop — and getHomeData never throws, so a transient DB blip falls back
// to latest.json/mock rather than erroring.
export const revalidate = 3600

export default async function Home() {
  const { stories, outlets, status } = await getHomeData()

  return (
    <SpinDetectorApp
      initialStories={stories}
      initialOutlets={outlets}
      initialStatus={status}
    />
  )
}
