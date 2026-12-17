import type { Metadata } from 'next'
import BrandIcon from '@/components/BrandIcon'
import Link from 'next/link'
import { client, netWorthQuery } from '@/lib/sanity'
import type { NetWorth } from '@/lib/types'
import CountUp from '@/components/CountUp'
import NetWorthGrid from './NetWorthGrid'

export const revalidate = 60

export const metadata: Metadata = {
  alternates: { canonical: 'https://www.soldiertomillionaire.com/net-worth' },
  title: 'Our Real Net Worth',
  description:
    'The real numbers behind Soldier to Millionaire, updated monthly with account screenshots — every dollar, verified, no projections.',
  keywords: ['military net worth', 'real net worth proof', 'financial transparency', 'soldier to millionaire net worth'],
}

export default async function NetWorthPage() {
  const data: NetWorth | null = await client.fetch(netWorthQuery).catch(() => null)
  const assets = data?.assets ?? []
  const total = assets.reduce((sum, a) => sum + (a.balance || 0), 0)
  const lastUpdated = data?.lastUpdated
    ? new Date(`${data.lastUpdated}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
    : null

  return (
    <main className="rx px">
      <header className="rx-hero">
        <p className="rx-eyebrow">Real Numbers</p>
        <h1 className="rx-title">Our actual net worth.</h1>
        <p className="rx-lead">Every account I hold, with the screenshots to back it up. Updated every month.</p>
      </header>

      <div className="px-wrap">
        <section className="rx-tile rx-dark px-total">
          <p className="rx-kicker">Total Net Worth</p>
          <div className="px-total-num">
            <CountUp from={100000} to={total} prefix="$" duration={2000} commas />
          </div>
          {lastUpdated && <p className="px-total-date">Last updated {lastUpdated}</p>}
        </section>

        <header className="hx-head px-head-gap">
          <h2 className="hx-title">Every account.</h2>
          <p className="rx-lead">Tap any account with a screenshot to see the proof.</p>
        </header>

        {assets.length === 0 ? (
          <div className="empty">
            <div className="empty-icon"><BrandIcon name="data" size={44} /></div>
            <p>Net worth breakdown coming soon.</p>
          </div>
        ) : (
          <NetWorthGrid assets={assets} />
        )}

        <p className="px-fine">
          Every account above is real and mine. I show the screenshots because anyone can claim a number —
          proof is what makes it worth reading. Balances change monthly with the market and contributions;
          I update this page every time I update my own tracker.
        </p>
        <p className="px-fine">This is educational, not financial advice. I am not a licensed financial advisor.</p>
      </div>

      <div className="hx-book-wrap">
        <section className="rx-tile rx-dark hx-book">
          <h2>Want to build<br />numbers like these?</h2>
          <p>
            Book a free 30-minute session and I&apos;ll walk you through exactly how to start —
            whatever your rank, pay, or starting point.
          </p>
          <div className="rx-links"><Link href="/book" className="rx-pill rx-pill-gold hx-book-btn">Book a free session</Link></div>
          <p className="hx-book-small">We start from your real numbers, not a template.</p>
        </section>
      </div>
    </main>
  )
}
