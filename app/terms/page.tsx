import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Terms of Service',
  description:
    'The terms for using Soldier to Millionaire: the website, its free tools, the email list, paid products, and the S2M Poster publishing tool.',
  alternates: { canonical: 'https://www.soldiertomillionaire.com/terms' },
}

const LAST_UPDATED = 'December 9, 2026'

export default function TermsPage() {
  return (
    <main>
      <div className="page-hero">
        <div className="section-tag gold">Terms</div>
        <h1>Terms of Service</h1>
        <p>The rules for using this site and its tools. Last updated {LAST_UPDATED}.</p>
      </div>

      <section className="prose-section">
        <div className="container-prose prose">
          <p>
            Soldier to Millionaire (soldiertomillionaire.com) is run by Joe Do. These terms cover
            the website, its free tools, the email list, the paid Military Wealth Path report,
            coaching sessions, and S2M Poster, the tool I use to publish my own videos to social
            media. By using any of them, you agree to these terms. If something here is unclear,{' '}
            <Link href="/contact">send me a message</Link>.
          </p>

          <h2>Education, not financial advice</h2>
          <p>
            Everything on this site, including blog posts, calculators, the Military Wealth Path
            report, videos and coaching sessions, is general education based on my own experience.
            I am not a licensed financial advisor, tax professional, attorney, or VA-accredited
            representative. Nothing here is a recommendation to buy or sell any investment.
          </p>
          <p>
            Your situation is different from mine. Check important decisions about the TSP,
            retirement, VA claims, taxes, or loans with your finance office, a VA-accredited
            representative, or a licensed professional before you act on them.
          </p>

          <h2>The calculators and tools</h2>
          <p>
            The calculators give estimates based on the numbers you enter and on rules and rates I
            keep up to date as best I can. Pay tables, VA rates, promotion point rules and tax
            limits change, and I can make mistakes. Use the results as a starting point and confirm
            them with official sources such as DFAS, the VA, HRC, or your unit before relying on
            them.
          </p>
          <p>
            The tools are free for personal use. Please don&apos;t copy them, resell them, or
            present them as your own.
          </p>

          <h2>Email list</h2>
          <p>
            If you sign up, I&apos;ll send you what you asked for plus new posts and occasional
            updates. You can unsubscribe at any time with the link in any email. The{' '}
            <Link href="/privacy">Privacy Policy</Link> explains what I collect and how it&apos;s
            handled.
          </p>

          <h2>Paid report and coaching</h2>
          <p>
            The Military Wealth Path report is a digital product paid through Square. Coaching
            sessions are booked through Cal.com. If you have a problem with a purchase or a
            session, <Link href="/contact">contact me</Link> and I&apos;ll work it out with you,
            including a refund when something didn&apos;t deliver what it promised.
          </p>

          <h2>S2M Poster</h2>
          <p>
            S2M Poster is a tool I built and run myself to publish Soldier to Millionaire videos to
            my own Facebook Page, Instagram, YouTube, and TikTok accounts. It is not offered to the
            public and does not let anyone else sign in.
          </p>
          <ul>
            <li>
              It only connects accounts I own, using the official sign-in and posting APIs of each
              platform, and only with the permissions needed to publish and check my own videos.
            </li>
            <li>
              It posts only content I created and chose to publish, with captions I wrote or
              approved.
            </li>
            <li>
              Access tokens are stored privately on my own computer and as encrypted secrets in my
              own cloud accounts. They are not shared or sold.
            </li>
            <li>
              Each platform&apos;s own terms and community guidelines also apply to anything posted
              there, including{' '}
              <a href="https://www.tiktok.com/legal/terms-of-service" target="_blank" rel="noopener noreferrer">
                TikTok&apos;s Terms of Service
              </a>
              ,{' '}
              <a href="https://www.youtube.com/t/terms" target="_blank" rel="noopener noreferrer">
                YouTube&apos;s Terms of Service
              </a>{' '}
              and{' '}
              <a href="https://www.facebook.com/terms.php" target="_blank" rel="noopener noreferrer">
                Meta&apos;s Terms
              </a>
              .
            </li>
          </ul>

          <h2>Content on this site</h2>
          <p>
            The writing, videos, images, and tools on this site belong to me unless noted
            otherwise. You&apos;re welcome to share links and short quotes with credit. Please ask
            before republishing whole posts or videos.
          </p>

          <h2>Testimonials and results</h2>
          <p>
            Testimonials come from real service members and are shared with their permission.
            My own numbers, such as my net worth and mortgage payoff, are real but personal.
            Your results will depend on your pay, expenses, timing, and the markets.
          </p>

          <h2>Outside links</h2>
          <p>
            Links to other sites, including Amazon affiliate links and government websites, are
            provided for convenience. I don&apos;t control those sites and am not responsible for
            their content or policies.
          </p>

          <h2>No warranty and limits of liability</h2>
          <p>
            The site and tools are provided as they are, without guarantees that they are
            error-free or always available. To the extent the law allows, I am not liable for
            losses that come from using or relying on the site, its tools, or its content. Nothing
            in these terms limits any rights you have that the law doesn&apos;t allow me to limit.
          </p>

          <h2>Not an official military site</h2>
          <p>
            Soldier to Millionaire is a personal project. It is not affiliated with or endorsed by
            the U.S. Army, the Department of Defense, or the Department of Veterans Affairs.
          </p>

          <h2>Changes to these terms</h2>
          <p>
            If I change these terms, I&apos;ll update this page and the date at the top. Using the
            site after a change means you accept the updated terms. These terms are governed by the
            laws of the State of Colorado.
          </p>

          <h2>Contact</h2>
          <p>
            Questions about these terms? <Link href="/contact">Send me a message</Link>.
          </p>
        </div>
      </section>
    </main>
  )
}
