export interface WebsiteInfo {
  name: string
  /** Shown above the name, so visitors know what kind of project it is. */
  kind: 'Client site' | 'My own project' | 'Concept'
  desc: string
  href: string
  /** A 1200 x 750 picture of the site in public/projects/. */
  image: string
}

// ADD A WEBSITE: copy one { ... } block, change the words, and put its picture in public/projects/.
// Apps are listed in lib/apps.ts. Both show up on /projects.
export const websites: WebsiteInfo[] = [
  {
    name: 'Dogtag Sites',
    kind: 'My own project',
    desc: 'My website service for veteran-owned businesses, with the plan, what it includes and a form to request a site.',
    href: 'https://dogtagsites.com',
    image: 'dogtag-sites.jpg',
  },
  {
    name: 'Corchos Hardwood Floors',
    kind: 'Client site',
    desc: 'A flooring contractor in Auburn, WA. I moved the business from a paid site builder to a custom site with a photo portfolio and contact form.',
    href: 'https://www.corchoshardwoodfloors.com',
    image: 'corchos.jpg',
  },
  {
    name: 'Hẹn Hò',
    kind: 'My own project',
    desc: 'A Vietnamese and English community for singles, with member accounts, profile photos and messaging.',
    href: 'https://henho.co',
    image: 'hen-ho.jpg',
  },
  {
    name: 'Olive & Valor',
    kind: 'Concept',
    desc: 'A Mediterranean grill in Colorado Springs, with an online menu, a military discount and catering information.',
    href: 'https://restaurant-business-rho.vercel.app/',
    image: 'olive-valor.jpg',
  },
]
