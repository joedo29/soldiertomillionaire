import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { OgFrame, OgTitle, ogOptions } from './ogBrand'

export { OG_SIZE } from './ogBrand'

const picture = async (file: string) => {
  const type = file.endsWith('.png') ? 'png' : 'jpeg'
  return `data:image/${type};base64,${(await readFile(path.join(process.cwd(), 'public', file))).toString('base64')}`
}

/** Link preview for /projects and each app: words and icons on the left, phone screenshots on the right. */
export async function projectOgImage({ kicker, title, text, icon, shots }: { kicker: string; title: string; text: string; icon?: string; shots: string[] }) {
  const [iconSrc, ...shotSrc] = await Promise.all([icon ? picture(icon) : '', ...shots.map(picture)])
  return new ImageResponse(
    (
      <OgFrame
        footer={kicker}
        width={600}
        right={
          <div style={{ display: 'flex', position: 'absolute', right: 52, top: 60 }}>
            {shotSrc.map((src, i) => (
              <img key={i} src={src} alt="" width={226} height={491} style={{ borderRadius: 26, marginLeft: 18, marginTop: i % 2 ? 78 : 0 }} />
            ))}
          </div>
        }
      >
        {iconSrc ? <img src={iconSrc} alt="" width={104} height={104} style={{ borderRadius: 25, marginBottom: 22 }} /> : null}
        <OgTitle title={title} text={text} size={74} />
      </OgFrame>
    ),
    await ogOptions(),
  )
}
