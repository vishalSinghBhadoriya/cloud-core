import Link from 'next/link'
import Image from 'next/image'
import { Compass, PenTool, CodeXml, ShieldCheck, Rocket, ChartSpline } from 'lucide-react'
import { services, stages, technology } from '@/data/services'
import { projects } from '@/data/projects'
import { founders } from '@/data/founders'
import Engine from '@/components/three/Engine'
import StageControl from '@/components/ui/StageControl'
export { default as Values } from './Approach'

import Explorer from './Explorer'
export { default as Stack } from './Technology'
export function Manifesto() {
  return (
    <section id="studio" className="manifesto blocker">
      <p className="label">
        <i>01</i>Inside Cloud Core
      </p>
      <h2>
        What people see.
        <br />
        <span>What makes it work.</span>
      </h2>
      <div className="studioBottom">
        <div className="architecture">
          <Image
            sizes="(max-width: 850px) 90vw, 50vw"
            src="/images/architecture.webp"
            width={1672}
            height={941}
            alt="Layered concrete terraces curving above glass walls"
          />
        </div>
        <div>
          <p>
            One team shapes both. Our designers and engineers work together from the first interface
            sketch to the systems that keep it running.
          </p>
          <Link href="/about" className="secondary">
            About Cloud Core
          </Link>
        </div>
      </div>
    </section>
  )
}
export function Expertise({ page = false }: { page?: boolean }) {
  const Title = page ? 'h1' : 'h2'
  return (
    <section className="expertise blocker" id="expertise">
      <p className="label">{page ? <Link href="/">Home / </Link> : <i>02</i>}Expertise</p>
      <Title>Our services.</Title>
      <Explorer names={services.map((s) => s.name)}>
        {services.map((s, i) => (
          <div key={s.slug}>
            <div className="technical">{s.id} / 08</div>
            <div
              aria-hidden="true"
              className="sculpture"
              style={{ backgroundPosition: (i % 3) * 50 + '% ' + Math.floor(i / 3) * 50 + '%' }}
            />
            <p className="lead">{s.description}</p>
            <ul>
              {s.capabilities.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
            <Tools slug={s.slug} />
            <Link className="secondary" href={'/services/' + s.slug}>
              Explore {s.name}
            </Link>
          </div>
        ))}
      </Explorer>
    </section>
  )
}
export function Tools({ slug }: { slug: string }) {
  return technology[slug]?.length ? <p>{technology[slug].join(' / ')}</p> : null
}
export function Story({ page = false }: { page?: boolean }) {
  const Title = page ? 'h1' : 'h2'
  return (
    <section className="story dark blocker">
      <p className="label">{page ? <Link href="/">Home / </Link> : <i>03</i>}Our process</p>
      <Title>
        From concept <span>to cloud.</span>
      </Title>
      <div className="split">
        <div className="enginePanel">
          <Engine story />
          <StageControl />
        </div>
        <ol>
          {stages.map(([name, detail], i) => {
            const Icon = [Compass, PenTool, CodeXml, ShieldCheck, Rocket, ChartSpline][i]
            return (
              <li key={name} id={'phase-' + i} tabIndex={-1}>
                <div className="marker">
                  <Icon strokeWidth={1.6} />
                </div>
                <p className="phaseCode">Phase 0{i + 1}</p>
                <h3>{name}</h3>
                <p>{detail}</p>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
export function Team() {
  const team = founders.filter(
    (f) => f.name && f.role && f.photo && f.biography && f.linkedin && f.expertise.length,
  )
  return team.length ? (
    <section className="blocker">
      <h2>People behind Cloud Core</h2>
      <div className="grid md:grid-cols-3 gap-10">
        {team.map((f) => (
          <article key={f.name}>
            <Image width={600} height={740} src={f.photo} alt={f.name} />
            <h3>{f.name}</h3>
            <p>{f.role}</p>
            <p>{f.biography}</p>
            <p>{f.expertise.join(', ')}</p>
            <a href={f.linkedin}>LinkedIn</a>
          </article>
        ))}
      </div>
    </section>
  ) : null
}
export function Work({ slug, empty = false }: { slug?: string; empty?: boolean }) {
  const list = projects.filter((p) => !slug || p.services.includes(slug))
  return list.length ? (
    <section className="blocker portfolio">
      <h2>{slug ? 'Related' : 'Selected'} work</h2>
      {list.map((p) => (
        <Link className="project" href={'/work/' + p.slug} key={p.slug}>
          <Image width={1400} height={900} src={p.cover} alt={p.title} />
          <p className="technical">
            {p.category} / {p.type}
          </p>
          <h3>{p.title}</h3>
          <p>{p.technologies.join(', ')}</p>
        </Link>
      ))}
    </section>
  ) : empty ? (
    <section className="blocker">
      <p className="lead">
        Case studies are coming soon. See how we work from first brief to launch.
      </p>
      <Link className="btn" href="/process">
        Our Process
      </Link>
    </section>
  ) : null
}
