import { notFound } from 'next/navigation'
import { apps } from '@/lib/apps'
import { projectOgImage, OG_SIZE } from '@/lib/projectOgCard'

export const size = OG_SIZE
export const contentType = 'image/png'
export const alt = 'App icon and screenshots'

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const app = apps.find((a) => a.slug === slug)
  if (!app) notFound()
  return projectOgImage({
    kicker: `${app.audience} · ${app.price}`,
    title: app.name,
    text: app.tagline,
    icon: `apps/${slug}/icon.png`,
    shots: app.screenshots.slice(0, 2).map((s) => `apps/${slug}/${s.file}`),
  })
}
