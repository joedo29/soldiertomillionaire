import type { Metadata } from 'next'
import Link from 'next/link'
import EmailCapture from '@/components/EmailCapture'
import RevealGroup from '@/components/RevealGroup'

export const metadata: Metadata = {
  alternates: { canonical: 'https://www.soldiertomillionaire.com/strategy' },
  title: 'The Strategy — How I Went From $0 to $750K',
  description:
    'The exact five-step financial freedom strategy I used: become debt free, save aggressively, max tax-advantaged accounts, invest in S&P 500, and pay off your home fast.',
  keywords: ['military financial strategy', 'TSP investing strategy', 'S&P 500 index fund investing', 'Roth IRA military', 'how to invest in the army', 'military debt free', 'pay off mortgage early'],
}

const strategies = [
  {
    num: '01',
    tag: 'Step One',
    title: 'Become Debt Free',
    body: [
      `Before you do anything else, eliminate your debt. Debt is a guaranteed negative return. If you are paying 20% interest on a credit card, that is the same as losing 20% on every dollar you hold — no investment in the world reliably beats that.`,
      `List every debt you have — credit cards, car loans, personal loans, student loans. Order them from highest interest rate to lowest. Attack the highest rate first while making minimum payments on the rest. Every dollar you free up goes to the next debt on the list. This is called the avalanche method, and it is the mathematically optimal approach.`,
      `The one exception: if your employer offers a retirement account match, always contribute enough to capture it — even while paying off debt. A 100% match is a guaranteed return that beats almost any interest rate. Outside of that, eliminate the debt first. Everything else waits.`,
    ],
    callout: 'No debt, no drag. Every dollar you earn works for you — not for your lender.',
  },
  {
    num: '02',
    tag: 'Step Two',
    title: 'Save Aggressively — At Least 50% of Your Income',
    body: [
      `Once you are debt free, the mission shifts to saving as much as possible. I saved roughly 60% of my income. I lived well below my means and refused to let my lifestyle grow with my income. Every raise, every bonus, every extra dollar went into the system — not into a bigger apartment or a newer car.`,
      `Most people budget their spending. I budgeted my saving. The moment my paycheck landed, I moved my savings target out first. Whatever was left was my spending allowance. I did not need willpower — the system made the decision for me automatically.`,
      `If 50% feels impossible right now, start with 20% and increase by 5% every time your income goes up. The military gives you a huge advantage here: housing, healthcare, and food can all be subsidized, which dramatically reduces your cost of living compared to civilians. Use that advantage. Your civilian peers cannot.`,
    ],
    callout: 'Target: Save at least 50% of take-home. Automate it before you can spend it.',
  },
  {
    num: '03',
    tag: 'Step Three',
    title: 'Max Out Every Tax-Advantaged Account',
    body: [
      `Tax-advantaged accounts are the single most powerful legal tool available to build wealth. The government lets your money grow — and in some cases lets you contribute — without paying taxes. That difference, compounded over decades, is worth hundreds of thousands of dollars.`,
      `Fill them in this order:\n1. Employer-sponsored retirement account (TSP for military) — at minimum, contribute enough to capture the full employer match. This is free money you cannot afford to leave on the table.\n2. Personal Roth IRA — max it every year ($7,000 in 2025). If you are deployed to a combat zone and receiving tax-free pay, your Roth IRA contributions may also go in tax-free — one of the best wealth-building opportunities in the entire tax code.\n3. Health Savings Account (HSA) — triple tax advantage: contributions are pre-tax, growth is tax-free, and withdrawals for medical expenses are tax-free.\n4. 529 College Savings Account — if you have children, open one and start funding it. The earlier you start, the more compounding works in your favor.\n5. Go back and max the employer retirement account — after the above are funded, maximize your TSP contribution ($23,500 in 2025).`,
      `Only after all of the above are maxed should you invest in a taxable brokerage account.`,
    ],
    callout: 'Order: Employer match → Roth IRA → HSA → 529 → Max employer account → Taxable brokerage.',
  },
  {
    num: '04',
    tag: 'Step Four',
    title: 'Invest Everything in S&P 500 Index Funds — and Never Sell',
    body: [
      `I do not pick stocks. I do not time the market. I do not watch CNBC. I put every dollar into the C Fund (TSP) or a low-cost S&P 500 index fund — VFIAX, FXAIX, or VOO — and I wait.`,
      `Why the S&P 500? Because over any 20-year period in history, it has never lost money. The average annual return is approximately 10%. Compounding 10% over 20 to 30 years turns small, consistent contributions into life-changing wealth. One number to internalize: $500 per month invested at 10% annual return for 25 years grows to $598,000. You do not need to be a genius. You need to be consistent.`,
      `The enemy of investing is not a bear market — it is you selling during one. I lived through multiple downturns between 2018 and 2025 and never sold a single share. Every dip was a sale. The market always recovered. Boring on purpose. Relentless by design.`,
    ],
    callout: 'C Fund (TSP) + Roth IRA in VFIAX or VOO. Set it. Forget it. Never sell in panic.',
  },
  {
    num: '05',
    tag: 'Step Five',
    title: 'Buy a Home and Pay It Off Quickly',
    body: [
      `Once your investment accounts are funded and running, buy a home — and pay it off as fast as possible. This step has two powerful benefits: it eliminates your largest monthly expense, and it positions you to capture a significant tax-free gain when you sell.`,
      `Under the IRS Section 121 exclusion, if you have lived in your home as your primary residence for at least two of the last five years, you can exclude up to $250,000 of capital gains from federal taxes when you sell ($500,000 if married filing jointly). That is a quarter of a million dollars, completely tax free.`,
      `I paid my home off in 2 years and 9 months. By doing so, I paid only $13,500 in total interest — a fraction of what a standard 30-year mortgage would have cost. The faster you pay it off, the less you give to the bank and the more you keep for yourself.`,
      `If you are in the military, use your VA loan benefit — zero down payment, no private mortgage insurance, and competitive interest rates. It is one of the best mortgage products available to anyone. Use it wisely.`,
    ],
    callout: 'Buy smart. Pay it off fast. Sell after 5 years. Keep up to $250K tax free.',
  },
]

