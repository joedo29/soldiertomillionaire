'use client'

import { useEffect, useRef, useState } from 'react'

// Adds "is-in" once the screenshots inside scroll into view; the CSS then fans them out
// (.ap-stage on an app's page, .pj-phones on /projects).
export default function FanIn({ className, children, hidden }: { className: string; children: React.ReactNode; hidden?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    if (!ref.current) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setShown(true); io.disconnect() }
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.15 })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [])

  return <div ref={ref} className={`${className}${shown ? ' is-in' : ''}`} aria-hidden={hidden || undefined}>{children}</div>
}
