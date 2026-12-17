import { Intro, Invite } from '@/components/ui/Intro'
import { seo } from '@/lib/seo'
import { Team, Values } from '@/sections/content'

export const metadata = seo(
  '/about',
  'About Cloud Core',
  'Cloud Core brings product strategy, interface design, software development and cloud operations under one roof.',
)
export default function Page() {
  return (
    <>
      <Intro
        title="Three founders. One product team."
        label="About Cloud Core"
        description="Cloud Core brings product strategy, interface design, software development and cloud operations under one roof."
      />
      <Values />
      <Team />
      <Invite />
    </>
  )
}
