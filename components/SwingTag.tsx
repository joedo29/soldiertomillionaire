'use client'

import { useRef } from 'react'

// Wraps the hero dog tag. The outer element runs the CSS land-and-sway animation; the inner one
// takes a "nudge" swing (Web Animations API) when the pointer moves onto the tag (mouse) or when
// the tag is tapped (touch), swinging away from the side of the pointer or tap. Tapping the
// "Enlist" link just follows it. Skipped for reduced motion; never restarts mid-swing.
export default function SwingTag({ children }: { children: React.ReactNode }) {
  const kick = useRef<HTMLDivElement>(null)
  const running = useRef<Animation | null>(null)

  function swing(clientX: number) {
    const el = kick.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (running.current && running.current.playState === 'running') return
    const r = el.getBoundingClientRect()
    // Pivot is above the tag, so a negative angle moves the tag body right. Pointer on the left: push it right.
    const dir = clientX < r.left + r.width / 2 ? -1 : 1
    const a = 9 * dir
    running.current = el.animate(
      [
        { transform: 'rotate(0deg)' },
        { transform: `rotate(${a}deg)`, offset: 0.16 },
        { transform: `rotate(${-a * 0.62}deg)`, offset: 0.36 },
        { transform: `rotate(${a * 0.36}deg)`, offset: 0.54 },
        { transform: `rotate(${-a * 0.18}deg)`, offset: 0.72 },
        { transform: `rotate(${a * 0.07}deg)`, offset: 0.88 },
        { transform: 'rotate(0deg)' },
      ],
      { duration: 2200, easing: 'cubic-bezier(0.37, 0, 0.3, 1)' },
    )
  }

  // Mouse: nudge when the pointer arrives.
  function onPointerEnter(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType === 'mouse' || e.pointerType === 'pen') swing(e.clientX)
  }

  // Tap (or click): click only fires for a real tap, so scrolling across the tag does not trigger it.
  function onClick(e: React.MouseEvent<HTMLDivElement>) {
    if ((e.target as HTMLElement).closest('a, button')) return
    swing(e.clientX)
  }

  return (
    <div className="tag-swing">
      <div ref={kick} className="tag-kick" onPointerEnter={onPointerEnter} onClick={onClick}>
        {children}
      </div>
    </div>
  )
}
