'use client'

import { useEffect, useRef } from 'react'

// Each direct child rises in once as it scrolls into view; neighbours in a row arrive a beat apart.
// Anything already on screen when the page loads stays put, and without JavaScript or with reduced
// motion everything is simply visible.
export default function RevealGroup({ as: Tag = 'div', className = '', children }: { as?: 'div' | 'ul'; className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement & HTMLUListElement>(null)

  useEffect(() => {
    const root = ref.current
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const items = Array.from(root.children) as HTMLElement[]
    // On screen at load: no entrance, but graphics inside (data-rv set) still play.
    items.forEach((el) => { el.dataset.rv = el.getBoundingClientRect().top > window.innerHeight ? 'wait' : 'now' })
    const waiting = items.filter((el) => el.dataset.rv === 'wait')

    const io = new IntersectionObserver(
      (entries) => {
        entries.filter((e) => e.isIntersecting).forEach((e, n) => {
          const el = e.target as HTMLElement
          el.style.setProperty('--rv-d', `${n * 110}ms`)
          el.dataset.rv = 'in'
          io.unobserve(el)
        })
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.15 },
    )
    waiting.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  return <Tag ref={ref} className={`rv ${className}`}>{children}</Tag>
}
