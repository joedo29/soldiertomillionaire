import type { Metadata } from 'next'
import Link from 'next/link'
import { tools, type Tool } from '@/lib/tools'
import ToolIcon from '@/components/ToolIcons'
import RevealGroup from '@/components/RevealGroup'

export const metadata: Metadata = {
  title: 'Free Tools for Veterans & Military Entrepreneurs',
  description:
    'Free, no-signup tools for veterans and service members — federal contracting readiness, wealth projection, and net worth tracking. Built by an active-duty soldier.',
  keywords: [
    'free tools for veterans',
    'veteran business tools',
    'veteran owned small business resources',
    'federal contracting tools',
    'military financial tools',
  ],
  alternates: { canonical: 'https://www.soldiertomillionaire.com/tools' },
}

type Theme = 'dark' | 'cream' | 'army'

// Page layout per tool: order, tile colour, width, a short line, and the animated graphic.
// Tools added to lib/tools.ts without an entry here still show, with their icon as the graphic.
const layout: Record<string, { theme: Theme; wide?: boolean; blurb: string }> = {
  '/military-wealth-path': { theme: 'dark', wide: true, blurb: 'Enter three numbers and see the year you reach $100K, $500K and $1M.' },
  '/tracker': { theme: 'cream', blurb: 'The same app I update every month to track my own numbers.' },
  '/tools/mortgage-payoff': { theme: 'army', blurb: 'See what one extra payment a month does to your payoff date and total interest.' },
  '/tools/military-retirement': { theme: 'dark', blurb: 'BRS vs. Legacy High-3 with your real numbers, TSP matching and VA disability included.' },
  '/tools/va-disability-rating': { theme: 'cream', blurb: 'Two 50% ratings combine to 75%. See every step and your monthly compensation.' },
  '/tools/army-promotion-points': { theme: 'cream', blurb: 'SGT and SSG promotion points from AR 600-8-19, with a printable S-1 review sheet.' },
  '/tools/terminal-leave': { theme: 'dark', blurb: 'Your pay through separation is the same either way. See what selling leave adds.' },
  '/tools/federal-contracting-readiness': { theme: 'army', wide: true, blurb: 'Answer 8 questions and get a readiness score and a checklist for winning federal contracts.' },
}
const order = Object.keys(layout)
const sorted = [...tools].sort((a, b) => (order.indexOf(a.href) + 1 || 99) - (order.indexOf(b.href) + 1 || 99))

