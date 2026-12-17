import { projects } from '@/data/projects'
import { Intro } from '@/components/ui/Intro'
import Link from 'next/link'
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
      <article className="caseStudy">
        <Image sizes="90vw" src={p.cover} width={1560} height={960} alt={p.title} />
        <div className="caseNav">
          <Link className="secondary" href="/work">
            ← All work
          </Link>
          {p.live && (
            <a className="btn" href={p.live}>
              Live project
            </a>
          )}
        </div>
        {p.technologies.length > 0 && (
          <div className="row">
            <h2>Technology</h2>
            <p>{p.technologies.join(' · ')}</p>
          </div>
        )}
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
                <h2>{a}</h2>
                <p>{b}</p>
              </div>
            ),
        )}
        <div className="caseGallery">
          {p.gallery.map((src, i) => (
            <Image
              sizes="(max-width:850px) 90vw, 60vw"
              width={1400}
              height={900}
              key={src}
              src={src}
              alt={p.title + ' preview ' + (i + 1)}
            />
          ))}
        </div>
        {p.video && <video preload="metadata" controls src={p.video} />}
        {p.github && (
          <a className="secondary" href={p.github}>
            GitHub
          </a>
        )}
      </article>
    </>
  )
}
