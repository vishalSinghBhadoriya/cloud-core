import Link from 'next/link'
import { Invite } from '@/components/ui/Intro'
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
      <h1 className="workTitle">Our work.</h1>
      <Work empty />
      <Invite />
    </>
  )
}
