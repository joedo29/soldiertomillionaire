'use client'
import Image, { type ImageLoaderProps, type ImageProps } from 'next/image'

// Sanity resizes its own pictures, so these don't count toward Vercel's free image transformations.
// Never asks for more than the width in the source URL, and keeps that URL's crop.
function sanityLoader({ src, width }: ImageLoaderProps) {
  const url = new URL(src)
  const maxW = Number(url.searchParams.get('w')) || width
  const maxH = Number(url.searchParams.get('h'))
  const w = Math.min(width, maxW)
  url.searchParams.set('w', String(w))
  if (maxH) url.searchParams.set('h', String(Math.round((maxH * w) / maxW)))
  url.searchParams.set('auto', 'format')
  url.searchParams.set('q', '75')
  return url.href
}

export default function SanityImage(props: Omit<ImageProps, 'loader'>) {
  return <Image {...props} loader={sanityLoader} />
}
