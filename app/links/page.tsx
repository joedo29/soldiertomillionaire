import type { Metadata } from 'next'
import Image from 'next/image'
import SanityImage from '@/components/SanityImage'
import Link from 'next/link'
import { client, recentPostsQuery, urlFor } from '@/lib/sanity'
import type { Post } from '@/lib/types'
import { socials } from '@/lib/socials'
import BrandIcon, { type BrandIconName } from '@/components/BrandIcon'

export const revalidate = 60

export const metadata: Metadata = {
  alternates: { canonical: 'https://www.soldiertomillionaire.com/links' },
  title: 'Links',
  description: 'The latest post and everything Soldier to Millionaire in one tap.',
  robots: { index: false, follow: true },
}

const links: { href: string; title: string; sub: string; icon: BrandIconName; featured?: boolean }[] = [
  {
    href: '/military-wealth-path',
    title: 'Military Wealth Path',
    sub: 'See your dates to $100K, $500K and $1M, free',
    icon: 'index',
    featured: true,
  },
  {
    href: '/resources#playbook',
    title: 'Free 5-step playbook',
    sub: 'The printable PDF that starts every soldier’s plan',
    icon: 'pension',
  },
  {
    href: '/book',
    title: 'Book a free session',
    sub: '30 minutes, your numbers, a written plan',
    icon: 'calendar',
  },
  {
    href: '/blog',
    title: 'Read the blog',
    sub: '3 new posts every week',
    icon: 'pen',
  },
  {
    href: '/books',
    title: 'The reading list',
    sub: 'The 7 books that shaped the journey',
    icon: 'book',
  },
]

export default async function LinksPage() {
  const posts: Post[] = await client.fetch(recentPostsQuery).catch(() => [])
  const latest = posts[0]

  return (
    <main className="lk">
      <header className="lk-head">
        <div className="lk-avatar">
          <Image src="/hero-image.png" alt="Joe Do in Army uniform" width={1023} height={1537} sizes="112px" priority />
        </div>
        <p className="rx-eyebrow">Joe Do &middot; US Army</p>
        <h1 className="rx-title">Soldier to Millionaire.</h1>
        <p className="rx-lead">$0 → $869K. Now serving in the Army. Battle buddy, not financial guru.</p>
        <nav className="lk-socials" aria-label="Social media">
          {socials.map(s => (
            <a key={s.name} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.name}>
              <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={s.icon} /></svg>
            </a>
          ))}
        </nav>
      </header>

      <div className="lk-body">
        {latest && (
          <Link href={`/blog/${latest.slug.current}`} className="lk-latest">
            {latest.mainImage && (
              <div className="lk-latest-img">
                <SanityImage
                  src={urlFor(latest.mainImage).width(800).height(420).url()}
                  alt={latest.mainImage.alt ?? latest.title}
                  width={800}
                  height={420}
                  sizes="(min-width: 960px) 520px, 100vw"
                />
              </div>
            )}
            <div className="lk-latest-body">
              <span className="lk-tag">New post</span>
              <strong>{latest.title}</strong>
              <span className="rx-pill rx-pill-gold">Read it free</span>
            </div>
          </Link>
        )}

        <div className="lk-list">
          {links.map(item => (
            <Link key={item.href} href={item.href} className={`lk-card${item.featured ? ' lk-featured' : ''}`}>
              <span className="lk-icon"><BrandIcon name={item.icon} size={24} /></span>
              <span className="lk-text">
                <strong>{item.title}</strong>
                <span>{item.sub}</span>
              </span>
              <svg className="lk-chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
            </Link>
          ))}
        </div>
      </div>

      <p className="lk-foot">soldiertomillionaire.com</p>
    </main>
  )
}
