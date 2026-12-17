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
  | 'pension'
  | 'globe'
  | 'key'
  | 'cash'
  | 'shield'
  | 'legal'
  | 'cap'
  | 'book'
  | 'school'
  | 'heart'
  | 'medical'
  | 'medal'
  | 'calendar'
  | 'chat'
  | 'search'
  | 'pen'
  | 'target'
  | 'compass'
  | 'check'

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
  // A document with a seal: pension.
  pension: {
    base: ['M7 3.5h7l4 4V20a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1z', 'M14 3.5v4h4', 'M9 11h6', 'M9 14h3'],
    accent: ['M15.5 15.2a2 2 0 1 1 0 4 2 2 0 0 1 0-4z'],
  },
  // A globe: deployment overseas.
  globe: {
    base: ['M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17z', 'M3.5 12h17'],
    accent: ['M12 3.5c2.4 2.3 3.6 5.1 3.6 8.5s-1.2 6.2-3.6 8.5c-2.4-2.3-3.6-5.1-3.6-8.5s1.2-6.2 3.6-8.5z'],
  },
  // A house key: the VA loan, buying a home.
  key: {
    base: ['M8 10.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9z', 'M11.2 11.8L20 3'],
    accent: ['M16.5 6.5l2.5 2.5', 'M14 9l1.8 1.8'],
  },
  // A banknote: allowances, cash.
  cash: {
    base: ['M4.5 6.5h15A1.5 1.5 0 0 1 21 8v8a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 16V8a1.5 1.5 0 0 1 1.5-1.5z', 'M6.5 10v4', 'M17.5 10v4'],
    accent: ['M12 9.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z'],
  },
  // A shield with a check: protection.
  shield: {
    base: ['M12 3l7.5 3v5.5c0 4.6-3.2 8.3-7.5 9.5-4.3-1.2-7.5-4.9-7.5-9.5V6z'],
    accent: ['M8.8 12.2l2.2 2.2 4.2-4.4'],
  },
  // Scales: legal protection (SCRA).
  legal: {
    base: ['M12 4v16', 'M8 20.5h8', 'M5 7h14'],
    accent: ['M5 7l-2.5 6a2.5 2.5 0 0 0 5 0z', 'M19 7l-2.5 6a2.5 2.5 0 0 0 5 0z'],
  },
  // A graduation cap: education.
  cap: {
    base: ['M2.5 9.5L12 5l9.5 4.5L12 14z', 'M6.5 11.6v4.1c0 1.5 2.5 2.8 5.5 2.8s5.5-1.3 5.5-2.8v-4.1'],
    accent: ['M21.5 9.5V15'],
  },
  // An open book with a bookmark: tuition, learning.
  book: {
    base: ['M12 6.5c-1.8-1.3-4.3-2-7.5-2v13c3.2 0 5.7.7 7.5 2', 'M12 6.5c1.8-1.3 4.3-2 7.5-2v13c-3.2 0-5.7.7-7.5 2', 'M12 6.5v13'],
    accent: ['M15.5 5v5l1.5-1.1 1.5 1.1V4.6'],
  },
  // A schoolhouse with a flag: the GI Bill.
  school: {
    base: ['M4 20.5h16', 'M5.5 20.5v-8h13v8', 'M10 20.5v-4h4v4', 'M5.5 12.5L12 8l6.5 4.5'],
    accent: ['M12 8V3', 'M12 3.3h4l-1.2 1.4 1.2 1.4h-4'],
  },
  // A heart with a pulse line: care, life insurance.
  heart: {
    base: ['M12 20s-7.5-4.4-7.5-10A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10z'],
    accent: ['M6.5 12.5h3l1.5-2.5 2 4.5 1.5-2h3'],
  },
  // A medical cross: health insurance.
  medical: {
    base: ['M5.5 4.5h13a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1v-13a1 1 0 0 1 1-1z'],
    accent: ['M12 8.5v7', 'M8.5 12h7'],
  },
  // A medal on a ribbon: service.
  medal: {
    base: ['M8 3.5l2.5 6', 'M16 3.5l-2.5 6', 'M8 3.5h8', 'M12 9.5a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11z'],
    accent: ['M12 12.4l.8 1.6 1.8.3-1.3 1.2.3 1.8-1.6-.8-1.6.8.3-1.8-1.3-1.2 1.8-.3z'],
  },
  // A calendar with a check: book a session.
  calendar: {
    base: ['M5 5.5h14a1.5 1.5 0 0 1 1.5 1.5v12a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19V7A1.5 1.5 0 0 1 5 5.5z', 'M3.5 10h17', 'M8 3.5v4', 'M16 3.5v4'],
    accent: ['M9 15l2 2 4-4'],
  },
  // A speech bubble: comments, conversation.
  chat: {
    base: ['M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-4.5 3.8V16H6a2 2 0 0 1-2-2z'],
    accent: ['M8 10h.5', 'M11.75 10h.5', 'M15.5 10h.5'],
  },
  // A magnifier: search.
  search: {
    base: ['M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13z'],
    accent: ['M15.5 15.5l5 5'],
  },
  // A pen on a line: writing.
  pen: {
    base: ['M4 20l1-4.2L15.5 5.3a2 2 0 0 1 2.8 0l.4.4a2 2 0 0 1 0 2.8L8.2 19z'],
    accent: ['M13 20.5h7'],
  },
  // A target with an arrow: a plan built for you.
  target: {
    base: ['M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17z', 'M12 7.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9z'],
    accent: ['M12 12l6.5-6.5', 'M15.8 5.2h3v3'],
  },
  // A compass: direction.
  compass: {
    base: ['M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17z'],
    accent: ['M15.5 8.5l-2 5-5 2 2-5z'],
  },
  // A check mark.
  check: {
    base: [],
    accent: ['M5 12.5l4.5 4.5L19 7.5'],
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
