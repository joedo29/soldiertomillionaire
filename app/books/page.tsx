import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import RevealGroup from '@/components/RevealGroup'
import { moneyBooks, mindsetBooks, findBook, type Book } from '@/lib/books'

export const metadata: Metadata = {
  alternates: { canonical: 'https://www.soldiertomillionaire.com/books' },
  title: 'Books That Shaped My Journey — Joe Do\'s Reading List',
  description:
    'The books that took Joe Do from broke and working 3 jobs to $750K net worth. Honest recommendations on money, investing, and mindset — with Amazon affiliate links.',
  keywords: ['best personal finance books', 'military finance reading list', 'The Intelligent Investor review', 'Atomic Habits investing', 'books for soldiers'],
}

// Hero fan, left to right; the middle one sits in front.
const HERO = ['Atomic Habits', 'The Simple Path to Wealth', 'The Lessons of History', 'The Intelligent Investor', "Man's Search for Meaning", 'Naked Statistics', 'The Art of Power']

function Cover({ book, size }: { book: Book; size: 'lg' | 'md' }) {
  return (
    <span className={`bk-cover bk-cover-${size}`}>
      <Image
        src={book.image}
        alt={`${book.title} book cover`}
        width={size === 'lg' ? 300 : 220}
        height={size === 'lg' ? 450 : 330}
        sizes={size === 'lg' ? '300px' : '220px'}
      />
    </span>
  )
}

function AmazonPill({ book, gold }: { book: Book; gold?: boolean }) {
  return (
    <a href={book.link} target="_blank" rel="noopener noreferrer sponsored" className={`rx-pill${gold ? ' rx-pill-gold' : ''}`}>
      View on Amazon
    </a>
  )
}

// One section: the first book gets a wide feature tile, the rest sit in a row of smaller tiles.
function Shelf({ id, eyebrow, title, books, dark }: { id: string; eyebrow: string; title: string; books: Book[]; dark?: boolean }) {
  const [lead, ...rest] = books
  return (
    <section id={id} className="bk-section">
      <header className="hx-head">
        <p className="rx-eyebrow">{eyebrow}</p>
        <h2 className="hx-title">{title}</h2>
      </header>
      <RevealGroup className="bk-stack">
        <article className={`bk-feature ${dark ? 'bk-dark' : 'bk-cream'}`}>
          <div className="bk-feature-art"><Cover book={lead} size="lg" /></div>
          <div className="bk-feature-copy">
            <p className="rx-kicker">{lead.author}</p>
            <h3>{lead.title}</h3>
            <p>{lead.note}</p>
            <div className="rx-links bk-links"><AmazonPill book={lead} gold={dark} /></div>
          </div>
        </article>
        <div className="bk-row">
          {rest.map(b => (
            <article key={b.title} className="bk-card">
              <div className="bk-card-art"><Cover book={b} size="md" /></div>
              <h3>{b.title}</h3>
              <p className="bk-author">{b.author}</p>
              <p className="bk-note">{b.note}</p>
              <a href={b.link} target="_blank" rel="noopener noreferrer sponsored" className="rx-more">View on Amazon</a>
            </article>
          ))}
        </div>
      </RevealGroup>
    </section>
  )
}

export default function BooksPage() {
  return (
    <main className="rx px bk">
      <header className="rx-hero">
        <p className="rx-eyebrow">The Reading List</p>
        <h1 className="rx-title">Books that shaped my journey.</h1>
        <p className="rx-lead">From broke to $750K — these pages helped get me there.</p>
        <div className="bk-hero-fan" aria-hidden="true">
          {HERO.map((t, i) => findBook(t)).map((b, i) => (
            <span key={b.title} className="bk-fan" style={{ ['--i' as string]: i, ['--k' as string]: i - 3 }}>
              <Image src={b.image} alt="" width={160} height={240} sizes="160px" loading="eager" />
            </span>
          ))}
        </div>
        <nav className="rx-links">
          <a href="#money" className="rx-pill">Money &amp; wealth</a>
          <a href="#mindset" className="rx-pill rx-pill-gold">Mindset &amp; life</a>
        </nav>
      </header>

      <div className="px-prose bk-intro">
        <p>
          I didn&apos;t grow up reading. I grew up surviving. But at 30, broke and working three
          jobs, I picked up <em>The Intelligent Investor</em> — and it completely rewired my brain.
          Since then, books have been one of my most valuable tools. Every book on this list
          either changed how I think about money, or reminded me why I&apos;m building it in the
          first place. These aren&apos;t affiliate recommendations — they&apos;re the real ones.
        </p>
      </div>

      <Shelf id="money" eyebrow="Money & Wealth" title="Build the foundation." books={moneyBooks} dark />
      <Shelf id="mindset" eyebrow="Mindset & Life" title="Build the person." books={[mindsetBooks[0], ...mindsetBooks.slice(1)]} />

      <p className="px-fine">As an Amazon Associate I earn from qualifying purchases. This costs you nothing extra.</p>

      <div className="hx-book-wrap">
        <section className="rx-tile rx-dark hx-book">
          <h2>Want a plan built<br />around your numbers?</h2>
          <p>
            Books give you the knowledge. A session with me puts it into action.
            Book a free 30 minutes and we&apos;ll build your financial roadmap together.
          </p>
          <div className="rx-links"><Link href="/book" className="rx-pill rx-pill-gold hx-book-btn">Book a free session</Link></div>
          <p className="hx-book-small">Bring the book that stuck with you.</p>
        </section>
      </div>
    </main>
  )
}
