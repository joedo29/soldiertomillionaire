import BrandMark from '@/components/BrandMark'
import type { Metadata } from 'next'
import BrandIcon, { type BrandIconName } from '@/components/BrandIcon'
import Link from 'next/link'
import Image from 'next/image'
import { client, recentPostsQuery, allTestimonialsQuery, urlFor } from '@/lib/sanity'
import type { Post, Testimonial } from '@/lib/types'
import EmailCapture from '@/components/EmailCapture'
import SwingTag from '@/components/SwingTag'
import Timeline, { type TimelineItem } from '@/components/Timeline'
import RevealGroup from '@/components/RevealGroup'
import PostCard from '@/components/PostCard'

export const revalidate = 3600

export const metadata: Metadata = {
  alternates: { canonical: 'https://www.soldiertomillionaire.com' },
  title: 'Soldier to Millionaire — Financial Freedom for Those Who Serve',
  description:
    'A Vietnamese immigrant and US Army soldier who went from 3 jobs & zero savings to $750K net worth. Free military finance tracker, benefits guide, and 1-on-1 coaching.',
}

// Tells Google which name to show above our links; it only reads this on the homepage.
const siteName = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Soldier to Millionaire',
  alternateName: 'soldiertomillionaire.com',
  url: 'https://www.soldiertomillionaire.com/',
}

// ── Extract action chips from breakthrough text ───────────────────────────
const ACTION_PATTERNS = [
  { pattern: /buying a home|bought a home|buy a home|homeownership|my home/i, label: 'Bought a Home' },
  { pattern: /health savings account|\bhsa\b/i, label: 'HSA' },
  { pattern: /roth ira/i,        label: 'Roth IRA Opened' },
  { pattern: /tsp/i,             label: 'TSP Increased' },
  { pattern: /bank.*bonus|bonus.*bank/i, label: 'Bank Bonuses' },
  { pattern: /index fund/i,      label: 'Index Funds' },
  { pattern: /emergency fund/i,  label: 'Emergency Fund' },
  { pattern: /budget/i,          label: 'Budget Built' },
  { pattern: /debt/i,            label: 'Debt Tackled' },
  { pattern: /invest/i,          label: 'Investing' },
  { pattern: /sav/i,             label: 'Saving More' },
]
function extractActions(text: string): string[] {
  const found: string[] = []
  for (const { pattern, label } of ACTION_PATTERNS) {
    if (pattern.test(text) && !found.includes(label)) found.push(label)
    if (found.length >= 3) break
  }
  return found
}

// ── Blog card fallback graphic (used when a post has no cover image) ──────────
const tagMeta: Record<string, { icon: BrandIconName; accent: string }> = {
  'TSP':              { icon: 'index', accent: '#C9A84C' },
  'Investing':        { icon: 'data', accent: '#C9A84C' },
  'Retirement':       { icon: 'tax', accent: '#4CAF7C' },
  'Budgeting':        { icon: 'save', accent: '#C9A84C' },
  'Military Benefits':{ icon: 'medal', accent: '#A8C8E8' },
  'Personal Finance': { icon: 'compass', accent: '#C9A84C' },
  'Strategy':         { icon: 'target', accent: '#C9A84C' },
  'VA Loan':          { icon: 'home', accent: '#4CAF7C' },
  'Real Estate':      { icon: 'home', accent: '#4CAF7C' },
  'Home Buying':      { icon: 'key', accent: '#4CAF7C' },
  'Personal Story':   { icon: 'target', accent: '#E8A84C' },
  'Roth IRA':         { icon: 'index', accent: '#C9A84C' },
}
const defaultMeta: { icon: BrandIconName; accent: string } = { icon: 'pen', accent: '#C9A84C' }

function BlogImgFallback({ tag, title }: { tag?: string; title: string }) {
  const meta = (tag ? tagMeta[tag] : null) ?? defaultMeta
  return (
    <div className="blog-img-fallback">
      <div className="bif-bg" />
      <div className="bif-icon"><BrandIcon name={meta.icon} size={44} /></div>
      <div className="bif-label" style={{ color: meta.accent }}>
        {tag ?? 'Finance'}
      </div>
      <BrandMark size={26} color="rgba(255,255,255,0.55)" />
    </div>
  )
}

