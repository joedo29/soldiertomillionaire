import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { apps, appStatus, fanOf } from '@/lib/apps'
import { websites } from '@/lib/projects'
import FanIn from '@/components/FanIn'
import RevealGroup from '@/components/RevealGroup'

const URL = 'https://www.soldiertomillionaire.com/projects'
const title = 'Projects'
const description = 'Apps and websites built by Joe Do, a US Army soldier and software engineer.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: URL },
  openGraph: { title: 'Things I build', description, url: URL, siteName: 'Soldier to Millionaire', type: 'website' },
}

export default function ProjectsPage() {
  const [featured, ...others] = apps

  return (
    <main className="rx">
      <header className="rx-hero">
        <p className="rx-eyebrow">Projects</p>
        <h1 className="rx-title">Things I build.</h1>
        <p className="rx-lead">
          I’m a soldier and a software engineer. Building apps and websites is my hobby, and this is where I keep them.
        </p>
        <nav className="pj-jump" aria-label="On this page">
          <a href="#apps">Apps</a>
          <a href="#websites">Websites</a>
          <a href="#hire">Get a website</a>
        </nav>
      </header>

      <section className="pj-section" id="apps">
        <div className="pj-head">
          <h2>Apps</h2>
          <p>No accounts, ads or tracking. Everything you do in them stays on your device, except that Plant Muster sends a plant photo to be identified, after you agree.</p>
        </div>
        <Link href={`/apps/${featured.slug}`} className="pj-feature rx-army">
          <div className="pj-feature-copy">
            <Image className="ap-icon" src={`/apps/${featured.slug}/icon.png`} alt="" width={132} height={132} priority />
            <p className="rx-kicker">{appStatus(featured)}</p>
            <h3>{featured.name}</h3>
            <p>{featured.tagline}</p>
            <ul className="ap-facts">
              {[featured.audience, featured.devices, featured.price].map((fact) => <li key={fact}>{fact}</li>)}
            </ul>
            <span className="rx-pill rx-pill-gold">See the app</span>
          </div>
          <FanIn className="pj-phones" hidden>
            {fanOf(featured).map((s) => (
              <Image key={s.file} src={`/apps/${featured.slug}/${s.file}`} alt="" width={720} height={1564} sizes="240px" priority />
            ))}
          </FanIn>
        </Link>
        {others.length > 0 && (
          <RevealGroup as="ul" className="pj-list">
            {others.map((app) => (
              <li key={app.slug}>
                <Link href={`/apps/${app.slug}`}>
                  <Image src={`/apps/${app.slug}/icon.png`} alt="" width={72} height={72} />
                  <span className="pj-list-copy">
                    <strong>{app.name}</strong>
                    <span>{app.tagline}</span>
                    <small>{appStatus(app)} · {app.price}</small>
                  </span>
                  <span className="pj-view">View</span>
                </Link>
              </li>
            ))}
          </RevealGroup>
        )}
      </section>

      <section className="pj-section" id="websites">
        <div className="pj-head">
          <h2>Websites</h2>
          <p>Sites I designed and built. Each one opens in a new tab.</p>
        </div>
        <RevealGroup className="pj-sites">
          {websites.map((site) => (
            <a key={site.name} href={site.href} target="_blank" rel="noopener" className="pj-site">
              <Image src={`/projects/${site.image}`} alt={`The ${site.name} home page`} width={1200} height={750} sizes="(min-width: 820px) 560px, 92vw" />
              <div>
                <p className="pj-kind">{site.kind}</p>
                <h3>{site.name}</h3>
                <p>{site.desc}</p>
                <span className="rx-more">Visit the site</span>
              </div>
            </a>
          ))}
        </RevealGroup>
      </section>

      <section className="pj-section" id="hire">
        <div className="pj-hire rx-dark">
          <Image src="/projects/dogtag-sites.svg" alt="" width={96} height={96} unoptimized />
          <div>
            <p className="rx-kicker">Dogtag Sites</p>
            <h2>Need a website for your business?</h2>
            <p>
              Dogtag Sites is my website service for veteran-owned businesses. I design, build, host and maintain your
              site for a flat $50 a month.
            </p>
          </div>
          <a className="rx-pill" href="https://dogtagsites.com" target="_blank" rel="noopener">Visit Dogtag Sites</a>
        </div>
      </section>

      <section className="pj-money">
        <h2>Here for the money side?</h2>
        <p>My financial plan and calculators for service members have their own pages.</p>
        <div className="rx-links">
          <Link className="rx-pill" href="/strategy">Start here</Link>
          <Link className="rx-more" href="/tools">Free tools</Link>
        </div>
      </section>
    </main>
  )
}
