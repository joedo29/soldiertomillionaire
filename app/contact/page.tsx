import type { Metadata } from 'next'
import ContactForm from './ContactForm'
import { socials } from '@/lib/socials'

export const metadata: Metadata = {
  alternates: { canonical: 'https://www.soldiertomillionaire.com/contact' },
  title: 'Contact',
  description:
    'Get in touch with Joe Do — ask a question, share a blog post idea, or just say hello. A battle buddy who answers his own messages.',
  keywords: ['contact soldier to millionaire', 'military finance questions', 'ask Joe Do'],
}

export default function ContactPage() {
  return (
    <main className="rx px cx">
      <header className="rx-hero">
        <p className="rx-eyebrow">Get in Touch</p>
        <h1 className="rx-title">Let&apos;s talk.</h1>
        <p className="rx-lead">Questions, blog ideas, or just want to say hello — I read every message myself.</p>
      </header>

      <div className="cx-grid">
        <ContactForm />

        <aside className="cx-side">
          <section className="cx-card cx-dark">
            <p className="rx-kicker">Stay Connected</p>
            <h2>Join 29+ soldiers building wealth.</h2>
            <p>
              Get the free 5-step plan and a new post in your inbox every time I publish.
              Unsubscribe anytime.
            </p>
            <a href="/resources#playbook" className="rx-pill rx-pill-gold">Get the free plan</a>
          </section>

          <section className="cx-card cx-cream">
            <p className="rx-kicker">Follow Along</p>
            <h2>Find me on social.</h2>
            <p>Daily posts, behind-the-scenes, and the numbers as they happen.</p>
            <div className="cx-socials">
              {socials.map((s) => (
                <a
                  key={s.name}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cx-social"
                  aria-label={s.name}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d={s.icon} />
                  </svg>
                  <span>{s.name}</span>
                </a>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </main>
  )
}
