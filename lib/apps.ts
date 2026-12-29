export interface AppInfo {
  /** The page address: /apps/<slug>. Its pictures go in public/apps/<slug>/. */
  slug: string
  name: string
  /** One sentence, shown on /projects, at the top of the app's page and in search results. */
  tagline: string
  audience: string
  devices: string
  price: string
  /** What the app does, one item per line. */
  features: string[]
  /** Pictures in public/apps/<slug>/, with a description for people who can't see them. */
  screenshots: { file: string; alt: string }[]
  /** Add this when the app is live. Until then the page says "Coming to the App Store". */
  appStoreUrl?: string
  /** A short line under the App Store button, such as what the next version adds. Remove it once it's out. */
  comingNext?: string
  /** When this app's privacy policy last changed. */
  policyDate: string
  /** What the app keeps on the device, to finish the sentence "The app saves ...". */
  saves: string
  /** Extra policy sections, for an app that asks for the camera, microphone, location and so on. */
  extraPrivacy?: { heading: string; text: string }[]
}

/** Shown on /projects. It changes by itself once the app has an appStoreUrl. */
export const appStatus = (app: AppInfo) => (app.appStoreUrl ? 'On the App Store' : 'Coming to the App Store')

/** The support address on every app page. */
export const SUPPORT_EMAIL = 'joedo0209@gmail.com'

