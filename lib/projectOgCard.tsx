import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import path from 'node:path'

export const OG_SIZE = { width: 1200, height: 630 }

const picture = async (file: string) => {
  const type = file.endsWith('.png') ? 'png' : 'jpeg'
  return `data:image/${type};base64,${(await readFile(path.join(process.cwd(), 'public', file))).toString('base64')}`
}

/** Link preview for /projects and each app: words and icons on the left, phone screenshots on the right. */
export async function projectOgImage({ kicker, title, text, icon, shots }: { kicker: string; title: string; text: string; icon?: string; shots: string[] }) {
  const [iconSrc, ...shotSrc] = await Promise.all([icon ? picture(icon) : '', ...shots.map(picture)])
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: 'linear-gradient(150deg, #3D6429, #2D4A1E)', color: '#fff', fontFamily: 'sans-serif' }}>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', width: 640, paddingLeft: 72 }}>
          {iconSrc && <img src={iconSrc} alt="" width={128} height={128} style={{ borderRadius: 30, marginBottom: 30 }} />}
          <div style={{ display: 'flex', color: '#E8C86A', fontSize: 24, fontWeight: 700, marginBottom: 10 }}>{kicker}</div>
          <div style={{ display: 'flex', fontSize: 74, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>{title}</div>
          <div style={{ display: 'flex', fontSize: 27, lineHeight: 1.4, marginTop: 18, color: 'rgba(255,255,255,0.82)' }}>{text}</div>
          <div style={{ display: 'flex', fontSize: 21, marginTop: 30, color: 'rgba(255,255,255,0.65)' }}>soldiertomillionaire.com</div>
        </div>
        <div style={{ display: 'flex', position: 'absolute', right: 52, top: 60 }}>
          {shotSrc.map((src, i) => (
            <img key={i} src={src} alt="" width={226} height={491} style={{ borderRadius: 26, marginLeft: 18, marginTop: i % 2 ? 78 : 0 }} />
          ))}
        </div>
      </div>
    ),
    OG_SIZE,
  )
}
