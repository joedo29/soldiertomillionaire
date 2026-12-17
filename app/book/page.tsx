import type { Metadata } from 'next'
import BrandIcon from '@/components/BrandIcon'
import { client, allTestimonialsQuery } from '@/lib/sanity'
import RevealGroup from '@/components/RevealGroup'
import type { Testimonial } from '@/lib/types'

export const revalidate = 3600

export const metadata: Metadata = {
  alternates: { canonical: 'https://www.soldiertomillionaire.com/book' },
  title: 'Book a Free Session',
  description:
    'Book a free 30-minute financial strategy session with Joe Do — a US Army soldier who built $750K net worth. Get a personalized military financial freedom plan.',
  keywords: ['military financial coaching', 'free financial planning soldiers', 'army financial advisor', 'military wealth coaching'],
}

const CAL = 'https://cal.com/soldiertomillionaire/30min'

const features = [
  { icon: 'target' as const, title: 'Personalized to your situation', desc: 'Your rank, pay, benefits, and goals — not generic advice.' },
  { icon: 'save' as const, title: 'TSP & Roth IRA setup', desc: 'I\'ll walk you through the exact accounts to open and how much to put in.' },
  { icon: 'home' as const, title: 'VA Loan & BAH strategy', desc: 'How to turn your housing benefits into a wealth-building tool.' },
  { icon: 'index' as const, title: 'Investment plan', desc: 'Simple S&P 500 strategy that works on any military salary.' },
  { icon: 'calendar' as const, title: '30 minutes, structured', desc: 'I come prepared. We leave with a written action plan.' },
  { icon: 'heart' as const, title: '100% free. No pitch.', desc: 'I\'m not selling anything. This is how I give back.' },
]

export default async function BookPage() {
  const testimonials: Testimonial[] = await client.fetch(allTestimonialsQuery).catch(() => [])
  // Rotate through testimonials by day so it feels fresh without being random on every load
  const featured = testimonials.length > 0
    ? testimonials[Math.floor(Date.now() / 86400000) % testimonials.length]
    : null

  return (
    <main className="rx px">
      <header className="rx-hero">
        <p className="rx-eyebrow">Free Coaching</p>
        <h1 className="rx-title">Let&apos;s build your plan.</h1>
        <p className="rx-lead">30 minutes. Your rank, your pay, your goals. We leave with a written action plan.</p>
        <div className="rx-links">
          <a href={CAL} target="_blank" rel="noopener noreferrer" className="rx-pill rx-pill-gold px-big-pill">Choose a time</a>
          <a href="#cover" className="rx-more">What we cover</a>
        </div>
      </header>

      <RevealGroup className="rx-stack">
        <header id="cover" className="hx-head rx-wide">
          <h2 className="hx-title">What we cover.</h2>
        </header>
        <div className="px-grid3 rx-wide">
          {features.map(f => (
            <section key={f.title} className="px-card">
              <span className="px-emoji px-icon" aria-hidden="true"><BrandIcon name={f.icon} size={30} /></span>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </section>
          ))}
        </div>

        <section className="rx-tile rx-dark rx-wide hx-book">
          <h2>Pick a time that works.</h2>
          <p>
            Sessions are available evenings and weekends. All time zones welcome —
            I work around your duty schedule.
          </p>
          <div className="rx-links">
            <a href={CAL} target="_blank" rel="noopener noreferrer" className="rx-pill rx-pill-gold hx-book-btn">Choose a time</a>
          </div>
          <p className="hx-book-small">Opens in a new tab · Free · No account required to book</p>
        </section>

        {featured && (
          <section className="rx-tile rx-army rx-wide px-quote-tile">
            <p className="rx-kicker">What Soldiers Say</p>
            <div className="px-ba">
              <div>
                <p className="px-ba-label">Before</p>
                <p>&ldquo;{featured.challenge}&rdquo;</p>
              </div>
              <div>
                <p className="px-ba-label">After</p>
                <p>&ldquo;{featured.breakthrough}&rdquo;</p>
              </div>
            </div>
            <blockquote>&ldquo;{featured.advice}&rdquo;</blockquote>
            <p className="px-cite">{featured.name}, {featured.branch}</p>
          </section>
        )}

        <p className="px-fine rx-wide">
          I am not a licensed financial advisor. Sessions are educational and based on my personal
          experience. Please consult a licensed professional for personalized financial advice.
        </p>
      </RevealGroup>
    </main>
  )
}
