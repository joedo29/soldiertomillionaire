import { ImageResponse } from 'next/og'
import { client, postBySlugQuery } from '@/lib/sanity'
import { OgFrame, OgTitle, ogOptions, OG_SIZE, OG_CONTENT_TYPE } from '@/lib/ogBrand'
import type { Post } from '@/lib/types'

export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

export default async function Image(
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params
  const post: Post | null = await client
    .fetch(postBySlugQuery, { slug })
    .catch(() => null)

  const title = post?.title ?? 'Soldier to Millionaire'
  const tag   = post?.tags?.[0] ?? 'Finance'

  return new ImageResponse(
    (
      <OgFrame footer={`${tag} · Joe Do, US Army`}>
        <OgTitle title={title} size={title.length > 80 ? 62 : title.length > 48 ? 72 : 86} />
      </OgFrame>
    ),
    await ogOptions(),
  )
}
