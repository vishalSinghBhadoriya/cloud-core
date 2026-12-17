import { Invite } from '@/components/ui/Intro'
import { seo } from '@/lib/seo'
import { Expertise, Stack } from '@/sections/content'

export const metadata = seo(
  '/services',
  'Expertise',
  'Choose a starting point, from shaping a new idea to improving a live platform.',
)
export default function Page() {
  return (
    <>
      <Expertise page />
      <Stack />
      <Invite />
    </>
  )
}
