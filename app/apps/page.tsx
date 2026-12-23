import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { apps } from '@/lib/apps'
import RevealGroup from '@/components/RevealGroup'

export const metadata: Metadata = {
  title: 'Apps',
  description: 'iPhone apps built by Joe Do. They collect no personal data, need no account, and keep everything on your device.',
  alternates: { canonical: 'https://www.soldiertomillionaire.com/apps' },
}

const themes = ['army', 'dark', 'cream']

export default function AppsPage() {
  return (
    <main className="rx">
      <header className="rx-hero">
        <p className="rx-eyebrow">Apps</p>
        <h1 className="rx-title">Apps I build.</h1>
        <p className="rx-lead">
          They collect no personal data and need no account. Everything you do in them stays on your device.
        </p>
      </header>

      <RevealGroup className="rx-stack">
        {apps.map((app, i) => (
          <Link
            key={app.slug}
            href={`/apps/${app.slug}`}
            className={`rx-tile rx-${themes[i % themes.length]} ap-tile${i === 0 && apps.length % 2 ? ' rx-wide' : ''}`}
          >
            <Image className="ap-icon" src={`/apps/${app.slug}/icon.png`} alt="" width={132} height={132} />
            <div className="rx-copy">
              <p className="rx-kicker">{app.audience}</p>
              <h2>{app.name}</h2>
              <p>{app.tagline}</p>
              <div className="rx-links">
                <span className="rx-pill rx-pill-gold">See the app</span>
              </div>
            </div>
          </Link>
        ))}
      </RevealGroup>
    </main>
  )
}