// ADD AN APP
// 1. Copy one whole { ... } block below, paste it after the last one, and change the words.
// 2. Make the folder public/apps/<slug>/ with icon.png (512 x 512) and any screenshots.
// The /projects page, the app's own page and the sitemap pick it up automatically. The first app in this
// list gets the big tile on /projects, and its first three screenshots show there.
//
// The App Store asks for two links:
//   Support URL:         https://www.soldiertomillionaire.com/apps/<slug>
//   Privacy Policy URL:  https://www.soldiertomillionaire.com/apps/<slug>#privacy
//
// Every page's policy says the app collects no data and has no accounts, ads or tracking. If an app
// ever gets ads, analytics or accounts, change the policy in app/apps/[slug]/page.tsx for it first.
export const apps: AppInfo[] = [
  {
    slug: 'hello-pip',
    name: 'Hello Pip',
    tagline: 'A learning app for toddlers. Pip, a friendly shark in a red wagon, teaches animals, letters, colors, numbers and shapes, and reads short stories.',
    audience: 'Ages 2 to 3',
    devices: 'iPhone, iPad and Mac',
    price: 'Free',
    features: [
      '44 animals, the letters A to Z, the numbers 1 to 10, 10 colors and 10 shapes, each with its own short lesson',
      'Small games in every lesson: feed the animals, pop bubbles, match, count, paint and trace',
      'A new mix of games each time you open a lesson, and no timers, scores or losing',
      'Ten picture-book stories, such as The Three Bears. Pip reads them aloud, or you can read them together',
      'Pip says every word out loud, so your child doesn’t need to read',
      'An idea at the end of each lesson for something to do together away from the screen',
      'Works without the internet',
      'A grown-ups area, behind a multiplication question, where you can record the lessons and stories in your own voice',
    ],
    screenshots: [
      { file: 'v16-1.jpg', alt: 'The letters path, with A finished and B next' },
      { file: 'v16-2.jpg', alt: 'A page of The Three Bears, with the sentence Pip is reading highlighted' },
      { file: 'v16-3.jpg', alt: 'A game that matches an elephant, a duck and a lion to their shadows' },
      { file: 'v16-4.jpg', alt: 'A lesson showing an elephant while Pip says hello to it' },
      { file: 'v16-5.jpg', alt: 'The animals path, with a lion first and an elephant, a giraffe and a zebra after it' },
      { file: 'v16-6.jpg', alt: 'The colors path, with red finished and blue next' },
      { file: 'v16-7.jpg', alt: 'The numbers path, with one finished and two next' },
      { file: 'v16-8.jpg', alt: 'A lesson about the triangle and its three sides' },
      { file: 'v16-9.jpg', alt: 'The story bookshelf, with The Little Red Hen already read' },
    ],
    policyDate: 'December 28, 2026',
    saves: 'which lessons and stories are finished, a few settings, and any lessons or stories a parent chooses to record',
    extraPrivacy: [
      {
        heading: 'Microphone and voice',
        text: 'The app uses the microphone only when a parent taps to record in the grown-ups area. If a parent allows it, Pip can also speak with the Personal Voice they made in their device’s settings. Recordings and voices are never sent anywhere.',
      },
      {
        heading: 'Children',
        text: 'Hello Pip is made for young children. It collects no information from them or from their parents. Parents can erase recordings at any time in the grown-ups area.',
      },
    ],
  },
  {
    slug: 'pocket-qr',
    name: 'Pocket QR',
    tagline: 'Make QR code signs with your logo and colors, print them, and scan codes knowing where each link goes.',
    audience: 'For everyone',
    devices: 'iPhone',
    price: 'Free',
    features: [
      'Makes signs to print for Wi-Fi, menus, reviews and payments',
      'Has seven sign styles: Simple, Clean, Chalkboard, Elegant, Bold, Market and Party',
      'Prints a full page, a table card that folds to stand up, or a sheet of stickers',
      'Adds your business name, logo and colors',
      'Keeps every code and sign you make, so you can change it and print it again',
      'Makes codes for links, text, Wi-Fi and contact cards',
      'Scans QR codes and barcodes with the camera or from a picture',
      'Shows the full web address and asks before opening any link',
      'Warns you about some common tricks, like misspelled big-brand names and shortened links',
      'Keeps a searchable history, with favorites',
      'Has a home screen widget that opens the scanner',
    ],
    screenshots: [
      { file: 'v12-1.jpg', alt: 'A finished Wi-Fi sign in the Chalkboard style, with a café logo, ready to print' },
      { file: 'v12-2.jpg', alt: 'The sign form, with a live preview, colors and the row of sign styles' },
      { file: 'v12-3.jpg', alt: 'A menu sign in the Market style, laid out as a table card that folds in the middle' },
      { file: 'v12-4.jpg', alt: 'The Saved list, with signs and codes to open and change' },
      { file: 'v11-5.jpg', alt: 'The scanner pointed at a poster with a QR code' },
      { file: 'v11-6.jpg', alt: 'A warning on a link that hides where it really goes' },
      { file: 'v11-7.jpg', alt: 'The scan history, with favorites at the top' },
    ],
    appStoreUrl: 'https://apps.apple.com/app/id6851747167',
    comingNext: 'Six new sign styles and business names are coming in version 1.2.',
    policyDate: 'December 27, 2026',
    saves: 'your scan history, which scans are favorites, and the codes and signs you make, with their logos and colors. That includes any Wi-Fi passwords in them',
    extraPrivacy: [
      {
        heading: 'Camera and photos',
        text: 'The app uses the camera only to read codes. It doesn’t take or keep pictures. When you scan from a photo or add a logo, the app sees only the picture you pick. It adds a picture to your library only when you tap Save to Photos.',
      },
      {
        heading: 'Links and sharing',
        text: 'Links are checked on your phone, and nothing is looked up online. The check can’t catch every bad link. If you open a link, that website has its own privacy policy. If you share or print a code or sign, it goes only where you send it.',
      },
    ],
  },
  {
    slug: 'lights-out',
    name: 'Lights Out',
    tagline: 'Rain, wind, fans and other steady sounds to fall asleep to, and a focus timer for the daytime.',
    audience: 'For everyone',
    devices: 'iPhone',
    price: 'Free',
    features: [
      'Has 12 sounds: white, pink and brown noise, a fan, rain, ocean, stream, thunder, forest, wind, fire and a cafe',
      'Plays up to three sounds together, each with its own volume',
      'Comes with six mixes to start with, and lets you save and edit as many of your own as you like',
      'Fades the sound out after 15 to 90 minutes, or any time you pick',
      'Has 20, 45 and 90 minute naps that end with a soft chime',
      'Shows a dim gray clock on a black screen for your nightstand',
      'Times 25 minutes of focus and 5 minutes of break, with a mix playing if you want one. You can change the times',
      'Keeps playing with the screen off, with play and pause on the Lock Screen',
      'Works without the internet',
    ],
    screenshots: [
      { file: '1.jpg', alt: 'The player, with a volume slider for brown noise, rain and thunder and a sleep timer running' },
      { file: '2.jpg', alt: 'The Sounds screen, with three of three sounds picked: brown noise, rain and thunder' },
      { file: '3.jpg', alt: 'The list of mixes, with a saved mix at the top and the starter mixes below' },
      { file: '4.jpg', alt: 'Editing a mix, with its name, sounds and volumes' },
      { file: '5.jpg', alt: 'The sleep timer, with times from 15 to 90 minutes and one-tap naps' },
      { file: '6.jpg', alt: 'The Night Screen, a dim gray clock on a black background' },
      { file: '7.jpg', alt: 'The focus timer counting down in an orange ring' },
    ],
    policyDate: 'December 28, 2026',
    saves: 'the mixes you make, the last mix you played, your timers and settings, and how many focus rounds you finished today',
    extraPrivacy: [
      {
        heading: 'Notifications',
        text: 'The app asks to send notifications the first time you start a focus timer, so it can tell you when a round ends. Your iPhone sets these up itself, and nothing goes through a server. You can say no, or turn them off later in Settings.',
      },
      {
        heading: 'Sound and links',
        text: 'Every sound is already in the app, so nothing is streamed or downloaded. The app never uses the microphone. Sound Credits links to the pages where the recordings came from, and those websites have their own privacy policies.',
      },
    ],
  },
]
