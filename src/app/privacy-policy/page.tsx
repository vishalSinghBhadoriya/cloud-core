import { Intro } from '@/components/ui/Intro'
import { seo } from '@/lib/seo'

export const metadata = seo(
  '/privacy-policy',
  'Privacy policy',
  'How Cloud Core handles a project enquiry.',
)
export default function Page() {
  return (
    <>
      <Intro
        title="Privacy policy."
        label="Privacy policy"
        description="How Cloud Core handles a project enquiry."
      />
      <article className="blocker">
        <h2>Information you share</h2>
        <p>
          We use your contact details, company and project brief to review and respond to your
          request. Please leave passwords and sensitive records out of your message.
        </p>
        <h2>Processing</h2>
        <p>
          Our hosting provider processes requests. Cloudflare Turnstile checks for automated
          submissions. We use short-lived rate counters to prevent abuse. Supabase stores your
          enquiry, private attachments and internal follow-up records. Authorized founders review
          them, and Resend processes notification and acknowledgement emails. We keep these details
          as needed for your enquiry and applicable obligations.
        </p>
        <h2>Your choices</h2>
        <p>
          Use the contact form or reply to our correspondence to request access, correction or
          deletion, or to withdraw consent.
        </p>
      </article>
    </>
  )
}