function Graphic({ tool }: { tool: Tool }) {
  switch (tool.icon) {
    case 'wealthPath':
      return (
        <svg className="rx-curve" viewBox="0 0 600 260" aria-hidden="true">
          <defs>
            <linearGradient id="tx-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#C9A84C" stopOpacity=".35" />
              <stop offset="1" stopColor="#C9A84C" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path className="rx-area" d="M10 240 C160 236 280 214 370 170 S520 60 590 18 L590 250 L10 250 Z" fill="url(#tx-fill)" />
          <path className="rx-line" pathLength={1} d="M10 240 C160 236 280 214 370 170 S520 60 590 18" />
          {[{ x: 250, y: 219, l: '$100K' }, { x: 450, y: 118, l: '$500K' }, { x: 586, y: 21, l: '$1M' }].map((m, i) => (
            <g key={m.l} className="rx-mile" style={{ ['--i' as string]: i }}>
              <circle cx={m.x} cy={m.y} r="7" />
              <text x={m.x - 8} y={m.y - 16} textAnchor="end">{m.l}</text>
            </g>
          ))}
        </svg>
      )
    case 'ledger':
      return (
        <div className="rx-bars" aria-hidden="true">
          {[22, 30, 27, 41, 48, 57, 66, 74, 88, 100].map((h, i) => (
            <i key={i} style={{ ['--h' as string]: `${h}%`, ['--i' as string]: i }} />
          ))}
        </div>
      )
    case 'mortgage':
      return (
        <svg className="tx-svg" viewBox="0 0 360 200" aria-hidden="true">
          <path className="tx-dash" d="M10 20 C120 30 250 90 350 190" />
          <path className="tx-draw tx-gold" pathLength={1} d="M10 20 C90 40 170 110 240 190" />
          <g className="tx-pop" style={{ ['--i' as string]: 3 }}>
            <circle cx="240" cy="190" r="8" />
            <text x="256" y="196">Paid off early</text>
          </g>
        </svg>
      )
    case 'retirement':
      return (
        <svg className="tx-svg" viewBox="0 0 360 200" aria-hidden="true">
          <path className="tx-draw tx-gold" pathLength={1} d="M10 190 C100 170 200 120 350 40" />
          <path className="tx-draw tx-white" pathLength={1} style={{ ['--i' as string]: 1 }} d="M10 190 C120 186 200 160 240 150 L240 70 C280 64 320 60 350 58" />
          <text className="tx-label tx-pop" style={{ ['--i' as string]: 3 }} x="350" y="26" textAnchor="end">BRS</text>
          <text className="tx-label tx-pop tx-muted" style={{ ['--i' as string]: 4 }} x="350" y="102" textAnchor="end">High-3</text>
        </svg>
      )
    case 'combinedRating':
      return (
        <p className="tx-math" aria-hidden="true">
          <span style={{ ['--i' as string]: 0 }}>50%</span>
          <span className="tx-op" style={{ ['--i' as string]: 1 }}>+</span>
          <span style={{ ['--i' as string]: 2 }}>50%</span>
          <span className="tx-op" style={{ ['--i' as string]: 3 }}>=</span>
          <span className="tx-result" style={{ ['--i' as string]: 4 }}>75%</span>
        </p>
      )
    case 'chevron':
      return (
        <div className="tx-rank" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <svg key={i} viewBox="0 0 120 50" style={{ ['--i' as string]: 2 - i }}><path d="M8 46 L60 12 L112 46" /></svg>
          ))}
          <span className="tx-meter"><i /></span>
        </div>
      )
    case 'leaveSplit':
      return (
        <div className="tx-split" aria-hidden="true">
          {[
            { l: 'Sell leave', extra: 'Sell-back', w: 40 },
            { l: 'Take leave', extra: 'Civilian job', w: 40 },
          ].map((r, i) => (
            <div key={r.l} className="tx-split-row" style={{ ['--i' as string]: i }}>
              <span className="tx-split-label">{r.l}</span>
              <span className="tx-split-bar">
                <i className="tx-base">Base pay</i>
                <i className="tx-extra" style={{ ['--w' as string]: `${r.w}%` }}>{r.extra}</i>
              </span>
            </div>
          ))}
        </div>
      )
    case 'contracting':
      return (
        <div className="tx-ready" aria-hidden="true">
          <svg viewBox="0 0 120 120" className="tx-ring">
            <circle cx="60" cy="60" r="50" className="tx-ring-bg" />
            <circle cx="60" cy="60" r="50" className="tx-ring-fill" pathLength={1} />
          </svg>
          <ul>
            {['SAM.gov registration', 'NAICS codes', 'VOSB or SDVOSB status', 'Capability statement'].map((t, i) => (
              <li key={t} style={{ ['--i' as string]: i }}>{t}</li>
            ))}
          </ul>
        </div>
      )
    default:
      return <span className="tx-icon" aria-hidden="true"><ToolIcon name={tool.icon} size={64} /></span>
  }
}

export default function ToolsPage() {
  return (
    <main className="rx">
      <header className="rx-hero">
        <p className="rx-eyebrow">Free Tools</p>
        <h1 className="rx-title">Tools that do the work.</h1>
        <p className="rx-lead">
          Free, no signup required, nothing to install. Built for veterans and service members who want a straight
          answer instead of a sales call.
        </p>
        <ul className="tx-facts">
          <li><b>{tools.length}</b> free tools</li>
          <li><b>0</b> signups</li>
          <li><b>0</b> installs</li>
        </ul>
      </header>

      <RevealGroup className="rx-stack">
        {sorted.map((tool) => {
          const l = layout[tool.href] ?? { theme: 'cream' as Theme, blurb: tool.tagline }
          return (
            <Link key={tool.href} href={tool.href} className={`rx-tile rx-${l.theme} tx-tile${l.wide ? ' rx-wide' : ''}`}>
              <div className="rx-copy">
                <p className="rx-kicker">{tool.audience}</p>
                <h2>{tool.title}</h2>
                <p>{l.blurb}</p>
                <div className="rx-links"><span className={`rx-pill${l.theme === 'army' ? ' rx-pill-gold' : ''}`}>{tool.action}</span></div>
              </div>
              <div className="tx-art"><Graphic tool={tool} /></div>
            </Link>
          )
        })}

        <Link href="/contact" className="rx-tile rx-cream rx-wide tx-ask">
          <h2>Have a tool you wish existed?</h2>
          <p>More are on the way. Tell me what would help and I may build it next.</p>
          <span className="rx-more">Tell me what to build</span>
        </Link>
      </RevealGroup>
    </main>
  )
}