const journey: TimelineItem[] = [
  {
    when: '2008',
    tag: 'Age 20',
    title: 'Arrived in America',
    body: 'Came from Vietnam with nothing. Worked 3 jobs. Lived paycheck to paycheck for nearly a decade.',
  },
  {
    when: '2018',
    tag: 'Age 30',
    title: 'The Wake-Up Call',
    body: 'Hawaii trip with $20 in my pocket. Read The Intelligent Investor. Opened my first tax-advantaged account. Started investing in the S&P 500.',
  },
  {
    when: '2022',
    tag: 'Age 35',
    title: 'First $100K',
    body: 'Hit the hardest milestone. Proof that discipline beats income every time.',
    stat: 100000,
  },
  {
    when: '2025',
    tag: 'Age 38',
    title: 'Financial Freedom',
    body: 'Reached $750K through seven years of disciplined saving and investing. Enlisted in the US Army in January 2026 and began teaching fellow soldiers to build the same wealth.',
    stat: 750000,
    highlight: true,
  },
]

const pillars = [
  { num: '01', name: 'Create Wealth',  desc: 'Numbers don\'t lie. Track, invest, grow.' },
  { num: '02', name: 'Family First',   desc: 'My wife and daughter\'s smiles are the mission.' },
  { num: '03', name: 'True Freedom',   desc: 'Movies on a Tuesday. No permission needed.' },
  { num: '04', name: 'Pay It Forward', desc: 'Help others achieve the same. This site.' },
]

const benefits = [
  { text: 'TSP (Thrift Savings Plan) matching',  tag: 'FREE $'     },
  { text: 'BRS & pension contributions',          tag: 'Retirement' },
  { text: 'VA Home Loan — zero down',             tag: 'Housing'    },
  { text: 'SCRA interest rate cap',               tag: 'Savings'    },
  { text: 'MyCAA & tuition assistance',           tag: 'Education'  },
]

const placeholderPosts = [
  { tag: 'Investing', title: 'Why Every Soldier Should Open a Roth IRA Today',    meta: '5 min · Joe Do' },
  { tag: 'Budgeting', title: 'The 50/30/20 Rule — Military Edition',              meta: '4 min · Joe Do' },
  { tag: 'TSP',       title: 'The TSP Match Is Free Money — Are You Getting It?', meta: '3 min · Joe Do' },
]

