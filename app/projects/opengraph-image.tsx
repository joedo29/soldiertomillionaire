import { projectOgImage, OG_SIZE } from '@/lib/projectOgCard'

export const size = OG_SIZE
export const contentType = 'image/png'
export const alt = 'Things I build: apps and websites by Joe Do'

export default function Image() {
  return projectOgImage({
    kicker: 'Joe Do',
    title: 'Things I build.',
    text: 'Apps and websites from a soldier and software engineer.',
    shots: ['apps/hello-pip/v16-1.jpg', 'apps/hello-pip/v16-2.jpg'],
  })
}
