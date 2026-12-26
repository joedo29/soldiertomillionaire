import { readFile } from 'node:fs/promises'
import path from 'node:path'
import type { ReactNode } from 'react'
import { COIN_PATH } from '@/components/BrandMark'

/**
 * The shared look of every link preview: brand row on top, content in the middle, one gold line below.
 * Rendered by satori, so inline styles only and an explicit display on anything with several children.
 */
export const OG_SIZE = { width: 1200, height: 630 }
export const OG_CONTENT_TYPE = 'image/png'

export async function ogOptions() {
  const [bebas, medium, bold] = await Promise.all([
    readFile(path.join(process.cwd(), 'assets/fonts/BebasNeue-Regular.ttf')),
    readFile(path.join(process.cwd(), 'assets/fonts/DMSans-Medium.ttf')),
    readFile(path.join(process.cwd(), 'assets/fonts/DMSans-Bold.ttf')),
  ])
  return {
    ...OG_SIZE,
    fonts: [
      { name: 'Bebas Neue', data: bebas, weight: 400 as const },
      { name: 'DM Sans', data: medium, weight: 500 as const },
      { name: 'DM Sans', data: bold, weight: 700 as const },
    ],
  }
}

export function OgBrandRow() {
  return (
    <div style={{ display: 'flex', alignItems: 'center' }}>
      <svg width="62" height="62" viewBox="0 0 100 100"><path d={COIN_PATH} fill="#C9A84C" fillRule="evenodd" /></svg>
      <div style={{ display: 'flex', marginLeft: 18, fontFamily: 'Bebas Neue', fontSize: 46, letterSpacing: 1.5, color: '#fff' }}>
        SOLDIER<span style={{ color: '#C9A84C', margin: '0 11px' }}>TO</span>MILLIONAIRE
      </div>
    </div>
  )
}

export function OgFrame({ children, footer, right, width = 1056 }: { children: ReactNode; footer: string; right?: ReactNode; width?: number }) {
  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', background: '#1A1F14', color: '#fff', fontFamily: 'DM Sans', fontWeight: 500 }}>
      <div style={{ position: 'absolute', top: -330, right: -260, width: 900, height: 900, display: 'flex', background: 'radial-gradient(circle, rgba(201,168,76,0.34) 0%, rgba(201,168,76,0) 68%)' }} />
      <div style={{ position: 'absolute', bottom: -420, left: -300, width: 900, height: 900, display: 'flex', background: 'radial-gradient(circle, rgba(62,104,42,0.62) 0%, rgba(62,104,42,0) 68%)' }} />
      {right}
      <div style={{ position: 'relative', width, height: '100%', marginLeft: 72, padding: '58px 0 54px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <OgBrandRow />
        <div style={{ display: 'flex', flexDirection: 'column' }}>{children}</div>
        <div style={{ display: 'flex', fontSize: 27, fontWeight: 700, color: '#E8C86A' }}>{footer}</div>
      </div>
    </div>
  )
}

export function OgTitle({ title, text, size = 78 }: { title: string; text?: string; size?: number }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', fontSize: size, fontWeight: 700, lineHeight: 1.06, letterSpacing: -size * 0.03 }}>{title}</div>
      {text ? <div style={{ display: 'flex', fontSize: 31, lineHeight: 1.36, marginTop: 20, color: 'rgba(255,255,255,0.76)' }}>{text}</div> : null}
    </div>
  )
}
