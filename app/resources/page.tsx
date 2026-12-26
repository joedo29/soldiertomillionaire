import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { findBook } from '@/lib/books'
import EmailCapture from '@/components/EmailCapture'
import RevealGroup from '@/components/RevealGroup'
import CountUp from '@/components/CountUp'
import ToolIcon from '@/components/ToolIcons'
import { tools } from '@/lib/tools'

export const metadata: Metadata = {
  alternates: { canonical: 'https://www.soldiertomillionaire.com/resources' },
  title: 'Resources',
  description:
    'Practical Soldier to Millionaire resources for military personal finance, investing, military benefits, books, and real soldier results.',
  keywords: ['military finance resources', 'soldier financial freedom', 'TSP investing', 'military benefits', 'finance books for soldiers'],
}

// Calculators shown on the shelf (the Wealth Path and tracker have their own panels).
const shelf = tools.filter((t) => t.href.startsWith('/tools/'))
const shortName: Record<string, string> = {
  '/tools/federal-contracting-readiness': 'Federal Contracting Readiness',
  '/tools/terminal-leave': 'Terminal Leave vs. Sell-Back',
  '/tools/army-promotion-points': 'Army Promotion Points',
  '/tools/va-disability-rating': 'VA Combined Rating',
  '/tools/military-retirement': 'Military Retirement Planner',
  '/tools/mortgage-payoff': 'Mortgage Payoff',
}

const jump = [
  { href: '#wealth-path', label: 'Wealth Path', icon: 'wealthPath' as const },
  { href: '#tracker', label: 'Tracker', icon: 'ledger' as const },
  { href: '#calculators', label: 'Calculators', icon: 'combinedRating' as const },
  { href: '#learn', label: 'Learn', icon: 'retirement' as const },
  { href: '#playbook', label: 'Playbook', icon: 'contracting' as const },
]

const topics = ['TSP', 'Roth IRA', 'VA Loan', 'Budgeting', 'Index Funds', 'BAH', 'Debt', 'Retirement', 'Real Estate', 'Mindset']
// Five covers fanned on the Books tile, back to front: x offset (px), tilt (deg), depth.
const covers = [
  { t: 'Naked Statistics', x: -150, r: -14, z: 1 },
  { t: "Man's Search for Meaning", x: -78, r: -7, z: 2 },
  { t: 'The Simple Path to Wealth', x: 78, r: 7, z: 2 },
  { t: 'Atomic Habits', x: 150, r: 14, z: 1 },
  { t: 'The Intelligent Investor', x: 0, r: 0, z: 3 },
].map(b => ({ ...b, ...findBook(b.t) }))