export default async function HomePage() {
  const posts: Post[] = await client.fetch(recentPostsQuery).catch(() => [])
  const testimonials: Testimonial[] = await client.fetch(allTestimonialsQuery).catch(() => [])

  return (
    <main className="rx hx">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteName) }} />
      {/* ── Hero ── */}
      <section className="hero" aria-label="Hero">
        <div className="hero-grid">
        <div className="hero-copy">
        <div className="hero-badge">★&nbsp; From Basic Training to $750K</div>
        <h1 className="hero-headline">
          From<br />Broke<br /><em>To Free.</em>
        </h1>
        <p className="hero-sub">
          A Vietnamese immigrant. A US soldier. A dad. I went from 3 jobs &amp; zero
          savings to $869K — and I&apos;ll show you exactly how.
        </p>
        <div className="hero-cta">
          <Link href="/book"     className="btn btn-gold">Start Your Plan</Link>
          <Link href="/about" className="btn btn-outline">About Joe</Link>
        </div>
        </div>

        <div className="tag-stage">
          <SwingTag>
            <span className="tag-chain" aria-hidden="true"><i /><i /></span>
            <div className="dogtag">
              <span className="dogtag-hole" aria-hidden="true" />
              <p className="dogtag-label">Net Worth</p>
              <p className="dogtag-price"><span className="cur">$</span>869K</p>
              <ul className="dogtag-list">
                <li>8 years to freedom</li>
                <li>29+ soldiers helped</li>
                <li>House paid off in 2Y 9M</li>
                <li>U.S. Army, enlisted 2026</li>
              </ul>
              <Link href="/net-worth" className="btn btn-army btn-full dogtag-cta">See the Real Numbers</Link>
            </div>
          </SwingTag>
        </div>
        </div>
      </section>

      {/* ── Turning point ── */}
      <section className="hx-quote" aria-label="The turning point">
        <p className="rx-eyebrow">The Turning Point</p>
        <blockquote>
          &ldquo;At 30, I was working 3 jobs and still broke. At 38, I hit <span>$750K</span>.
          The military gave me the discipline. This site gives you the roadmap.&rdquo;
        </blockquote>
        <p className="hx-attr">Joe Do, US Army &amp; Founder</p>
      </section>

      {/* ── Journey ── */}
      <section className="journey-section hx-journey" aria-label="My journey">
        <header className="hx-head">
          <p className="rx-eyebrow">The Journey</p>
          <h2 className="hx-title">From zero to $750,000.</h2>
          <p className="rx-lead">Real milestones and real numbers, year by year.</p>
        </header>
        <Timeline items={journey} theme="light" />
      </section>

      <RevealGroup className="rx-stack">
        {/* ── 4 Pillars ── */}
        <header className="hx-head rx-wide">
          <p className="rx-eyebrow">The Framework</p>
          <h2 className="hx-title">4 pillars of a fulfilled life.</h2>
          <p className="rx-lead">Wealth is just one piece. Here&apos;s the full mission.</p>
        </header>
        {pillars.map((p, i) => (
          <section key={p.num} className={`rx-tile hx-pillar ${i === 0 || i === 3 ? 'rx-dark' : 'rx-cream'}`}>
            <span className="hx-num">{p.num}</span>
            <h3>{p.name}</h3>
            <p>{p.desc}</p>
          </section>
        ))}

        {/* ── Military benefits ── */}
        <section className="rx-tile rx-army rx-wide hx-benefits" aria-label="Military benefits">
          <div className="rx-copy">
            <p className="rx-kicker">For Soldiers</p>
            <h2>Military benefits you&apos;re leaving on the table.</h2>
            <p>Most soldiers don&apos;t know about these. I didn&apos;t either until I dug in.</p>
            <div className="rx-links"><Link href="/military-benefits" className="rx-pill rx-pill-gold">See all benefits</Link></div>
          </div>
          <ul className="hx-checks">
            {benefits.map((b, i) => (
              <li key={b.text} style={{ ['--i' as string]: i }}>
                <span className="hx-check" aria-hidden="true">✓</span>
                <span className="hx-check-text">{b.text}</span>
                <span className="hx-check-tag">{b.tag}</span>
              </li>
            ))}
          </ul>
        </section>
      </RevealGroup>

      {/* ── Latest posts ── */}
      <section className="hx-section bx" aria-label="Latest posts">
        <header className="hx-head">
          <p className="rx-eyebrow">Latest Intel</p>
          <h2 className="hx-title">From the field.</h2>
          <div className="blog-editor-byline">
            <Image
              src="/hero-image.png"
              alt="Joe Do"
              width={36}
              height={36}
              className="blog-editor-avatar"
              style={{ objectFit: 'cover', objectPosition: 'center 15%' }}
            />
            <span>Dispatches from <strong>Joe Do</strong> · US Army</span>
          </div>
        </header>
        {posts.length > 0 ? (
          <RevealGroup className="posts-grid">
            {posts.map(post => <PostCard key={post._id} post={post} />)}
          </RevealGroup>
        ) : (
          <RevealGroup className="posts-grid">
            {placeholderPosts.map(p => (
              <Link key={p.title} href="/blog" className="post-card">
                <div className="post-card-img"><BlogImgFallback tag={p.tag} title={p.title} /></div>
                <div className="post-card-body"><h2>{p.title}</h2><time>{p.meta}</time></div>
              </Link>
            ))}
          </RevealGroup>
        )}
        <p className="hx-all"><Link href="/blog" className="rx-more">Read all posts</Link></p>
      </section>

      {/* ── Soldier stories ── */}
      {testimonials.length > 0 && (
        <section className="hx-section" aria-label="Soldier stories">
          <header className="hx-head">
            <p className="rx-eyebrow">Soldier Stories</p>
            <h2 className="hx-title">Real soldiers. Real results.</h2>
          </header>
          <div className="hx-stories">
            {testimonials.map(t => (
              <figure key={t._id} className="hx-story">
                <blockquote>&ldquo;{t.advice}&rdquo;</blockquote>
                <div className="ht-actions">
                  {extractActions(t.breakthrough).map(a => (
                    <span key={a} className="ht-action-chip"><BrandIcon name="check" size={13} />{a}</span>
                  ))}
                </div>
                <figcaption className="ht-soldier">
                  <div className="ht-avatar">{(t.name.trim().split(/\s+/).pop() ?? t.name).charAt(0).toUpperCase()}</div>
                  <div>
                    <div className="ht-soldier-name">{t.name}</div>
                    <div className="ht-soldier-branch">{t.branch}</div>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="hx-all"><Link href="/soldiers" className="rx-more">Read all stories</Link></p>
        </section>
      )}

      {/* ── Email Capture ── */}
      <EmailCapture />

      {/* ── Booking ── */}
      <div className="hx-book-wrap">
        <section className="rx-tile rx-dark hx-book" aria-label="Book a session">
          <h2>Let&apos;s talk.<br />Your mission starts here.</h2>
          <p>
            Book a free 30-minute strategy session. I&apos;ll help you build your personal
            financial freedom plan, tailored to your military situation.
          </p>
          <div className="rx-links"><Link href="/book" className="rx-pill rx-pill-gold hx-book-btn">Book a free session</Link></div>
          <p className="hx-book-small">Free, and nothing is for sale.</p>
        </section>
      </div>
    </main>
  )
}
