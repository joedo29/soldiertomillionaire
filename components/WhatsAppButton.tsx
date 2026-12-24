'use client'
import { usePathname } from 'next/navigation'

export default function WhatsAppButton() {
  // Its message is about money questions, which doesn't fit the project and app pages.
  const path = usePathname()
  if (path === '/projects' || path.startsWith('/apps/')) return null

  const href =
    'https://wa.me/14254493635?text=Hi%20Joe%2C%20I%20found%20you%20on%20Soldier%20to%20Millionaire%20and%20have%20a%20question%20about%20my%20finances.'

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="wa-btn"
      aria-label="Chat with Joe on WhatsApp"
    >
      {/* WhatsApp icon */}
      <svg
        viewBox="0 0 32 32"
        fill="currentColor"
        width="28"
        height="28"
        aria-hidden="true"
      >
        <path d="M16 0C7.163 0 0 7.163 0 16c0 2.822.737 5.469 2.027 7.773L0 32l8.469-2.004A15.933 15.933 0 0 0 16 32c8.837 0 16-7.163 16-16S24.837 0 16 0zm0 29.333a13.267 13.267 0 0 1-6.773-1.856l-.484-.288-5.027 1.189 1.237-4.896-.317-.504A13.236 13.236 0 0 1 2.667 16C2.667 8.636 8.636 2.667 16 2.667S29.333 8.636 29.333 16 23.364 29.333 16 29.333zm7.27-9.878c-.398-.199-2.355-1.162-2.72-1.295-.365-.133-.631-.199-.897.2-.266.398-1.031 1.295-1.264 1.561-.233.265-.465.298-.863.1-.398-.2-1.681-.619-3.203-1.977-1.184-1.056-1.983-2.36-2.216-2.758-.233-.398-.025-.613.175-.811.18-.179.398-.465.597-.698.2-.232.266-.398.399-.664.132-.265.066-.498-.033-.697-.1-.2-.897-2.162-1.229-2.96-.324-.778-.653-.672-.897-.684l-.764-.013c-.266 0-.698.1-1.064.498-.365.398-1.396 1.362-1.396 3.324s1.429 3.854 1.628 4.12c.2.265 2.814 4.296 6.818 6.025.953.411 1.697.657 2.277.841.957.305 1.828.262 2.516.159.767-.114 2.355-.963 2.688-1.893.332-.93.332-1.728.233-1.893-.1-.166-.365-.265-.763-.465z" />
      </svg>
      <span className="wa-label">Chat with Joe</span>
    </a>
  )
}
