import type { ReactNode } from 'react'
import Link from 'next/link'

interface ToolShellProps {
  tag: string
  title: ReactNode
  intro: string
  children: ReactNode
}

export default function ToolShell({ tag, title, intro, children }: ToolShellProps) {
  return (
    <main className="tool-x">
      <header className="rx-hero tool-x-hero">
        <p className="rx-eyebrow">{tag}</p>
        <h1 className="rx-title">{title}</h1>
        <p className="rx-lead">{intro}</p>
      </header>

      {children}

      <nav className="tool-x-back">
        <Link href="/tools" className="rx-pill">All free tools</Link>
      </nav>
    </main>
  )
}
