import type { MetadataRoute } from 'next'
import { client } from '@/lib/sanity'
import { listedApps } from '@/lib/apps'
import { tools } from '@/lib/tools'

const BASE = 'https://www.soldiertomillionaire.com'

const staticRoutes = [
  '',
  '/about',
  '/net-worth',
  '/strategy',
  '/resources',
  '/tools',
  '/projects',
  '/military-wealth-path',
  '/military-benefits',
  '/blog',
  '/soldiers',
  '/books',
  '/tracker',
  '/book',
  '/contact',
  '/privacy',
  '/terms',
]

const sitemapPostsQuery = `*[_type == "post" && defined(slug.current)]{ "slug": slug.current, publishedAt }`

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts: { slug: string; publishedAt?: string }[] = await client
    .fetch(sitemapPostsQuery)
    .catch(() => [])

  const toolRoutes = tools
    .map((t) => t.href)
    .filter((href) => !staticRoutes.includes(href))

  return [
    ...staticRoutes.map((route) => ({
      url: `${BASE}${route}`,
      changeFrequency: 'weekly' as const,
      priority: route === '' ? 1 : 0.8,
    })),
    ...toolRoutes.map((route) => ({
      url: `${BASE}${route}`,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    ...listedApps().map((app) => ({
      url: `${BASE}/apps/${app.slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
    ...posts.map((post) => ({
      url: `${BASE}/blog/${post.slug}`,
      lastModified: post.publishedAt ? new Date(post.publishedAt) : undefined,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ]
}
