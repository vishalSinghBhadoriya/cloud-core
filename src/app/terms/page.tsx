import { Intro, Invite } from '@/components/ui/Intro'
import { seo } from '@/lib/seo'

export const metadata = seo('/terms', 'Terms', 'These terms cover use of the Cloud Core website.')
export default function Page() {
  return (
    <>
      <Intro
        title="Website terms."
        label="Terms"
        description="These terms cover use of the Cloud Core website."
      />
      <article className="blocker">
        <h2>Website content</h2>
        <p>
          Content describes our services for general information. Please request permission before
          reusing our artwork, brand or text. Third-party materials belong to their respective
          owners.
        </p>
        <h2>Enquiries</h2>
        <p>
          Only send information you have permission to share. An enquiry does not book a project.
          Scope, pricing, delivery and ownership are agreed separately in writing.
        </p>
        <h2>Responsible use</h2>
        <p>
          Do not disrupt the site or submit spam. External websites have their own terms and privacy
          practices.
        </p>
      </article>
      <Invite />
    </>
  )
}
