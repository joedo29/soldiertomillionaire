'use client'

import { useEffect, useRef, useState } from 'react'

export type TimelineItem = {
  when: string // big label: a year, an age or a place
  tag: string // small context line
  title: string
  body: string
  stat?: number // milestone dollar figure, counted up when it scrolls into view
  highlight?: boolean
}

const fmt = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`

function CountUp({ to, run }: { to: number; run: boolean }) {
  const [value, setValue] = useState(to)
  const started = useRef(false)
  useEffect(() => {
    if (!run || started.current) return
    started.current = true
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const start = performance.now()
    const dur = 1400
    let raf = 0
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / dur)
      setValue(to * (1 - Math.pow(1 - k, 3)))
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    setValue(0)
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [run, to])
  return <span className="jt-stat">{fmt(value)}</span>
}

// Scroll-driven timeline: a gold line fills as you read, the item at the center of the screen is in
// focus, items ease in as they arrive, and on desktop a pinned panel shows the current chapter.
// Without JavaScript, or with reduced motion, everything is simply visible.
export default function Timeline({ items, theme = 'dark' }: { items: TimelineItem[]; theme?: 'dark' | 'light' }) {
  const listRef = useRef<HTMLOListElement>(null)
  const [enhanced, setEnhanced] = useState(false)
  const [active, setActive] = useState(0)
  const [seen, setSeen] = useState<boolean[]>(() => items.map(() => false))

  useEffect(() => {
    const list = listRef.current
    if (!list) return
    setEnhanced(true)
    const els = Array.from(list.querySelectorAll<HTMLElement>('[data-i]'))

    // Reveal each item once, as it enters the lower part of the viewport.
    const reveal = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return
          const i = Number((e.target as HTMLElement).dataset.i)
          setSeen((s) => (s[i] ? s : s.map((v, j) => (j === i ? true : v))))
          reveal.unobserve(e.target)
        })
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.15 },
    )
    els.forEach((el) => reveal.observe(el))

    // Fill the line and pick the item nearest the middle of the screen.
    let raf = 0
    const update = () => {
      raf = 0
      const rect = list.getBoundingClientRect()
      const mid = window.innerHeight * 0.5
      const p = Math.min(1, Math.max(0, (mid - rect.top) / rect.height))
      list.style.setProperty('--jt-p', p.toFixed(4))
      let best = 0
      let bestDist = Infinity
      els.forEach((el, i) => {
        const r = el.getBoundingClientRect()
        const d = Math.abs(r.top + Math.min(r.height, 160) / 2 - mid)
        if (d < bestDist) { bestDist = d; best = i }
      })
      setActive(best)
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      reveal.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  const current = items[active]

  return (
    <div className={`jt ${theme === 'light' ? 'jt-light' : ''} ${enhanced ? 'jt-js' : ''}`}>
      <aside className="jt-pin" aria-hidden="true">
        <div className="jt-pin-inner">
          <span className="jt-count">{String(active + 1).padStart(2, '0')} <i>/ {String(items.length).padStart(2, '0')}</i></span>
          <span key={active} className={`jt-big${current.when.length > 5 ? ' jt-big-long' : ''}`}>{current.when}</span>
          <span key={`t${active}`} className="jt-pin-tag">{current.tag}</span>
          <span className="jt-dots">
            {items.map((_, i) => <i key={i} className={i <= active ? 'on' : undefined} />)}
          </span>
        </div>
      </aside>

      <ol className="jt-list" ref={listRef}>
        {items.map((t, i) => (
          <li
            key={`${t.when}-${t.title}`}
            data-i={i}
            className={['jt-item', seen[i] ? 'is-seen' : '', i === active ? 'is-active' : '', t.highlight ? 'is-highlight' : ''].join(' ')}
          >
            <span className="jt-node" aria-hidden="true" />
            <p className="jt-when">
              <b>{t.when}</b> <span>{t.tag}</span>
            </p>
            {t.stat ? <CountUp to={t.stat} run={seen[i]} /> : null}
            <h3>{t.title}</h3>
            <p className="jt-body">{t.body}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}