const faqs = [
  {
    q: 'What is the very first thing I should do today?',
    a: 'Two things, right now. First, log into MyPay and set your TSP contribution to at least 5% to capture the full employer match — that is free money and it takes three minutes. Second, list every debt you have with the interest rate next to each one. Those two actions put you ahead of most soldiers immediately.',
  },
  {
    q: 'I only make E-4 pay. Can this still work?',
    a: 'Yes. I started with less. The math doesn\'t care about your rank — it cares about your savings rate. An E-4 investing 20% of take-home consistently will massively outperform an O-3 who spends everything. Rank up, but start now.',
  },
  {
    q: 'What about the housing allowance — should I buy or rent?',
    a: 'Don\'t buy unless you plan to stay 3+ years and the local market makes sense. BAH is powerful — it fully covers rent in most markets and doesn\'t touch your base pay. Bank the difference. The VA loan is incredible but only use it when the timing is right.',
  },
  {
    q: 'When do I know I\'m financially free?',
    a: 'The simple definition: when your investments generate enough passive income to cover your expenses. The milestone is a net worth of 25× your annual expenses (the 4% rule). For many military families, that\'s between $750K–$1.5M.',
  },
]

// Paragraphs may hold a numbered list ("1. ..." lines); render those as a stacked list.
function Body({ text }: { text: string }) {
  const lines = text.split('\n')
  const items = lines.filter(l => /^\d+\.\s/.test(l))
  if (items.length === 0) return <p>{text}</p>
  const lead = lines.filter(l => !/^\d+\.\s/.test(l)).join(' ').trim()
  return (
    <>
      {lead && <p>{lead}</p>}
      <ol className="sx-list">
        {items.map((l, i) => {
          const body = l.replace(/^\d+\.\s/, '')
          const cut = body.indexOf(' — ')
          return (
            <li key={i} style={{ ['--i' as string]: i }}>
              <span className="sx-list-n">{i + 1}</span>
              <span>{cut > 0 ? <><b>{body.slice(0, cut)}</b>{body.slice(cut)}</> : body}</span>
            </li>
          )
        })}
      </ol>
    </>
  )
}

const SHORT: Record<string, string> = { '01': 'Debt free', '02': 'Save 50%', '03': 'Tax accounts', '04': 'Index funds', '05': 'Pay off home' }

export default function StrategyPage() {
  return (
    <main className="rx px sx">
      <header className="rx-hero">
        <p className="rx-eyebrow">The Strategy</p>
        <h1 className="rx-title">How I went from $0 to $750K.</h1>
        <p className="rx-lead">The five steps I followed from 2018 to 2025, and still follow today in uniform.</p>
        <nav className="sx-jump" aria-label="Jump to a step">
          {strategies.map(s => (
            <a key={s.num} href={`#step-${s.num}`}>
              <span className="sx-jump-n">{Number(s.num)}</span>
              <span className="sx-jump-t">{SHORT[s.num]}</span>
            </a>
          ))}
        </nav>
      </header>

      <section className="hx-quote px-quote-sm">
        <blockquote>
          This is the exact playbook I used. Not theory — I applied every word of this
          between 2018 and 2025 and went from $0 to <span>$750K</span>. It works because it&apos;s simple
          enough to actually do.
        </blockquote>
      </section>

      <RevealGroup className="rx-stack">
        {strategies.map((s, i) => (
          <section key={s.num} id={`step-${s.num}`} className={`rx-wide sx-step ${i % 2 === 0 ? 'sx-dark' : 'sx-cream'}`}>
            <div className="sx-side">
              <span className="sx-num">{s.num}</span>
              <p className="rx-kicker">{s.tag}</p>
              <h2>{s.title}</h2>
              <p className="sx-callout">{s.callout}</p>
            </div>
            <div className="sx-body">
              {s.body.map((p, j) => <Body key={j} text={p} />)}
            </div>
          </section>
        ))}
      </RevealGroup>

      <EmailCapture />

      <section className="hx-section sx-faq">
        <header className="hx-head">
          <p className="rx-eyebrow">Common Questions</p>
          <h2 className="hx-title">Soldiers ask me this.</h2>
        </header>
        <div className="sx-faq-list">
          {faqs.map((f, i) => (
            <details key={i} className="sx-q" open={i === 0}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <div className="hx-book-wrap">
        <section className="rx-tile rx-dark hx-book">
          <h2>Want me to build<br />your personal plan?</h2>
          <p>
            Every soldier&apos;s situation is different. Book a free 30-minute session and
            I&apos;ll walk you through exactly what to do with your specific pay, benefits, and goals.
          </p>
          <div className="rx-links"><Link href="/book" className="rx-pill rx-pill-gold hx-book-btn">Book a free session</Link></div>
          <p className="hx-book-small">We pick which of the five steps you start with.</p>
        </section>
      </div>
    </main>
  )
}
