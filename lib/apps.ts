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
  /** Limits and warnings, one paragraph each, under what it does. */
  goodToKnow?: string[]
  /** Pictures in public/apps/<slug>/, with a description for people who can't see them. */
  screenshots: { file: string; alt: string }[]
  /** The three that fan out at the top of the app's page: left, middle and right. Without it, the first three. */
  front?: [string, string, string]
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
  /** For an app that sends something off the device. It replaces the usual policy, which says nothing leaves. */
  ownPolicy?: { short: string; sections: { heading: string; text: string; list?: { name?: string; text: string; href?: string; link?: string }[]; after?: string }[] }
}

/** The screenshots that fan out: left, middle and right. Without a choice, the first one stands in the middle. */
export const fanOf = ({ screenshots, front }: Pick<AppInfo, 'screenshots' | 'front'>) =>
  (front ?? [1, 0, 2].map((i) => screenshots[i]?.file)).flatMap((file) => screenshots.filter((s) => s.file === file))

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
// An app that sends anything off the device needs its own policy in ownPolicy. Name it on /projects too,
// where a line says that nothing leaves the device.
export const apps: AppInfo[] = [
  {
    slug: 'hello-pip',
    name: 'Hello Pip',
    tagline: 'A learning app for toddlers. Pip, a friendly shark in a red wagon, teaches animals, letters, colors, numbers and shapes, and reads short stories.',
    audience: 'Ages 2 to 3',
    devices: 'iPhone, iPad and Mac',
    price: 'Free',
    features: [
      'Short lessons about animals, letters, colors, numbers and shapes, with more added over time',
      'Small games in every lesson: feed the animals, pop bubbles, match, count, paint and trace',
      'A new mix of games each time you open a lesson, and no timers, scores or losing',
      'A shelf of picture-book stories, such as The Three Bears. Pip reads them aloud, or you can read them together',
      'Pip says every word out loud, so your child doesn’t need to read',
      'An idea at the end of each lesson for something to do together away from the screen',
      'Works without the internet',
      'A grown-ups area, behind a multiplication question, where you can record the lessons and stories in your own voice',
    ],
    front: ['v16-1.jpg', 'v16-4.jpg', 'v16-2.jpg'],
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
    front: ['v12-1.jpg', 'v11-5.jpg', 'v11-6.jpg'],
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
    tagline: 'Steady sounds to fall asleep to, an alarm to wake up to, and a focus timer for the daytime.',
    audience: 'For everyone',
    devices: 'iPhone',
    price: 'Free',
    features: [
      'Has 16 sounds: white, pink and brown noise, a fan, rain, a downpour, ocean, stream, thunder, forest, wind, fire, crickets, an airplane cabin, a train and a cafe',
      'Plays up to three sounds together, each with its own volume',
      'Starts your night with one tap: your mix, a sleep timer, the alarm and a dim gray clock on a black screen',
      'Wakes you with bells, a harp, birdsong or another sound you pick, even on silent or with the app closed. The alarm needs iOS 26 or later',
      'Has 20, 45 and 90 minute naps that end with the alarm, or a soft chime on older iPhones',
      'Starts a mix from the Home Screen, Control Center or Siri, without opening the app',
      'Comes with six mixes to start with, and lets you save and edit as many of your own as you like',
      'Times your focus and breaks, with the countdown on your Lock Screen',
      'Works without the internet',
    ],
    front: ['1.jpg', '4.jpg', '2.jpg'],
    screenshots: [
      { file: '1.jpg', alt: 'The Bedtime screen, with a Start Bedtime button and what one tap does' },
      { file: '2.jpg', alt: 'The Sounds screen, with three of three sounds picked: brown noise, rain and thunder' },
      { file: '3.jpg', alt: 'The Night Screen, a dim gray clock and alarm time on a black background' },
      { file: '4.jpg', alt: 'The player, with a volume slider for each sound and a sleep timer running' },
      { file: '5.jpg', alt: 'A Home Screen widget that shows the mix Rainy Night playing' },
      { file: '6.jpg', alt: 'The list of starter mixes, with Rainy Night playing' },
      { file: '7.jpg', alt: 'The focus countdown on the Lock Screen' },
    ],
    appStoreUrl: 'https://apps.apple.com/app/id6853344668',
    policyDate: 'December 28, 2026',
    saves: 'the mixes you make, the last mix you played, your timers, alarm, bedtime routine and settings, and how many focus rounds you finished today',
    extraPrivacy: [
      {
        heading: 'Alarms, notifications and Siri',
        text: 'The app asks to set alarms the first time you use the wake-up alarm or a nap. It asks to send notifications when you start a focus timer or turn on the bedtime reminder. Your iPhone runs all of these itself, and nothing goes through our servers. You can say no, or turn them off later in Settings. So that you can start a mix with Siri or a widget, the app shares the names of your mixes with your iPhone. If you talk to Siri, Apple’s privacy policy covers that.',
      },
      {
        heading: 'Sound and links',
        text: 'Every sound is already in the app, so nothing is streamed or downloaded. The app never uses the microphone. Sound Credits links to the pages where the recordings came from, and those websites have their own privacy policies.',
      },
    ],
  },
  {
    slug: 'money-muster',
    name: 'Money Muster',
    tagline: 'A free tracker for your income, spending, budgets and net worth. Your entries stay on your iPhone.',
    audience: 'For everyone',
    devices: 'iPhone',
    price: 'Free',
    features: [
      'Shows what’s left after spending, for the month or the year',
      'Adds an expense, income or investment in a few taps',
      'Shows where your money goes, by category',
      'Tracks what you own, what you owe and your net worth, month by month',
      'Sets monthly budgets, with a bar that turns gold as you get close to the limit',
      'Adds up your subscriptions for the month and year, and can remind you 3 days before each charge',
      'Adds paychecks, rent and bills by itself on their dates',
      'Works out your savings rate, with a 12-month trend',
      'Estimates when you could reach a net worth goal. It’s an estimate, not financial advice',
      'Has Home Screen and Lock Screen widgets, and works with Siri',
      'Locks with Face ID and can hide your amounts in public',
      'Exports any month or year as a PDF or a spreadsheet file',
      'Moves your entries to and from the free tracker on this website with a backup file',
    ],
    front: ['3.jpg', '1.jpg', '6.jpg'],
    screenshots: [
      { file: '1.jpg', alt: 'The Dashboard for December, with what is left after spending, income, expenses, investments and total assets' },
      { file: '2.jpg', alt: 'Adding a grocery expense of $62.40 with the number pad' },
      { file: '3.jpg', alt: 'Spending by category, shown as a ring with housing, groceries, shopping and dining below it' },
      { file: '4.jpg', alt: 'Monthly budgets, with shopping over its limit and housing and groceries close to theirs' },
      { file: '5.jpg', alt: 'A chart of assets, debt and net worth over a year, above a chart of money invested each month' },
      { file: '6.jpg', alt: 'The Freedom Goal screen, estimating a date for a net worth of 1 million dollars' },
      { file: '7.jpg', alt: 'The yearly summary, with the best and lowest months' },
    ],
    policyDate: 'December 29, 2026',
    saves: 'the income, expenses, investments, accounts and balances you enter, your budgets, subscriptions, recurring entries and goal, and your settings',
    extraPrivacy: [
      {
        heading: 'Your money details',
        text: 'The app never connects to your bank and never asks for a bank login or account number. You type in every amount yourself, and none of it is sent to me or to a server.',
      },
      {
        heading: 'Face ID, widgets, Siri and reminders',
        text: 'If you turn on the lock, your iPhone checks your face, fingerprint or passcode and tells the app only whether it matched. Widgets show a few of your totals on your Home Screen or Lock Screen, where other people may see them. Turn on the lock or Hide Amounts, and widgets, Siri and reminders leave the amounts out. Reminders are off until you turn them on, and your iPhone sends them itself. If you talk to Siri, Apple’s privacy policy covers that.',
      },
      {
        heading: 'Backups and reports',
        text: 'A backup, PDF or spreadsheet file is made only when you tap Export, and it goes only where you send it. These files show your real amounts, even while amounts are hidden, so keep them somewhere safe.',
      },
    ],
  },
  {
    slug: 'habit-muster',
    name: 'Habit Muster',
    tagline: 'Check in on your habits with one tap, see your streaks, and get reminders at the times you pick.',
    audience: 'For everyone',
    devices: 'iPhone',
    price: 'Free',
    features: [
      'Lists today’s habits on one screen, with one tap to check in and one to undo',
      'Works for habits you do every day, on certain days, or a number of times a week',
      'Counts your streaks. Days off never break one, and neither does flying to another time zone',
      'Has starter habits to pick from, such as drinking water, walking, reading and saving money',
      'Has its own set of drawn icons and a choice of colors, so each habit is easy to spot',
      'Shows a calendar for each habit, with your best streak and how often you checked in',
      'Reminds you at the times you set, and stays quiet once you’ve checked in',
      'Has Home Screen widgets that check in without opening the app, and Lock Screen widgets that show how many habits are done',
      'Saves all your habits to a backup file, and shows what a file will replace before you bring it back',
      'Works without the internet',
    ],
    front: ['2.jpg', '1.jpg', '3.jpg'],
    screenshots: [
      { file: '1.jpg', alt: 'The Today screen, with one of three habits done and a streak on each habit' },
      { file: '2.jpg', alt: 'The page for reading 10 pages, with a 54-day streak and a December calendar' },
      { file: '3.jpg', alt: 'A green Home Screen widget with four habits to check in and the last seven days' },
      { file: '4.jpg', alt: 'Adding a habit, with the starter habit Go for a walk picked' },
      { file: '5.jpg', alt: 'The icon page, with drawn icons for health and movement' },
      { file: '6.jpg', alt: 'The Progress screen, with check-ins for the last seven days and a list of streaks' },
      { file: '7.jpg', alt: 'The Habits screen, with five habits, their schedules and reminder times' },
    ],
    appStoreUrl: 'https://apps.apple.com/app/id6854162694',
    policyDate: 'December 30, 2026',
    saves: 'the habits you add, with their icons, colors, schedules and reminder times, the days you checked in, and your settings',
    extraPrivacy: [
      {
        heading: 'Reminders and widgets',
        text: 'The app asks to send notifications only when you turn on reminders. Your iPhone sends them itself, and nothing goes through a server. You can say no, or turn them off later in Settings. Reminders and Home Screen widgets show the names of your habits, so other people may see them on your screen.',
      },
      {
        heading: 'Backups',
        text: 'A backup file is made only on your iPhone, and it goes only where you send it. It lists your habits and the days you checked in.',
      },
    ],
  },
  {
    slug: 'scan-muster',
    name: 'Scan Muster',
    tagline: 'Scan paper into PDFs, sign them, and find them later by the words inside. They stay on your iPhone.',
    audience: 'For everyone',
    devices: 'iPhone',
    price: 'Free',
    appStoreUrl: 'https://apps.apple.com/app/scan-muster/id6854331324',
    features: [
      'Scans several pages in a row. The camera finds the edges and takes each picture by itself',
      'Turns photos and PDFs you already have into documents too',
      'Signs with your finger or a typed name, and saves as many signatures as you need',
      'Writes words and dates on a page. The scan underneath never changes, so you can take them off again',
      'Finds a document by its name or by the words printed on it',
      'Lets you copy the text from a page',
      'Sorts documents into colored folders',
      'Shares a PDF in one tap, or prints it, saves it to Files or sends the pages as images',
      'Keeps files small, at about half a megabyte for a typical page',
      'Can lock with Face ID, with your passcode as a backup',
      'Keeps deleted documents for 30 days in case you change your mind',
      'Works without the internet',
    ],
    front: ['2.jpg', '1.jpg', '4.jpg'],
    screenshots: [
      { file: '1.jpg', alt: 'The Documents screen, with a signed lease, a store receipt, a recipe and a practice schedule' },
      { file: '2.jpg', alt: 'Placing a signature on the tenant line of a lease, with ink colors and size buttons below' },
      { file: '3.jpg', alt: 'Searching for the word warranty, which finds it on a hardware store receipt' },
      { file: '4.jpg', alt: 'The Folders screen, with blue, orange and green folders for home, receipts and recipes' },
      { file: '5.jpg', alt: 'A signed lease, with buttons for the next page, sharing, signing, text and pages' },
      { file: '6.jpg', alt: 'The text of a lease page, with a button to copy all of it' },
      { file: '7.jpg', alt: 'The Signatures screen, with one saved signature and a button to add another' },
    ],
    policyDate: 'December 30, 2026',
    saves: 'the pages you scan or import, the words it finds on them, your document names, folders and signatures, what you add to a page, and your settings',
    extraPrivacy: [
      {
        heading: 'Camera and photos',
        text: 'The app uses the camera only to scan, and only when you start a scan. When you import, it sees only the photos or files you pick. It adds a page to your photo library only when you choose to save it there.',
      },
      {
        heading: 'Reading and signatures',
        text: 'Your iPhone reads the words on your pages itself, using tools built into iOS. No page, word or signature is sent to me or to a server. A signature is a drawing or your typed name. The app doesn’t check who signed.',
      },
      {
        heading: 'Face ID and Siri',
        text: 'If you turn on the lock, your iPhone checks your face, fingerprint or passcode and tells the app only whether it matched. If you ask Siri to start a scan, Apple’s privacy policy covers that.',
      },
      {
        heading: 'Sharing and deleting',
        text: 'A document leaves the app only when you share, print or save it, and it goes only where you send it. Documents you delete stay in Recently Deleted for 30 days, or until you erase them there.',
      },
    ],
  },
  {
    slug: 'photo-muster',
    name: 'Photo Muster',
    tagline: 'Find the extra copies in your photo library, swipe through the rest, and free up space. You confirm everything before it’s deleted.',
    audience: 'For everyone',
    devices: 'iPhone',
    price: 'Free',
    features: [
      'Finds exact duplicates and very similar photos, and suggests the best one to keep',
      'Lists your screenshots, screen recordings, blurry photos and largest videos, each with its size',
      'Reviews a month at a time: swipe left to mark, right to keep, and undo any choice',
      'Quick Clean gathers extra copies, old screenshots and more in one place. It only marks them',
      'Has short rounds of 20 random photos, and On This Day from past years',
      'Lets you start right away, while the first check is still running',
      'Deletes nothing until you confirm, and then your iPhone asks once more',
      'Moves deleted items to Recently Deleted in Apple’s Photos app, where you can bring them back for about 30 days',
      'Shows how much space you’ve freed. The space comes back once Recently Deleted is emptied',
      'Can remind you once a month, if you turn that on',
    ],
    front: ['3.jpg', '1.jpg', '2.jpg'],
    screenshots: [
      { file: '1.jpg', alt: 'The Storage screen, with the space freed, Quick Clean, and a colored bar of what the library holds' },
      { file: '2.jpg', alt: 'A month being reviewed, with a photo in the middle and buttons to mark or keep it' },
      { file: '3.jpg', alt: 'The Review screen, with how to swipe, a quick round and photos from this day in past years' },
      { file: '4.jpg', alt: 'Similar photos in groups, with the suggested one outlined in gold' },
      { file: '5.jpg', alt: 'Quick Clean, with switches for extra copies, old screenshots and old screen recordings' },
      { file: '6.jpg', alt: 'The Marked screen, with how much space the marked photos would free' },
    ],
    policyDate: 'December 31, 2026',
    saves: 'what it found out about your photos, such as their size, how sharp they are and which ones look alike, plus which photos you marked, kept or deleted, and your settings. It doesn’t keep copies of your photos',
    extraPrivacy: [
      {
        heading: 'Your photos and videos',
        text: 'The app asks to see your photo library so it can find copies, blurry shots and large files. You can share all of your photos or only some, and change that later in your iPhone’s Settings. Your iPhone does all of the checking itself. No photo or video is sent to me or to a server.',
      },
      {
        heading: 'Photos kept in iCloud',
        text: 'If you use iCloud Photos, some photos may be on your iPhone only as small copies. When you look at one, your iPhone gets the clear version from your own iCloud account. Videos come from there when you tap Play. You can turn the clear previews off in the app’s Settings. Checking your library never downloads anything.',
      },
      {
        heading: 'Deleting photos',
        text: 'The app deletes only the photos you mark and confirm, and your iPhone asks you once more. They go to Recently Deleted in Apple’s Photos app for about 30 days. With iCloud Photos, they’re deleted on your other devices too.',
      },
      {
        heading: 'Notifications',
        text: 'The monthly reminder is off until you turn it on. Your iPhone sends it itself, and nothing goes through a server.',
      },
    ],
  },
  {
    slug: 'tool-muster',
    name: 'Tool Muster',
    tagline: 'A free toolbox for building and fixing things. Level, measure, work out materials, and keep it all with the job.',
    audience: 'For everyone',
    devices: 'iPhone',
    price: 'Free',
    features: [
      'Level, angle finder and protractor',
      'AR tape that estimates length, height and area through the camera',
      'On-screen ruler in inches and centimeters',
      'Compass with magnetic and true north',
      'Calculator for feet, inches and fractions, with a history you can reuse',
      'Material calculators for concrete, drywall, paint, flooring, framing, decks, roofing, stairs, rafters, board feet, gravel and mulch',
      'Unit converter for length, area, volume and weight',
      'Sound level estimate that tells you when to wear hearing protection. It isn’t a certified meter',
      'Flashlight with a brightness bar and a red screen for night',
      'Jobs that keep measurements, results, photos you can draw on, notes and hours together',
      'Material list for each job, to send as text or PDF',
      'Home Screen widgets and Siri shortcuts',
      'Works without the internet',
    ],
    front: ['2.jpg', '1.jpg', '3.jpg'],
    screenshots: [
      { file: '1.jpg', alt: 'The home screen, with colorful cards for the level, angle finder, AR tape, ruler and protractor' },
      { file: '2.jpg', alt: 'The concrete calculator, showing cubic yards and bags for a 10 by 10 foot slab' },
      { file: '3.jpg', alt: 'The level, with a gold bubble in a circle and a reading of 0.4 degrees' },
      { file: '4.jpg', alt: 'The sound level tool at 88 decibels, with advice to wear hearing protection' },
      { file: '5.jpg', alt: 'The angle finder at 63.4 degrees, with the roof pitch and percent grade below' },
      { file: '6.jpg', alt: 'The home screen in dark mode, with favorite tools at the top' },
    ],
    policyDate: 'December 31, 2026',
    saves: 'your jobs with their measurements, results, photos, notes and hours, your calculator history, your favorite tools, and your settings',
    extraPrivacy: [
      {
        heading: 'Camera and photos',
        text: 'The AR tape and the protractor use the camera to show what you’re measuring. The app keeps a picture only when you take one and save it. It can add a picture to your photo library when you ask, but it can’t look through your library. When you add a photo to a job from your library, it sees only the ones you pick.',
      },
      {
        heading: 'Microphone',
        text: 'The sound level tool listens only while it’s open, to work out how loud it is. It never records sound, and no sound leaves your iPhone.',
      },
      {
        heading: 'Location and motion',
        text: 'The compass asks for your approximate location only if you choose true north. Your iPhone uses it to correct the compass, and the app never saves or sends it. The level and angle finder use the motion sensors, and those readings stay on your iPhone too.',
      },
      {
        heading: 'Sharing, widgets and Siri',
        text: 'A measurement, photo or material list leaves the app only when you share it, and it goes only where you send it. The job timer widget shows a job’s name, so other people may see it on your screen. If you use Siri, Apple’s privacy policy covers that.',
      },
      {
        heading: 'Deleting a job',
        text: 'Deleting a job in the app also deletes the photos, notes and hours saved in it.',
      },
    ],
  },
  {
    slug: 'plant-muster',
    name: 'Plant Muster',
    tagline: 'Take a photo of a plant, see what it’s likely to be, and keep a journal of the plants you find.',
    audience: 'For everyone',
    devices: 'iPhone',
    price: 'Free',
    features: [
      'Suggests up to three plants for each photo, with common and scientific names and how sure the match is',
      'Calls a weak match weak, so you know when it’s only a guess',
      'Keeps every photo in a journal by month, with your own notes and search',
      'Shows light, water and soil notes for about 290 common plants, from North Carolina State University’s plant guide',
      'Reminds you to water, feed, turn or repot the plants you own, on the days you pick',
      'Shows you how to take a photo that can be identified, and tells you if one looks dark, washed out or blurry',
      'Saves photos for later when you’re offline. The journal, notes and reminders work without the internet',
      'Gives you 10 identifications every 24 hours. A photo with no match doesn’t use one up',
    ],
    goodToKnow: [
      'Matches can be wrong, even strong ones. Never use them to decide if a plant is safe to eat, touch or give to pets.',
      'Identifying needs the internet. The photo goes to my server and to Pl@ntNet, a plant identification service. You’re asked before the first one.',
      'Everyone shares a daily limit. On a busy day it can run out. The app tells you when it opens again and keeps your photo for later.',
    ],
    front: ['2.jpg', '1.jpg', '3.jpg'],
    screenshots: [
      { file: '1.jpg', alt: 'The Identify screen, with a garden at the top and buttons to take or choose a photo' },
      { file: '2.jpg', alt: 'A result: Swiss cheese plant, a strong match at 91 percent, with weaker matches below it' },
      { file: '3.jpg', alt: 'My Plants, with one thing to do today and a card for each plant' },
      { file: '4.jpg', alt: 'Care notes for a plant: light, water, soil, temperature and where it grows outdoors' },
      { file: '5.jpg', alt: 'The journal, with plant photos grouped by month' },
      { file: '6.jpg', alt: 'The photo guide, with good and bad examples side by side' },
      { file: '7.jpg', alt: 'The page shown before the first photo is sent, saying what is sent, where it goes and what is kept' },
      { file: '8.jpg', alt: 'The Identify screen in dark mode, with the Earth at night behind it' },
    ],
    policyDate: 'January 1, 2027',
    saves: '',
    ownPolicy: {
      short: 'To identify a plant, its photo has to leave your iPhone. You’re asked first. Your journal, notes and reminders stay on your iPhone. There are no accounts, ads, analytics or tracking.',
      sections: [
        {
          heading: 'What leaves your iPhone',
          text: 'Only after you agree, and only when you tap Identify:',
          list: [
            { name: 'The photo', text: 'made smaller. Location, time and camera details are removed first.' },
            { name: 'Two random numbers', text: 'made up by the app. One is for your iPhone, to count your 10 identifications every 24 hours. The other is for the photo. They aren’t linked to your name, your Apple Account or anything else about you. The first one stays in your iPhone’s keychain, even if you delete the app.' },
          ],
          after: 'Once you’ve agreed, the app also uses the first number to ask how many identifications you have left. Like any internet request, these carry your IP address. The services below see it, but I don’t use it or keep it.',
        },
        {
          heading: 'Where it goes',
          text: 'Two places, and only to identify your plant and count your identifications:',
          list: [
            { name: 'My own server', text: 'run on Vercel in the United States. It checks the photo and passes it on. It doesn’t store or log photos. For 24 hours it keeps the count for your scrambled random number, and the plant names found for each photo, so that trying again doesn’t count twice. That small list is stored with Upstash.' },
            { name: 'Pl@ntNet', text: 'a plant identification service in France that uses AI to recognize plants. It gets only the photo, not your random number. Pl@ntNet says photos are held only in memory while they’re identified, aren’t stored, and aren’t used to train its AI through this service. It keeps the date and time of each request.', href: 'https://my.plantnet.org/terms_of_use', link: 'Read Pl@ntNet’s terms' },
          ],
          after: 'Please don’t send photos with people in them. I don’t sell your information or share it with anyone else.',
        },
        {
          heading: 'What stays on your iPhone',
          text: 'Your journal, photos, plant names, notes and reminders. If you back up your iPhone, the backup includes them. Deleting a photo in the app, or the app itself, deletes them from your iPhone.',
        },
        {
          heading: 'Care notes and links',
          text: 'Care notes are part of the app, so reading them sends nothing. If you tap a link to read more, your browser opens a page at NC State Extension, and that website sees which plant you opened.',
        },
        {
          heading: 'Your choices',
          text: 'You can use the journal without ever sending a photo. To take back your permission, turn off “Send photos to identify” in the app’s Settings. Nothing is sent after that. What my server keeps is gone within a day, so there’s nothing left to ask me to delete.',
        },
        {
          heading: 'Permissions',
          text: 'The camera is used to take a photo of a plant. Notifications are used for the reminders you add, and your iPhone makes them itself. The app doesn’t ask for your photo library. Apple’s photo chooser gives it only the photo you pick.',
        },
        { heading: 'Children', text: 'The app doesn’t ask anyone for a name, age or contact details.' },
      ],
    },
  },
]
