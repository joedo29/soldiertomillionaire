import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import BrandIcon, { type BrandIconName } from '@/components/BrandIcon'
import CountUp from '@/components/CountUp'
import Timeline, { type TimelineItem } from '@/components/Timeline'
import RevealGroup from '@/components/RevealGroup'

export const metadata: Metadata = {
  alternates: { canonical: 'https://www.soldiertomillionaire.com/about' },
  title: 'About Joe Do — Soldier, Investor, Battle Buddy',
  description:
    'From Vietnam to $750K net worth in 8 years. Joe Do is a US Army soldier who went from 3 jobs and $20 in his pocket to financial freedom — and now helps soldiers build theirs.',
  keywords: [
    'Joe Do soldier to millionaire', 'military financial freedom', 'army investor story',
    'immigrant to millionaire', 'US Army financial coach', 'soldier financial advice',
  ],
}

const timeline: TimelineItem[] = [
  {
    when: '2008',
    tag: 'Age 20',
    title: 'Arrived in America from Vietnam',
    body: 'No money. Limited English. No network. Worked three jobs while going to school for Computer Science. Lived paycheck to paycheck for nearly a decade.',
  },
  {
    when: 'Seattle',
    tag: 'The Seattle years',
    title: 'Software Developer — Building Digital Products',
    body: 'Built websites and mobile apps at Ratio. Learned how to architect systems that work — a mindset I later applied directly to personal finance.',
  },
  {
    when: 'Hands-On',
    tag: 'Work',
    title: 'Dental Lab & Restaurant',
    body: 'Worked hands-on jobs while surviving and learning the value of every dollar earned. No job was beneath me — every shift was an investment in my future.',
  },
  {
    when: 'Bellevue',
    tag: 'Washington',
    title: 'Data Analyst',
    body: 'Learned to see patterns in numbers — a skill that transformed how I looked at my own finances. Data doesn\'t lie. Emotion does.',
  },
  {
    when: 'Nonprofit',
    tag: 'Service',
    title: 'Open Doors for Multicultural Families',
    body: 'Served families and people with developmental and intellectual disabilities. Taught me compassion, patience, and what it means to truly help someone.',
  },
  {
    when: '2022',
    tag: 'North Carolina',
    title: 'Duke University — Healthcare IT',
    body: 'Worked with large-scale healthcare data and discovered how evidence-based decisions improve patient care and drug discovery. Applied that same discipline to investing.',
  },
  {
    when: '2026',
    tag: 'January',
    title: 'Enlisted in the U.S. Army',
    body: 'Reached financial freedom and chose to serve. Since Basic Combat Training, I have shared my financial system with 29+ soldiers. This website is how I reach thousands more.',
    highlight: true,
  },
]

const shaped = [
  {
    icon: 'systems' as const,
    title: 'Software Taught Me How to Build Systems',
    body: 'Good software is not clever — it is simple, repeatable, and scalable. I applied the same logic to personal finance. A system that works does not need you to be smart every day. It just needs you to show up.',
  },
  {
    icon: 'service' as const,
    title: 'Nonprofit Work Taught Me Compassion and Service',
    body: 'Working with vulnerable families taught me that the point of wealth is not to accumulate — it is to create options, reduce stress, and protect the people you love. Money is a tool, not a trophy.',
  },
  {
    icon: 'data' as const,
    title: 'Healthcare Data Taught Me Evidence-Based Decisions',
    body: 'In healthcare, you do not guess. You follow the data. I brought that discipline to investing: no stock picks, no hot tips, no emotional decisions. Just index funds, consistency, and time.',
  },
]

const systemPills: { icon: BrandIconName; label: string }[] = [
  { icon: 'save', label: 'Save Aggressively (50%+)' },
  { icon: 'tax', label: 'Max Tax-Advantaged Accounts' },
  { icon: 'index', label: 'S&P 500 Index Funds' },
  { icon: 'noCreep', label: 'No Lifestyle Inflation' },
  { icon: 'home', label: 'Pay Off Debt Fast' },
  { icon: 'hold', label: 'Never Sell' },
]

