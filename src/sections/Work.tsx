import Link from 'next/link'
import Image from 'next/image'
import { ArrowUpRight } from 'lucide-react'
import { projects, type Project } from '@/data/projects'
export function Screen({
  p,
  file = 'home',
  alt = p.alt,
  height = 900,
  sizes = '(max-width: 800px) 94vw, 61vw',
  preload = false,
}: {
  p: Project
  file?: string
  alt?: string
  height?: number
  sizes?: string
  preload?: boolean
}) {
  const phone = file === 'mobile'
  return (
    <Image
      className={phone ? 'phone' : 'screen'}
      src={'/images/projects/' + p.slug + '/' + file + '.webp'}
      width={phone ? 780 : 1440}
      height={phone ? 1688 : height}
      alt={alt}
      sizes={phone ? '(max-width:800px) 72vw, 25vw' : sizes}
      preload={preload}
    />
  )
}
export function Work({ index = false }: { index?: boolean }) {
  const Title = index ? 'h2' : 'h3'
  return (
    <section className="folio" aria-label="Concept projects">
      {!index && (
        <div className="folioHeading">
          <h2>
            Selected work<span className="period">.</span>
          </h2>
          <Link href="/work" className="secondary">
            Our work ↗
          </Link>
        </div>
      )}
      {projects.map((p, i) => (
        <article key={p.slug} className={'showcase ' + p.slug}>
          <Link
            href={'/work/' + p.slug}
            className="projectLink"
            aria-label={'View Case Study — ' + p.title}
          >
            <div className="previewArt">
              <Screen
                p={p}
                preload={index && i === 0}
                sizes={p.slug === 'velocity' ? '94vw' : '(max-width:800px) 94vw, 58vw'}
              />
              {p.slug === 'reboot' && (
                <Screen p={p} file="mobile" alt="Reboot phone assembly on mobile" />
              )}
            </div>
            <div className="folioCopy">
              <span className="technical">{String(i + 1).padStart(2, '0')} / Concept project</span>
              <Title>{p.title}</Title>
              <span className="technical">{p.category}</span>
              <p>{p.description}</p>
              <span className="studyLink">
                View Case Study <ArrowUpRight aria-hidden size={21} />
              </span>
            </div>
          </Link>
        </article>
      ))}
    </section>
  )
}
