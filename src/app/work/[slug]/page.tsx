import { notFound } from 'next/navigation'
import Link from 'next/link'
import { seo } from '@/lib/seo'
import { projects } from '@/data/projects'
import { Screen } from '@/sections/Work'
type Props = { params: Promise<{ slug: string }> }
export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }))
}
async function project({ params }: Props) {
  const { slug } = await params
  return projects.find((p) => p.slug === slug) ?? notFound()
}
export async function generateMetadata(props: Props) {
  const p = await project(props)
  return seo('/work/' + p.slug, p.title + ' — Case Study', p.description)
}
export default async function Page(props: Props) {
  const p = await project(props)
  const next = projects[(projects.indexOf(p) + 1) % projects.length]
  return (
    <>
      <div className={'study ' + p.slug}>
        <div className="studyHero">
          <div className="label">
            <Link href="/work">← Our work</Link> / Concept project
          </div>
          <h1>{p.title}</h1>
          <div className="studyIntro">
            <span className="technical">{p.category}</span>
            <p className="lead">{p.description}</p>
          </div>
          <Screen p={p} sizes="90vw" preload />
        </div>
        <section className="brief">
          <h2>Project overview</h2>
          <p>{p.overview}</p>
          <h2>The challenge</h2>
          <p>{p.challenge}</p>
          <h2>Our approach</h2>
          <p>{p.approach}</p>
        </section>
        <section className="visualStory">
          <div>
            <h2>Design experience</h2>
            <p>{p.design}</p>
          </div>
          <Screen file="mobile" p={p} alt={p.title + ' mobile homepage'} />
          <div>
            <h2>Responsive layout</h2>
            <p>{p.responsive}</p>
          </div>
        </section>
        <section className="features">
          <h2>Key features</h2>
          {p.features.map((f, i) => (
            <figure key={f.image}>
              <Screen
                p={p}
                file={f.image}
                height={f.height}
                alt={f.heading + ' ' + p.title + ' interface'}
                sizes={p.slug === 'reboot' ? '(max-width:800px) 94vw,43vw' : undefined}
              />
              <figcaption>
                <span className="technical">
                  0{i + 1} / {p.title}
                </span>
                <h3>{f.heading}</h3>
                <p>{f.body}</p>
              </figcaption>
            </figure>
          ))}
        </section>
        <section className="brief">
          <h2>Technical implementation</h2>
          <p>{p.technology}</p>
          <h2>Final outcome</h2>
          <p>{p.outcome}</p>
          <Link className="btn" href="/contact">
            Start a project
          </Link>
        </section>
      </div>
      <Link href={'/work/' + next.slug} className={'nextStudy ' + next.slug}>
        <div>
          <span className="technical">Next project</span>
          <h2>{next.title} ↗</h2>
        </div>
        <Screen p={next} alt="" />
      </Link>
    </>
  )
}