const familyPillars = [
  { icon: 'wealth' as const, title: 'Creating Wealth',    body: 'Building a financial foundation that removes stress from the family — so money is never the reason we can\'t say yes to something that matters.' },
  { icon: 'family' as const, title: 'Creating Happiness', body: 'My wife Truc and daughter Summer are the mission. Everything I build is for the life I want them to have.' },
  { icon: 'freedom' as const, title: 'Creating Freedom',   body: 'Freedom to choose your schedule. Freedom to say no. Freedom to be present. That is what money is for — not stuff.' },
  { icon: 'forward' as const, title: 'Paying It Forward',  body: 'Sharing the system with soldiers who remind me of who I was. If I can do it, so can you — and now you don\'t have to figure it out alone.' },
]

const whyStats = [
  'Made financial mistakes early — and recovered',
  'Built wealth on a normal income — no shortcuts',
  'Paid off a home in 2 years, 9 months',
  'Used every tax-advantaged account available',
  'Saved $750K through discipline, not luck',
  'Now sharing the system — soldier to soldier',
]

const trust = [
  { label: 'Net Worth Built', countFrom: 100, countTo: 869, prefix: '$', suffix: 'K' },
  { label: 'House Paid Off', text: '2Y 9M' },
  { label: 'Soldiers Helped', countFrom: 1, countTo: 29, suffix: '+' },
  { label: 'U.S. Army, Enlisted 2026', text: 'Active' },
]

