import Image from 'next/image'
import Link from 'next/link'
import { stages } from '@/data/services'
import Disciplines from './Disciplines'
import { seo } from '@/lib/seo'
import { Team } from '@/sections/content'

export const metadata = seo(
  '/about',
  'About Cloud Core',
  'Cloud Core brings product strategy, interface design, software development and cloud operations under one roof.',
)
export default function Page() {
  return (
    <div className="about">
      <section className="blocker aboutHero">
        <p className="label">About Cloud Core</p>
        <h1>
          Creative minds.
          <br />
          <span>Engineering precision.</span>
        </h1>
        <Image
          src="/images/architecture.webp"
          alt="Intersecting concrete arcs above a glass façade"
          width={1672}
          height={941}
          preload
          sizes="90vw"
        />
        <p className="lead">
          Cloud Core brings design, software engineering and cloud infrastructure together to create
          digital products that are thoughtful, scalable and built to evolve.
        </p>
      </section>
      <section className="blocker split identity">
        <p className="label">01 / Who we are</p>
        <div>
          <h2>One team from sketch to scale.</h2>
          <p className="lead">
            We build websites, applications and the systems behind them. Designers and engineers
            plan the user journey together, then stay involved through deployment and long-term
            support.
          </p>
        </div>
      </section>
      <section className="blocker dark beliefs">
        <h2 className="label">02 / Our philosophy</h2>
        {[
          'Design with intention.',
          'Engineer with precision.',
          'Build for scale.',
          'Optimise for performance.',
          'Communicate openly.',
          'Keep improving.',
        ].map((line) => (
          <p key={line}>{line}</p>
        ))}
      </section>
      <Disciplines />
      <section className="blocker cycle">
        <p className="label">04 / How we work</p>
        <ol>
          {stages.map(([name, detail], i) => (
            <li key={name}>
              <Link href={'/process#phase-' + i}>
                <small className="technical">0{i + 1}</small>
                {name}
              </Link>
              <p>{detail}</p>
            </li>
          ))}
        </ol>
      </section>
      <Team />
      <section className="blocker vision">
        <p className="label">Our vision</p>
        <h2>Products that earn a place in everyday life.</h2>
        <p className="lead">
          We want people to depend on what we build. That means testing new ideas with real users,
          designing for accessibility and giving teams room to adapt as their needs change.
        </p>
      </section>
    </div>
  )
}
