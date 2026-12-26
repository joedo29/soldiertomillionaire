import { ImageResponse } from 'next/og'
import ToolIcon from '@/components/ToolIcons'
import { OgFrame, OgTitle, ogOptions } from './ogBrand'
import { tools } from './tools'

/** Link preview for a tool page, built from its lib/tools.ts entry so title, text and icon stay in sync. */
export { OG_SIZE, OG_CONTENT_TYPE } from './ogBrand'

/** Satori has no custom properties, so the icon needs real colours. */
const OG_TONE = { base: '#F9F5EE', accent: '#C9A84C', nodeFill: '#1A1F14' }

const DANGLING = /\s+(a|an|the|and|or|of|to|for|with|in|on|at|as|by|from)$/i

/** Trim to a whole word, then drop trailing punctuation and dangling articles. */
function truncate(text: string, max: number): string {
  if (text.length <= max) return text
  const cut = text.slice(0, max)
  const lastSpace = cut.lastIndexOf(' ')
  let out = lastSpace > 40 ? cut.slice(0, lastSpace) : cut
  out = out.replace(/[,;:—-]+$/, '')
  while (DANGLING.test(out)) out = out.replace(DANGLING, '')
  return `${out.replace(/[,;:—-]+$/, '')}…`
}

/** The tagline up to its first full stop or dash, so the card reads as a finished sentence. */
const firstThought = (text: string) => `${text.split(/\.\s| — /)[0].replace(/\.$/, '')}.`

export async function toolOgImage(href: string) {
  const tool = tools.find((t) => t.href === href)
  const title = tool?.title ?? 'Free Tools'
  return new ImageResponse(
    (
      <OgFrame
        footer="Free tool · No signup"
        width={800}
        right={
          <div style={{ position: 'absolute', right: 72, top: 205, width: 220, height: 220, borderRadius: 52, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(249,245,238,0.08)' }}>
            <ToolIcon name={tool?.icon ?? 'ledger'} size={128} tone={OG_TONE} strokeWidth={1.5} />
          </div>
        }
      >
        <OgTitle title={title} text={tool?.tagline ? truncate(firstThought(tool.tagline), 130) : undefined} size={76} />
      </OgFrame>
    ),
    await ogOptions(),
  )
}
