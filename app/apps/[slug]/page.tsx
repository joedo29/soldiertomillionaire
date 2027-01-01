import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import AppScreens from '@/components/AppScreens'
import { apps, appStatus, SUPPORT_EMAIL } from '@/lib/apps'

type Props = { params: Promise<{ slug: string }> }

export const generateStaticParams = () => apps.map(({ slug }) => ({ slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const app = apps.find((a) => a.slug === slug)
  if (!app) return {}
  const url = `https://www.soldiertomillionaire.com/apps/${slug}`
  return {
    title: app.name,
    description: app.tagline,
    alternates: { canonical: url },
    openGraph: { title: app.name, description: app.tagline, url, siteName: 'Soldier to Millionaire', type: 'website' },
  }
}

export default async function AppPage({ params }: Props) {
  const { slug } = await params
  const app = apps.find((a) => a.slug === slug)
  if (!app) notFound()
  const email = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(app.name)}`

  const details = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: app.name,
    description: app.tagline,
    url: `https://www.soldiertomillionaire.com/apps/${slug}`,
    image: `https://www.soldiertomillionaire.com/apps/${slug}/icon.png`,
    operatingSystem: 'iOS',
    availableOnDevice: app.devices,
    author: { '@type': 'Person', name: 'Joe Do' },
    offers: { '@type': 'Offer', price: app.price === 'Free' ? '0' : app.price.replace(/[^0-9.]/g, ''), priceCurrency: 'USD' },
    ...(app.appStoreUrl && { installUrl: app.appStoreUrl }),
  }

  return (
    <main className="rx">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(details) }} />
      <header className="ap-hero rx-army">
        <Link className="ap-back" href="/projects#apps">All projects</Link>
        <Image className="ap-icon" src={`/apps/${slug}/icon.png`} alt={`${app.name} icon`} width={132} height={132} priority />
        <h1>{app.name}</h1>
        <p className="ap-tagline">{app.tagline}</p>
        <ul className="ap-facts">
          {[app.audience, app.devices, app.price].map((fact) => <li key={fact}>{fact}</li>)}
        </ul>
        {app.appStoreUrl
          ? <a className="rx-pill rx-pill-gold" href={app.appStoreUrl}>Get it on the App Store</a>
          : <p className="ap-soon">{appStatus(app)}</p>}
        {app.comingNext && <p className="ap-soon ap-next">{app.comingNext}</p>}
        <nav className="ap-jump" aria-label="On this page">
          <a href="#support">Support</a>
          <a href="#privacy">Privacy policy</a>
        </nav>
      </header>

      {app.screenshots.length > 0 && <AppScreens name={app.name} slug={slug} screenshots={app.screenshots} front={app.front} />}

      {app.features.length > 0 && (
        <section className="ap-section">
          <h2>What it does</h2>
          <ul className="ap-features">
            {app.features.map((feature) => <li key={feature}>{feature}</li>)}
          </ul>
        </section>
      )}

      {app.goodToKnow && (
        <section className="ap-section">
          <h2>Good to know</h2>
          <div className="prose" style={{ marginTop: 12 }}>{app.goodToKnow.map((text) => <p key={text}>{text}</p>)}</div>
        </section>
      )}

      <section className="ap-section" id="support">
        <div className="ap-support">
          <h2>Support</h2>
          <p>Have a question, or did something go wrong? Email me and tell me which device you use.</p>
          <a className="rx-pill rx-pill-gold" href={email}>{SUPPORT_EMAIL}</a>
        </div>
      </section>

      <section className="ap-section ap-policy" id="privacy">
        <h2>Privacy policy</h2>
        <div className="prose">
          <p>For the {app.name} app. Last updated {app.policyDate}.</p>
          {app.ownPolicy ? (
            <>
              <p className="ap-short"><strong>{app.ownPolicy.short}</strong></p>
              {app.ownPolicy.sections.map((s) => (
                <div key={s.heading}>
                  <h3>{s.heading}</h3>
                  <p>{s.text}</p>
                  {s.list && (
                    <ul>
                      {s.list.map((item) => (
                        <li key={item.text}>
                          {item.name && <><strong>{item.name}</strong>, </>}
                          {item.text}
                          {item.href && <>{' '}<a href={item.href}>{item.link}</a>.</>}
                        </li>
                      ))}
                    </ul>
                  )}
                  {s.after && <p>{s.after}</p>}
                </div>
              ))}
            </>
          ) : (
            <>
              <p className="ap-short">
                <strong>
                  {app.name} collects no personal data. It has no accounts, and everything you do in it stays on your device.
                </strong>
              </p>

              <h3>What stays on your device</h3>
              <p>
                The app saves {app.saves}. This is stored only on your device, and I can’t see it. If you back up your
                device, Apple may include the app’s data in your own backup.
              </p>

              <h3>Accounts, ads and tracking</h3>
              <p>
                There is nothing to sign up for or sign in to. The app contains no ads, analytics or tracking tools, and I
                don’t share or sell any information, because the app never gives me any.
              </p>

              {app.extraPrivacy?.map((s) => (
                <div key={s.heading}>
                  <h3>{s.heading}</h3>
                  <p>{s.text}</p>
                </div>
              ))}

              <h3>Deleting your data</h3>
              <p>Deleting the app from your device removes everything it saved there.</p>
            </>
          )}

          <h3>If you email me</h3>
          <p>I’ll have your email address and what you wrote. I use them only to reply to you.</p>

          <h3>This website</h3>
          <p>
            This page is on soldiertomillionaire.com, which uses analytics and cookies. They are separate from the app,
            and <Link href="/privacy">the website’s privacy policy</Link> covers them.
          </p>

          <h3>Changes and contact</h3>
          <p>
            If this policy changes, I’ll update this page and its date. Questions go to{' '}
            <a href={email}>{SUPPORT_EMAIL}</a>.
          </p>
        </div>
      </section>
    </main>
  )
}
