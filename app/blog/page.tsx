import type { Metadata } from 'next'
import BrandIcon from '@/components/BrandIcon'
import BlogExplorer from '@/components/BlogExplorer'
import { client, allPostsQuery } from '@/lib/sanity'
import type { Post } from '@/lib/types'

export const revalidate = 60

export const metadata: Metadata = {
  alternates: { canonical: 'https://www.soldiertomillionaire.com/blog' },
  title: 'Blog — Military Finance, Investing & Freedom',
  description:
    'Honest, practical articles on military personal finance, TSP investing, S&P 500 strategy, military benefits, and building wealth on an Army salary.',
  keywords: ['military finance blog', 'army investing blog', 'soldier wealth building', 'TSP blog', 'military benefits articles'],
}

export default async function BlogPage() {
  const posts: Post[] = await client.fetch(allPostsQuery).catch(() => [])

  return (
    <main className="rx bx">
      <header className="rx-hero">
        <p className="rx-eyebrow">Latest Intel</p>
        <h1 className="rx-title">From the field.</h1>
        <p className="rx-lead">Practical posts on military pay, the TSP, investing and benefits, written by a soldier who uses them.</p>
      </header>

      <section className="bx-body">
        {posts.length === 0 ? (
          <div className="empty">
            <div className="empty-icon"><BrandIcon name="pen" size={44} /></div>
            <p>First posts coming soon — subscribe or check back shortly.</p>
          </div>
        ) : (
          <BlogExplorer posts={posts} />
        )}
      </section>
    </main>
  )
}
