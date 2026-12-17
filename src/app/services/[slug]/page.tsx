import { services } from '@/data/services'
import { notFound } from 'next/navigation'
import { seo, org } from '@/lib/seo'
import { Intro, Invite } from '@/components/ui/Intro'
import { Tools, Work } from '@/sections/content'
type Props = { params: Promise<{ slug: string }> }
export function generateStaticParams() {
  return services.map(({ slug }) => ({ slug }))
}
async function get({ params }: Props) {
  const { slug } = await params
  return services.find((s) => s.slug === slug) ?? notFound()
}
export async function generateMetadata(props: Props) {
  const s = await get(props)
  return seo('/services/' + s.slug, s.name, s.description)
}
export default async function Service(props: Props) {
  const s = await get(props)
  return (
    <>
      <Intro
        title={s.name}
        description={s.description}
        label={s.id}
        parent="Services"
        index={+s.id}
      />
      <section className="blocker split">
        <h2>{s.problem}</h2>
        <div>
          {s.capabilities.map((c, i) => (
            <h3 className="border-t py-6" key={c}>
              0{i + 1} / {c}
            </h3>
          ))}
          <Tools slug={s.slug} />
        </div>
      </section>
      <section className="blocker dark">
        <p className="label mb-8">Our approach</p>
        <h2>{s.approach}</h2>
      </section>
      <Work slug={s.slug} />
      <section className="blocker split">
        <h2>Questions</h2>
        <div>
          <details>
            <summary>{s.question}</summary>
            <p>{s.answer}</p>
          </details>
          <details>
            <summary>What should we prepare?</summary>
            <p>
              Share your goals, current constraints and any work already done on{' '}
              {s.capabilities[0].toLowerCase()}.
            </p>
          </details>
        </div>
      </section>
      <Invite />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Service',
            name: s.name,
            description: s.description,
            provider: org,
          }),
        }}
      />
    </>
  )
}
