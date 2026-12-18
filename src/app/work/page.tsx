import { Work } from '@/sections/Work'
import { seo } from '@/lib/seo'
export const metadata = seo(
  '/work',
  'Our Work',
  'Explore three independent product concepts in property search, automotive design and mobile repair.',
)
export default function Page() {
  return (
    <>
      <div className="workIntro">
        <p className="label">
          <i className="emblem" />
          Our work
        </p>
        <h1>
          Different challenges.
          <br />
          One engineering <span>mindset.</span>
        </h1>
      </div>
      <Work index />
    </>
  )
}
