// Soldier to Millionaire's own line icons. One drawing style for the whole site:
// 24px grid, 1.7px round strokes in the current text colour, and a single gold
// accent stroke per icon (the `.bi-accent` paths) so they read as a set.

export type BrandIconName =
  | 'systems'
  | 'service'
  | 'data'
  | 'wealth'
  | 'family'
  | 'freedom'
  | 'forward'
  | 'save'
  | 'tax'
  | 'index'
  | 'noCreep'
  | 'home'
  | 'hold'

const paths: Record<BrandIconName, { base: string[]; accent: string[] }> = {
  // A window with a code bracket: software, systems.
  systems: {
    base: ['M3.5 6.5a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z', 'M3.5 8.5h17'],
    accent: ['M10 12l-2.2 2.2L10 16.4', 'M14 12l2.2 2.2L14 16.4'],
  },
  // An open hand holding a heart: compassion and service.
  service: {
    base: ['M3 15.5h3.2l3.6 1.3a2 2 0 0 0 1.3 0l6.6-2.4a1.4 1.4 0 0 0-.9-2.6l-4.3 1.2', 'M3 20h3.4l6 1.6a2.4 2.4 0 0 0 1.7-.2l6.4-3.6', 'M6.2 14v7.6'],
    accent: ['M15 3.6c-.9-1-2.5-1-3.4 0-.9.9-.9 2.4 0 3.4L15 10.3l3.4-3.3c.9-1 .9-2.5 0-3.4-.9-1-2.5-1-3.4 0z'],
  },
  // Bars with a rising trend line: evidence and data.
  data: {
    base: ['M4 20.5h16', 'M6.5 20.5v-5', 'M11 20.5v-8', 'M15.5 20.5v-6', 'M20 20.5v-10'],
    accent: ['M5 11.5l5-4.5 4 2.5 5.5-6', 'M16.5 3.5h3v3'],
  },
  // A stack of coins: wealth.
  wealth: {
    base: ['M4 15.5c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5', 'M4 12v7.5C4 20.9 7.1 22 11 22s7-1.1 7-2.5V12', 'M4 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5-3.1-2.5-7-2.5S4 10.6 4 12z'],
    accent: ['M15.5 3.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7z', 'M15.5 5.6v2.8'],
  },
  // Two adults and a child: family.
  family: {
    base: ['M7 8.2a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8z', 'M16 8.2a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8z', 'M3 20.5v-4.5a4 4 0 0 1 6.5-3.1', 'M20 20.5v-4.5a4 4 0 0 0-6.5-3.1'],
    accent: ['M11.5 14.2a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6z', 'M8.8 20.5v-1.6a2.7 2.7 0 0 1 5.4 0v1.6'],
  },
  // A summit with a flag: freedom.
  freedom: {
    base: ['M2.5 20.5l7-11 4 6 2.5-3.5 5.5 8.5z', 'M9.5 9.5l1.6 2.6'],
    accent: ['M9.5 9.5V3', 'M9.5 3.4h5l-1.4 1.6 1.4 1.6h-5'],
  },
  // A star passed up from an open hand: paying it forward.
  forward: {
    base: ['M3 16.5h3.2l3.6 1.3a2 2 0 0 0 1.3 0l6.6-2.4a1.4 1.4 0 0 0-.9-2.6l-4.3 1.2', 'M3 21h3.4l6 1.6a2.4 2.4 0 0 0 1.7-.2l6.4-3.6', 'M6.2 15v7.6'],
    accent: ['M14 2.5l1.2 2.5 2.7.4-2 1.9.5 2.7-2.4-1.3-2.4 1.3.5-2.7-2-1.9 2.7-.4z'],
  },
  // Coin going into a jar: save aggressively.
  save: {
    base: ['M6 8.5h12', 'M7 8.5l-.8 10.2A2 2 0 0 0 8.2 21h7.6a2 2 0 0 0 2-2.3L17 8.5', 'M9.5 8.5V7a2.5 2.5 0 0 1 5 0v1.5'],
    accent: ['M12 11.5v6', 'M10 13.2c0-.8.9-1.2 2-1.2s2 .4 2 1.2-.9 1.1-2 1.3-2 .5-2 1.3.9 1.2 2 1.2 2-.4 2-1.2'],
  },
  // A columned building: tax-advantaged accounts.
  tax: {
    base: ['M3.5 9.5L12 4l8.5 5.5z', 'M3.5 20.5h17', 'M5.5 18v-6', 'M18.5 18v-6', 'M4.5 18h15'],
    accent: ['M10 12v6', 'M14 12v6'],
  },
  // A rising line on axes: index funds.
  index: {
    base: ['M3.5 3.5v17h17'],
    accent: ['M6.5 16l4-4.5 3 2.5 6-7', 'M16 7h3.5v3.5'],
  },
  // A capped arrow: no lifestyle inflation.
  noCreep: {
    base: ['M4 6.5h16'],
    accent: ['M12 20.5V10', 'M8.5 13.5L12 10l3.5 3.5'],
  },
  // A house with a check: pay off the home.
  home: {
    base: ['M3.5 11L12 4l8.5 7', 'M5.5 9.5v10a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-10'],
    accent: ['M9 14.8l2.1 2.1 4-4.2'],
  },
  // An anchor: hold, never sell.
  hold: {
    base: ['M12 7.5v14', 'M4.5 14a7.5 7.5 0 0 0 15 0', 'M8.5 11h7'],
    accent: ['M12 7.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4z'],
  },
}

export default function BrandIcon({ name, size = 28, className = '' }: { name: BrandIconName; size?: number; className?: string }) {
  const p = paths[name]
  return (
    <svg
      className={`brand-icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {p.base.map((d) => <path key={d} d={d} />)}
      {p.accent.map((d) => <path key={d} d={d} className="bi-accent" />)}
    </svg>
  )
}
