import Link from 'next/link'
export function Intro({
  title,
  label,
  description,
  parent,
  index,
}: {
  title: string
  label: string
  description: string
  parent?: 'Services' | 'Work'
  index?: number
}) {
  return (
    <section className={'blocker intro variant' + (index === undefined ? '' : index % 3)}>
      <p className="label">
        <Link href="/">Home</Link> /{' '}
        {parent && (
          <>
            <Link href={'/' + parent.toLowerCase()}>{parent}</Link> /{' '}
          </>
        )}
        {label}
      </p>
      <div className="introHeading">
        <h1>{title}</h1>
        {index && <Diagram index={index} />}
      </div>
      <p className="lead">{description}</p>
    </section>
  )
}
import { Diagram } from './Diagram'
