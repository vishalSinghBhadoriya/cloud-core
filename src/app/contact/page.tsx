import { seo } from '@/lib/seo'

import ContactLinks from '@/components/layout/ContactLinks'
import Enquiry from '@/sections/Enquiry'
export const metadata = seo(
  '/contact',
  'Contact',
  'Share your plans, even if the scope is still taking shape.',
)
export default function Page() {
  return (
    <>
      <ContactLinks />
      <Enquiry page />
    </>
  )
}
