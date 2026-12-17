import Link from 'next/link'

import { seo } from '@/lib/seo'
import { Work } from '@/sections/content'

export const metadata = seo(
  '/work',
  'Work',
  'Commercial projects and concept work from Cloud Core.',
)
export default function Page() {
  return (
    <>
      <p className="workTrail label">
        <Link href="/">Home</Link> / Work
      </p>
      <h1 className="workTitle">
        Selected work<span className="period">.</span>
      </h1>
      <Work empty />
    </>
  )
}
