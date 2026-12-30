'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import type { AppInfo } from '@/lib/apps'

// The screenshots on an app's page, the same way as on dogtagsites.com/apps: three fan out as they
// scroll into view, and the rest sit in a row. In the row, a screen lifts under the mouse, or when it
// is nearest the middle on a phone. With reduced motion everything is simply in place.
type Props = Pick<AppInfo, 'name' | 'slug' | 'screenshots' | 'front'>

export default function AppScreens({ name, slug, screenshots, front }: Props) {
  const stage = useRef<HTMLDivElement>(null)
  const rail = useRef<HTMLUListElement>(null)
  const [shown, setShown] = useState(false)
  const [focus, setFocus] = useState(-1)
  const [ends, setEnds] = useState({ start: true, end: false })

  // Left, middle and right. Without a choice, the first screenshot stands in the middle.
  const files = front ?? [1, 0, 2].map((i) => screenshots[i]?.file)
  const fan = files.flatMap((file) => screenshots.filter((s) => s.file === file))
  const fanned = fan.length === 3
  const rest = fanned ? screenshots.filter((s) => !fan.includes(s)) : screenshots

  useEffect(() => {
    if (!stage.current) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setShown(true); io.disconnect() }
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.15 })
    io.observe(stage.current)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const el = rail.current
    if (!el) return
    const touch = window.matchMedia('(hover: none)')
    let frame = 0
    const update = () => {
      frame = 0
      setEnds({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 })
      if (!touch.matches) return setFocus(-1)
      const middle = el.getBoundingClientRect().left + el.clientWidth / 2
      const away = Array.from(el.children, (li) => {
        const r = li.getBoundingClientRect()
        return Math.abs(r.left + r.width / 2 - middle)
      })
      setFocus(away.indexOf(Math.min(...away)))
    }
    const later = () => { frame ||= requestAnimationFrame(update) }
    update()
    el.addEventListener('scroll', later, { passive: true })
    window.addEventListener('resize', later)
    return () => {
      el.removeEventListener('scroll', later)
      window.removeEventListener('resize', later)
      cancelAnimationFrame(frame)
    }
  }, [])

  const page = (dir: 1 | -1) => {
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    rail.current?.scrollBy({ left: dir * rail.current.clientWidth * 0.7, behavior: smooth ? 'smooth' : 'auto' })
  }

  return (
    <>
      {fanned && (
        <div ref={stage} className={`ap-stage${shown ? ' is-in' : ''}`}>
          {fan.map((s) => (
            <Image key={s.file} src={`/apps/${slug}/${s.file}`} alt={s.alt} width={720} height={1564} sizes="(min-width: 700px) 290px, 42vw" priority />
          ))}
        </div>
      )}
      {rest.length > 0 && (
        <section className="ap-more" aria-label={fanned ? `More ${name} screens` : `${name} screens`}>
          <div className="ap-more-head">
            <h2>{fanned ? 'More screens' : 'Screens'}</h2>
            <div className="ap-more-btns" hidden={ends.start && ends.end}>
              <button type="button" onClick={() => page(-1)} disabled={ends.start} aria-label="Previous screens">
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
              <button type="button" onClick={() => page(1)} disabled={ends.end} aria-label="Next screens">
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
            </div>
          </div>
          <ul ref={rail} className="ap-rail" tabIndex={0} aria-label={`${name} screenshots`}>
            {rest.map((s, i) => (
              <li key={s.file} className={i === focus ? 'is-focus' : undefined}>
                <Image src={`/apps/${slug}/${s.file}`} alt={s.alt} width={720} height={1564} sizes="(min-width: 500px) 240px, 48vw" />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
