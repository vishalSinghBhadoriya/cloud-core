import { Invite } from '@/components/ui/Intro'
import { seo } from '@/lib/seo'
import { Story } from '@/sections/content'

export const metadata = seo(
  '/process',
  'Our Process',
  'Each stage answers a question about the product, from who needs it to how it will run in production.',
)
export default function Page() {
  return (
    <>
      <Story page />
      <Invite />
    </>
  )
}
