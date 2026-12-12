import { permanentRedirect } from 'next/navigation'

// /my-story has been replaced by /about
export default function MyStoryRedirect() {
  permanentRedirect('/about')
}