export default function ResourcesPage() {
  return (
    <main className="rx">
      {/* ── Hero ── */}
      <header className="rx-hero">
        <p className="rx-eyebrow">Resources</p>
        <h1 className="rx-title">Your mission toolkit.</h1>
        <p className="rx-lead">Every free tool, guide and story on this site, organized by what you need right now.</p>
        <nav className="rx-jump" aria-label="Jump to a section">
          {jump.map((j) => (
            <a key={j.href} href={j.href}>
              <span className="rx-jump-icon"><ToolIcon name={j.icon} size={26} /></span>
              {j.label}
            </a>
          ))}
        </nav>
      </header>

      <RevealGroup className="rx-stack">
        {/* ── Wealth Path ── */}
        <section id="wealth-path" className="rx-tile rx-dark rx-wide">
          <div className="rx-copy">
            <p className="rx-kicker">Start here</p>
            <h2>Military Wealth Path</h2>
            <p>Enter three numbers and see the year you reach $100K, $500K and $1M.</p>
            <div className="rx-links">
              <Link href="/military-wealth-path" className="rx-pill">Run your free projection</Link>
              <Link href="/military-wealth-path" className="rx-more">Takes 30 seconds</Link>
            </div>
          </div>
          <svg className="rx-curve" viewBox="0 0 600 260" aria-hidden="true">
            <defs>
              <linearGradient id="rx-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#C9A84C" stopOpacity=".35" />
                <stop offset="1" stopColor="#C9A84C" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path className="rx-area" d="M10 240 C160 236 280 214 370 170 S520 60 590 18 L590 250 L10 250 Z" fill="url(#rx-fill)" />
            <path className="rx-line" pathLength={1} d="M10 240 C160 236 280 214 370 170 S520 60 590 18" />
            {[
              { x: 250, y: 219, l: '$100K' },
              { x: 450, y: 118, l: '$500K' },
              { x: 586, y: 21, l: '$1M' },
            ].map((m, i) => (
              <g key={m.l} className="rx-mile" style={{ ['--i' as string]: i }}>
                <circle cx={m.x} cy={m.y} r="7" />
                <text x={m.x - 8} y={m.y - 16} textAnchor="end">{m.l}</text>
              </g>
            ))}
          </svg>
        </section>

        {/* ── Tracker + Net worth ── */}
        <section id="tracker" className="rx-tile rx-cream">
          <div className="rx-copy">
            <h2>Net Worth Tracker</h2>
            <p>The same app I update every month to track my own numbers.</p>
            <div className="rx-links">
              <Link href="/tracker" className="rx-pill">Open the tracker</Link>
            </div>
          </div>
          <div className="rx-bars" aria-hidden="true">
            {[22, 30, 27, 41, 48, 57, 66, 74, 88, 100].map((h, i) => (
              <i key={i} style={{ ['--h' as string]: `${h}%`, ['--i' as string]: i }} />
            ))}
          </div>
        </section>

        <section className="rx-tile rx-army">
          <div className="rx-copy">
            <h2>My real net worth</h2>
            <p>Every account and balance, with screenshots. Updated monthly.</p>
          </div>
          <p className="rx-big"><CountUp from={100} to={869} prefix="$" suffix="K" /></p>
          <div className="rx-links">
            <Link href="/net-worth" className="rx-pill rx-pill-gold">See the numbers</Link>
          </div>
        </section>

        {/* ── Calculator shelf ── */}
        <section id="calculators" className="rx-shelf-wrap rx-wide">
          <div className="rx-shelf-head">
            <h2>More free calculators.</h2>
            <Link href="/tools" className="rx-more">See all tools</Link>
          </div>
          <div className="rx-shelf">
            {shelf.map((t) => (
              <Link key={t.href} href={t.href} className="rx-chip">
                <span className="rx-chip-icon"><ToolIcon name={t.icon} size={34} /></span>
                <span className="rx-chip-aud">{t.audience}</span>
                <span className="rx-chip-name">{shortName[t.href] ?? t.title}</span>
                <span className="rx-more">{t.action}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* ── Learn the system ── */}
        <h2 id="learn" className="rx-section-title rx-wide">Learn the system.</h2>

        <section className="rx-tile rx-cream rx-blog">
          <div className="rx-copy">
            <h2>The blog</h2>
            <p>Three new posts a week, searchable by topic.</p>
            <div className="rx-links"><Link href="/blog" className="rx-pill">Read the latest</Link></div>
          </div>
          <div className="rx-marquee" aria-hidden="true">
            <div className="rx-marquee-track">
              {[...topics, ...topics].map((t, i) => <span key={i}>{t}</span>)}
            </div>
          </div>
        </section>

        <section className="rx-tile rx-dark">
          <div className="rx-copy">
            <h2>Military benefits</h2>
            <p>TSP matching, the VA loan, SCRA and more, in plain English.</p>
            <div className="rx-links"><Link href="/military-benefits" className="rx-pill rx-pill-gold">See the benefits</Link></div>
          </div>
          <ul className="rx-checks" aria-hidden="true">
            {['TSP match', 'VA home loan', 'SCRA rate cap', 'Tuition assistance'].map((b, i) => (
              <li key={b} style={{ ['--i' as string]: i }}>{b}</li>
            ))}
          </ul>
        </section>

        <section className="rx-tile rx-cream">
          <div className="rx-copy">
            <h2>Books</h2>
            <p>The books that shaped how I think about money.</p>
            <div className="rx-links"><Link href="/books" className="rx-pill">Browse the list</Link></div>
          </div>
          <div className="rx-books" aria-hidden="true">
            {covers.map((b, i) => (
              <span
                key={b.t}
                className="rx-cover"
                style={{ ['--x' as string]: `${b.x}px`, ['--r' as string]: `${b.r}deg`, ['--i' as string]: i, zIndex: b.z }}
              >
                <Image src={b.image} alt="" width={180} height={272} sizes="180px" />
              </span>
            ))}
          </div>
        </section>

        <section className="rx-tile rx-army">
          <div className="rx-copy">
            <h2>Free 5-step playbook</h2>
            <p>The printable PDF that starts every soldier&apos;s plan.</p>
            <div className="rx-links"><a href="#playbook" className="rx-pill rx-pill-gold">Get the free PDF</a></div>
          </div>
          <div className="rx-doc" aria-hidden="true">
            <p className="rx-doc-brand">SOLDIER <b>TO</b> MILLIONAIRE</p>
            <p className="rx-doc-title">5-Step Financial Freedom Plan</p>
            <ol>
              {['Become debt free', 'Save 50%+', 'Max tax accounts', 'Index funds', 'Pay off a home'].map((t, i) => (
                <li key={t} style={{ ['--i' as string]: i }}><span>{i + 1}</span>{t}</li>
              ))}
            </ol>
          </div>
        </section>

        {/* ── Proof ── */}
        <Link href="/soldiers" className="rx-tile rx-proof rx-wide">
          <p className="rx-big"><CountUp from={1} to={29} suffix="+" /></p>
          <h2>Soldiers already running the system.</h2>
          <p>Real stories, real TSP changes, real debt paid off.</p>
          <span className="rx-more">Read their stories</span>
        </Link>
      </RevealGroup>

      <div id="playbook">
        <EmailCapture />
      </div>

      <section className="resources-cta">
        <div className="container-prose">
          <div className="section-tag gold">Start Simple</div>
          <h2>Need a personal plan?</h2>
          <p>Book a free session and I will help you decide what to focus on first: debt, TSP, Roth IRA, benefits, budget, or your next big money move.</p>
          <Link href="/book" className="btn btn-gold btn-lg">Book a Free Session</Link>
          <p className="booking-small">
            Prefer to just ask? <Link href="/contact" style={{ color: 'inherit', textDecoration: 'underline' }}>Send me a message</Link>.
          </p>
        </div>
      </section>
    </main>
  )
}
