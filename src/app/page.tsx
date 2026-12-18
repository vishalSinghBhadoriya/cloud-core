import { ArrowDown } from 'lucide-react'
import Engine from '@/components/three/Engine'
import { Magnetic } from '@/components/ui/Magnetic'
import { Manifesto, Expertise, Story, Values, Team, Stack } from '@/sections/content'
import { Work } from '@/sections/Work'
import Enquiry from '@/sections/Enquiry'
import { seo } from '@/lib/seo'
export const metadata = seo(
  '/',
  'Cloud Core — IT & Digital Solutions',
  'We design, engineer and deploy digital experiences — from the first idea to the infrastructure behind it.',
)
export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="heroType">
          <p className="label">
            <i aria-hidden="true" className="emblem" /> From Concept to Cloud
          </p>
          <h1>
            <span>Beyond</span>{' '}
            <span>
              the ordinary<span className="period">.</span>
            </span>
          </h1>
          <p className="lead">
            We design, engineer and deploy digital experiences — from the first idea to the
            infrastructure behind it.
          </p>
          <div className="heroLinks">
            <Magnetic />
            <a className="secondary" href="#expertise">
              Our expertise
            </a>
          </div>
        </div>
        <Engine />
        <a className="scrollCue label" href="#studio">
          <ArrowDown size={17} />
          Scroll to explore
        </a>
      </section>
      <Manifesto />
      <Work />
      <Expertise />
      <Story />
      <Stack />
      <Values />
      <Team />
      <Enquiry />
    </>
  )
}
