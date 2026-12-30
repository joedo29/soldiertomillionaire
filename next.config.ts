import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Blog and app link previews are drawn on the server, so their fonts and pictures must ship with them.
  outputFileTracingIncludes: {
    '/apps/*/opengraph-image': ['./public/apps/**/*', './assets/fonts/*'],
    '/blog/*/opengraph-image': ['./assets/fonts/*'],
  },
  images: {
    // Vercel's free plan counts every picture size it makes. Five widths cover phones to laptops;
    // Next.js offers 16 by default, and crawlers request them all.
    deviceSizes: [640, 1080, 1920],
    imageSizes: [256, 384],
  },
  async redirects() {
    return [
      {
        source: '/blog/how-i-hit-100k-army-salary',
        destination: '/blog/how-i-hit-100k-before-the-army',
        permanent: true,
      },
      // The tracker has one public address, /tracker. The old /finance URL and the raw
      // static file path both served the same page, which Google flagged as duplicates.
      // Apps and websites share one page. Each app keeps its own address, /apps/<slug>.
      { source: '/apps', destination: '/projects', permanent: true },
      // Short #13 says this address out loud.
      { source: '/terminal-leave', destination: '/tools/terminal-leave', permanent: true },
      { source: '/finance', destination: '/tracker', permanent: true },
      { source: '/finance-app', destination: '/tracker', permanent: true },
      { source: '/finance-app/index.html', destination: '/tracker', permanent: true },
    ]
  },
  async headers() {
    return [{ source: '/family', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }, { key: 'X-Frame-Options', value: 'DENY' }] }]
  },
  async rewrites() {
    return [
      // Finance tracker at /tracker (primary URL shown in nav)
      { source: '/tracker', destination: '/finance-app/index.html' },
      // The same page as a private, signed-in tracker that two people share (shared.js)
      { source: '/family', destination: '/finance-app/index.html' },
    ]
  },
}

export default nextConfig
