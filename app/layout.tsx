import type { Metadata } from 'next'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import WhatsAppButton from '@/components/WhatsAppButton'
import { Analytics } from '@vercel/analytics/next'
import GoogleAnalytics from '@/components/GoogleAnalytics'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL('https://www.soldiertomillionaire.com'),
  title: {
    default: 'Soldier to Millionaire — Financial Freedom for Those Who Serve',
    template: '%s | Soldier to Millionaire',
  },
  description:
    'A US Army soldier who went from broke to $750K net worth. Free finance tracker, military benefits guide, investment strategy, and 1-on-1 coaching for soldiers.',
  keywords: [
    'military personal finance', 'soldier financial freedom', 'TSP investing',
    'military millionaire', 'how to save money in the army', 'VA loan',
    'military benefits', 'Roth IRA combat zone', 'army financial coaching',
  ],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://www.soldiertomillionaire.com',
    siteName: 'Soldier to Millionaire',
    title: 'Soldier to Millionaire — Financial Freedom for Those Who Serve',
    description: 'From $0 to $750K on an Army salary. I\'ll show you exactly how.',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Joe Do — US Army soldier and founder of Soldier to Millionaire',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    // No `images` here on purpose. Hardcoding one overrides every route's
    // generated opengraph-image on Twitter/X, so posts and tools would share
    // the same generic card. Routes without a generated image still fall back
    // to the openGraph image above.
  },
  robots: { index: true, follow: true },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Nav />
        {children}
        <Footer />
        <WhatsAppButton />
        <Analytics />
        <GoogleAnalytics />
      </body>
    </html>
  )
}