export default function AboutPage() {
  return (
    <main className="rx px">
      {/* Hero */}
      <header className="rx-hero">
        <p className="rx-eyebrow">US Army · Active Duty</p>
        <h1 className="rx-title">I&apos;m not a financial guru. <span className="px-gold">I&apos;m your battle buddy.</span></h1>
        <p className="rx-lead">
          I went from working three jobs, living paycheck to paycheck, and having
          $20 in my pocket — to building a $750,000 net worth, paying off my house
          in under three years, and now helping soldiers build their own path to
          financial freedom.
        </p>
        <div className="rx-links">
          <Link href="/book" className="rx-pill rx-pill-gold px-big-pill">Start your plan</Link>
          <Link href="/strategy" className="rx-more">See the 5-step system</Link>
        </div>
      </header>

      <RevealGroup className="rx-stack">
        <section className="rx-wide px-photo">
          <Image
            src="/hero-image.png"
            alt="Joe Do — US Army soldier, arms crossed in front of American flag at sunset"
            width={1023}
            height={1537}
            priority
            sizes="(min-width: 1200px) 1152px, 100vw"
          />
          <span className="px-photo-tag">★ $0 → $750K · 8 Years</span>
        </section>

        <div className="px-stats rx-wide">
          {trust.map(t => (
            <div key={t.label} className="px-stat">
              <p className="px-stat-num">
                {t.countTo != null
                  ? <CountUp from={t.countFrom!} to={t.countTo} prefix={t.prefix} suffix={t.suffix} />
                  : t.text}
              </p>
              <p className="px-stat-label">{t.label}</p>
            </div>
          ))}
        </div>
      </RevealGroup>

      {/* In his own words */}
      <section className="hx-quote px-quote-sm">
        <p className="rx-eyebrow">In His Own Words</p>
        <blockquote>
          &ldquo;I am not here to impress you with my net worth. I am here because
          I know what it feels like to have nothing — and I found the system that
          changes everything.&rdquo;
        </blockquote>
        <p className="hx-attr">Joe Do, US Army &amp; Founder</p>
      </section>
      <div className="px-prose">
        <p>
          My name is Joe Do. I came to America from Vietnam in 2008 at 20 years old
          with no money, limited English, and no network. I worked three jobs, went to
          school for Computer Science, and spent years surviving — not building.
        </p>
        <p>
          I worked in software development, data analytics, nonprofit service, and
          healthcare IT at Duke University. Each chapter of my career gave me something
          different: systems thinking, compassion, evidence-based decision making. None
          of it made me rich. <strong>Discipline and a simple financial system did.</strong>
        </p>
        <p>
          In January 2026, at 38, I enlisted in the U.S. Army — not because I needed
          to, but because I wanted to serve and because I saw an opportunity to help
          young soldiers who reminded me of who I used to be.
        </p>
        <a href="https://www.linkedin.com/in/joedo29/" target="_blank" rel="noopener noreferrer" className="rx-more">
          Connect with Joe on LinkedIn
        </a>
      </div>

      {/* Timeline */}
      <section className="about-timeline-section px-timeline">
        <div className="container">
          <header className="hx-head">
            <p className="rx-eyebrow">The Journey</p>
            <h2 className="hx-title">Every chapter prepared me for this.</h2>
          </header>
          <Timeline items={timeline} theme="light" />
        </div>
      </section>

      <RevealGroup className="rx-stack">
        {/* What shaped me */}
        <header className="hx-head rx-wide">
          <p className="rx-eyebrow">The Foundation</p>
          <h2 className="hx-title">What every career taught me.</h2>
        </header>
        <div className="px-grid3 rx-wide">
          {shaped.map((s, i) => (
            <section key={s.title} className={`px-card ${i === 1 ? 'px-card-dark' : ''}`}>
              <span className="px-emoji px-icon" aria-hidden="true"><BrandIcon name={s.icon} size={30} /></span>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </section>
          ))}
        </div>

        {/* Why I built S2M */}
        <header className="hx-head rx-wide">
          <p className="rx-eyebrow">My Mission</p>
          <h2 className="hx-title">Why I built Soldier to Millionaire.</h2>
        </header>
        <section className="rx-tile rx-cream px-why">
          <div className="px-why-body">
            <p>
              Everything I have done led me here. I am turning 39 in 2026 — almost
              twice the age of many soldiers I meet. I have already made the financial
              mistakes. I have already learned the hard lessons, built wealth, paid off
              a home, invested consistently, and created systems that actually work.
            </p>
            <p>
              I realized I have experience that many young soldiers have not had yet.
              And I have a responsibility to share it — not as a financial advisor, but
              as a battle buddy who has already walked the path.
            </p>
            <p><strong>This site exists because I wish someone had done this for me at 20.</strong></p>
          </div>
        </section>
        <section className="rx-tile rx-dark px-why">
          <p className="rx-kicker">The Advantage I Had at 38</p>
          <h3 className="px-why-title">Every mistake becomes a lesson. Every lesson becomes your shortcut.</h3>
          <ul className="hx-checks px-checks-tight">
            {whyStats.map((w, i) => (
              <li key={w} style={{ ['--i' as string]: i }}>
                <span className="hx-check" aria-hidden="true">✓</span>
                <span className="hx-check-text">{w}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Promise */}
        <section className="rx-tile rx-army rx-wide px-promise">
          <p className="rx-kicker">The Promise</p>
          <h2>I&apos;m not here to sell you a dream. I&apos;m here to share the system I actually used.</h2>
          <p className="px-promise-body">
            I am not someone repeating what I heard online. I am sharing what I personally
            did — the exact moves that took me from $20 in Hawaii to $750,000 in net worth.
            No fluff. No theory. Just a system that works when you have the discipline to
            follow it.
          </p>
          <div className="px-pills">
            {systemPills.map((p, i) => <span key={p.label} style={{ ['--i' as string]: i }}><BrandIcon name={p.icon} size={17} />{p.label}</span>)}
          </div>
          <div className="rx-links"><Link href="/strategy" className="rx-pill rx-pill-gold">Get the 5-step system</Link></div>
        </section>

        {/* Family */}
        <section className="hx-quote rx-wide px-family-quote">
          <p className="rx-eyebrow">Family &amp; Freedom</p>
          <blockquote>
            &ldquo;Truc&apos;s smile. Summer&apos;s laugh. That&apos;s what financial
            freedom actually looks like.&rdquo;
          </blockquote>
          <h2 className="px-sub-title">The real reason behind all of it.</h2>
        </section>
        {familyPillars.map((p, i) => (
          <section key={p.title} className={`rx-tile hx-pillar ${i === 0 || i === 3 ? 'rx-dark' : 'rx-cream'}`}>
            <span className="px-emoji px-emoji-lg px-icon" aria-hidden="true"><BrandIcon name={p.icon} size={38} /></span>
            <h3>{p.title}</h3>
            <p>{p.body}</p>
          </section>
        ))}
      </RevealGroup>

      {/* Final CTA */}
      <div className="hx-book-wrap">
        <section className="rx-tile rx-dark hx-book">
          <h2>Your mission<br />starts here.</h2>
          <p>
            You do not need to be rich to start. You need a system, discipline, and someone
            willing to show you the path. I have already walked it. Let me show you the way.
          </p>
          <div className="rx-links"><Link href="/book" className="rx-pill rx-pill-gold hx-book-btn">Book a free session</Link></div>
          <p className="hx-book-small">Free, and built around your rank, pay, and orders.</p>
        </section>
      </div>
    </main>
  )
}
