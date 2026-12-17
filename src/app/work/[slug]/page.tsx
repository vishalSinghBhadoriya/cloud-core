import { projects } from '@/data/projects'
import { Intro, Invite } from '@/components/ui/Intro'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { seo } from '@/lib/seo'
type Props = { params: Promise<{ slug: string }> }
async function get({ params }: Props) {
  const { slug } = await params
  return projects.find((p) => p.slug === slug) ?? notFound()
}
export async function generateMetadata(props: Props) {
  const p = await get(props)
  return seo('/work/' + p.slug, p.title, p.description)
}
export default async function Case(props: Props) {
  const p = await get(props)
  return (
    <>
      <Intro
        title={p.title}
        label={p.type + ' / ' + p.category}
        parent="Work"
        description={p.description}
      />
      <article className="blocker">
        <Image src={p.cover} width={1560} height={960} alt={p.title} />
        <p>{p.technologies.join(', ')}</p>
        {[
          ['Challenge', p.challenge],
          ['Solution', p.solution],
          ['Features', p.features.join(' · ')],
          ['Process', p.process],
          ['Outcomes', p.outcomes],
        ].map(
          ([a, b]) =>
            b && (
              <div key={a} className="row">
                <h3>{a}</h3>
                <p>{b}</p>
              </div>
            ),
        )}
        {p.gallery.map((src, i) => (
          <Image
            width={1400}
            height={900}
            key={src}
            src={src}
            alt={p.title + ' preview ' + (i + 1)}
          />
        ))}
        {p.video && <video controls src={p.video} />}
        {p.live && (
          <a className="btn" href={p.live}>
            Live project
          </a>
        )}
        {p.github && (
          <a className="secondary" href={p.github}>
            GitHub
          </a>
        )}
      </article>
      <Invite />
    </>
  )
}
