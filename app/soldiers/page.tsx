import type { Metadata } from 'next'
import Link from 'next/link'
import CountUp from '@/components/CountUp'
import RevealGroup from '@/components/RevealGroup'
import { client, allTestimonialsQuery } from '@/lib/sanity'
import type { Testimonial } from '@/lib/types'

export const revalidate = 3600

export const metadata: Metadata = {
  alternates: { canonical: 'https://www.soldiertomillionaire.com/soldiers' },
  title: 'Soldier Stories — Real Results from Real Soldiers',
  description:
    'Hear directly from US Army soldiers who took control of their financial future after one conversation with Joe Do. Real stories. Real steps. Real results.',
}

const slug = (name: string) => 'story-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

// First letter of the surname, so "SPC Kesuh" shows K and "Chaplain (CPT) Eugene K. Savarimuthu" shows S.
const initial = (name: string) => (name.trim().split(/\s+/).pop() ?? name).charAt(0).toUpperCase()

const sections: { key: 'challenge' | 'breakthrough' | 'advice'; label: string }[] = [
  { key: 'challenge', label: 'Before' },
  { key: 'breakthrough', label: 'What changed' },
  { key: 'advice', label: 'To a fellow soldier' },
]

function Story({ t, index }: { t: Testimonial; index: number }) {
  const dark = index % 2 === 0
  return (
    <article id={slug(t.name)} className={`rx-wide so-story ${dark ? 'so-dark' : 'so-cream'}`}>
      <header className="so-head">
        <span className="so-avatar" aria-hidden="true">{initial(t.name)}</span>
        <div>
          <h3 className="so-name">{t.name}</h3>
          <p className="so-branch">{t.branch}</p>
        </div>
        <span className="so-num" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
      </header>
      <div className="so-cols">
        {sections.map(sec => (
          <section key={sec.key} className="so-col">
            <p className="so-label">{sec.label}</p>
            <p className="so-body">&ldquo;{t[sec.key]}&rdquo;</p>
          </section>
        ))}
      </div>
    </article>
  )
}

const trust = [
  { label: 'Soldiers helped', countFrom: 1, countTo: 29, suffix: '+' },
  { label: 'Free sessions', text: '100%' },
  { label: 'Upsells or products', text: '0' },
  { label: 'Goal: your financial freedom', text: '1' },
]

export default async function SoldiersPage() {
  const testimonials: Testimonial[] = await client.fetch(allTestimonialsQuery).catch(() => [])

  return (
    <main className="rx px so">
      <header className="rx-hero">
        <p className="rx-eyebrow">Real Results</p>
        <h1 className="rx-title">
          <span className="px-gold"><CountUp from={1} to={29} suffix="+" /></span> soldiers.<br />One system.
        </h1>
        <p className="rx-lead">
          Unedited answers from fellow soldiers, in their own words, about what changed after one conversation.
        </p>
        <div className="rx-links">
          <Link href="/book" className="rx-pill">Book your free session</Link>
          <Link href="/strategy" className="rx-pill rx-pill-gold">See the 5-step system</Link>
        </div>
        {testimonials.length > 0 && (
          <nav className="so-jump" aria-label="Jump to a story">
            {testimonials.map(t => (
              <a key={t._id} href={`#${slug(t.name)}`}>
                <span className="so-jump-av">{initial(t.name)}</span>
                <span className="so-jump-t">{t.name}</span>
              </a>
            ))}
          </nav>
        )}
      </header>

      <RevealGroup className="rx-stack">
        <div className="px-stats rx-wide">
          {trust.map(t => (
            <div key={t.label} className="px-stat">
              <p className="px-stat-num">
                {t.countTo != null ? <CountUp from={t.countFrom!} to={t.countTo} suffix={t.suffix} /> : t.text}
              </p>
              <p className="px-stat-label">{t.label}</p>
            </div>
          ))}
        </div>
      </RevealGroup>

      <section className="hx-section">
        <header className="hx-head">
          <p className="rx-eyebrow">Soldier Stories</p>
          <h2 className="hx-title">In their own words.</h2>
        </header>
        {testimonials.length === 0 ? (
          <p className="so-empty">Stories coming soon.</p>
        ) : (
          <RevealGroup className="rx-stack so-list">
            {testimonials.map((t, i) => <Story key={t._id} t={t} index={i} />)}
          </RevealGroup>
        )}
      </section>

      <div className="hx-book-wrap">
        <section className="rx-tile rx-dark hx-book">
          <h2>Your name<br />could be next.</h2>
          <p>
            One free session and a plan built around your military situation, the same way it
            worked for every soldier on this page.
          </p>
          <div className="rx-links"><Link href="/book" className="rx-pill rx-pill-gold hx-book-btn">Book a free session</Link></div>
          <p className="hx-book-small">Takes 30 minutes.</p>
        </section>
      </div>
    </main>
  )
}
