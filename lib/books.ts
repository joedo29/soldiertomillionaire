// The reading list. Shared by /books and the Books tile on /resources.
export type Book = { title: string; author: string; note: string; image: string; link: string }

export const moneyBooks: Book[] = [
  {
    title: 'The Intelligent Investor',
    author: 'Benjamin Graham',
    note: 'I read this at 30, sitting in my apartment after a three-job workday with $20 to my name. Graham\'s concept of the margin of safety didn\'t just teach me about stocks — it rewired how I think about every financial decision. This is the book that started everything.',
    image: '/books/the-intelligent-investor.jpg',
    link: 'https://amzn.to/4etxkLf',
  },
  {
    title: 'The Simple Path to Wealth',
    author: 'JL Collins',
    note: 'JL Collins writes the way I wish someone had talked to me at 22. The case for index funds is simple, clear, and backed by decades of data. Everything I do with my TSP and S&P 500 investments is confirmed on these pages.',
    image: '/books/the-simple-path-to-wealth.jpg',
    link: 'https://amzn.to/4eoqrL1',
  },
  {
    title: 'Naked Statistics',
    author: 'Charles Wheelan',
    note: 'Understanding how to read data changed how I evaluate investment returns and ignore financial noise. Wheelan makes probability genuinely fun — no math degree required. It\'s the reason I don\'t panic when the market drops.',
    image: '/books/Naked-Statistics.jpg',
    link: 'https://amzn.to/4ebScru',
  },
  {
    title: 'The 7 Habits of Highly Effective People',
    author: 'Stephen R. Covey',
    note: 'Covey taught me that effectiveness starts with character, priorities, and personal responsibility. Money is only one part of life — if your habits, family, purpose, and discipline are broken, wealth will not fix you. This book helped me think about the kind of person I needed to become while building financial freedom.',
    image: '/books/the-7-habbit-of-highly-effective-people.jpg',
    link: 'https://amzn.to/4eIBiRh',
  },
]

export const mindsetBooks: Book[] = [
  {
    title: 'The Lessons of History',
    author: 'Will Durant',
    note: 'If there is one book to read, it\'s this one. Will and Ariel Durant distill thousands of years of human civilization into 100 pages. I believe you cannot make good decisions without understanding history — read it in an afternoon, think about it for years.',
    image: '/books/The-Lessons-of-History.jpg',
    link: 'https://amzn.to/4vJo0tu',
  },
  {
    title: 'The Art of Power',
    author: 'Thich Nhat Hanh',
    note: 'Thich Nhat Hanh\'s definition of power has nothing to do with money or rank. Money, wealth, power, and fame alone will not bring you peace and happiness. I came back from this book with a clearer sense of why I\'m building wealth in the first place.',
    image: '/books/the-art-of-power.jpg',
    link: 'https://amzn.to/4xstElx',
  },
  {
    title: 'Man\'s Search for Meaning',
    author: 'Viktor Frankl',
    note: 'Viktor Frankl survived Nazi concentration camps and still found purpose. Every time I think my challenges are too hard, I come back to this book. If he could find meaning in that, a soldier can find a way through anything.',
    image: '/books/mans-search-for-meaning.jpg',
    link: 'https://amzn.to/4fLyQuq',
  },
  {
    title: 'Atomic Habits',
    author: 'James Clear',
    note: 'My financial discipline didn\'t come from willpower — it came from systems. Clear\'s framework of tiny habits compounded over time is exactly how I saved 60% of my income and built $750K. This book explains my entire approach.',
    image: '/books/atomic-habits.jpg',
    link: 'https://amzn.to/3SalP3J',
  },
]

export const allBooks: Book[] = [...moneyBooks, ...mindsetBooks]
export const findBook = (title: string) => allBooks.find(b => b.title === title)!
