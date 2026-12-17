import Link from 'next/link'
import Image from 'next/image'
import { ArrowUpRight, ArrowUp } from 'lucide-react'
import { navigation, services, contact } from '@/data/services'

function Ribbon() {
  return (
    <svg
      className="ribbon"
      aria-hidden="true"
      viewBox="0 0 720 420"
      fill="none"
      stroke="currentColor"
    >
      {Array.from({ length: 48 }, (_, i) => {
        const t = i / 47
        return (
          <path
            key={i}
            d={[
              'M',
              -80 + 420 * t,
              490,
              'C',
              240 + 510 * t,
              440 - 180 * t,
              65 + 460 * t,
              -60 + 450 * t,
              790,
              -55 + 205 * t,
            ].join(' ')}
          />
        )
      })}
    </svg>
  )
}
export default function Footer() {
  return (
    <footer>
      <div className="foot">
        <Ribbon />
        <Link className="footLogo" href="/" aria-label="Cloud Core home">
          <Image width={220} height={72} src="/brand/white.png" alt="Cloud Core" />
        </Link>
        <h2>
          <Link href="/contact" aria-label="Let’s talk about your project">
            Let’s talk
            <ArrowUpRight aria-hidden="true" strokeWidth={1.3} />
          </Link>
        </h2>
        <p>Design, software engineering and cloud infrastructure for your next product.</p>
        {contact.email && <a href={'mailto:' + contact.email}>{contact.email}</a>}
        {contact.socials.map((s) => (
          <a key={s.url} href={s.url}>
            {s.label}
          </a>
        ))}
      </div>
      <div className="footerMenu">
        <div className="footLinks">
          {navigation.map(([name, url]) => (
            <Link key={url} href={url}>
              {name}
            </Link>
          ))}
          <a className="toTop" href="#top" aria-label="Back to top">
            <ArrowUp aria-hidden="true" size={21} />
          </a>
        </div>
        <details>
          <summary>All services</summary>
          <div>
            {services.map((s) => (
              <Link key={s.slug} href={'/services/' + s.slug}>
                {s.name}
              </Link>
            ))}
          </div>
        </details>
        <div className="legal">
          <span>© {new Date().getFullYear()} Cloud Core</span>
          <Link href="/privacy-policy">Privacy policy</Link>
          <Link href="/terms">Terms &amp; conditions</Link>
        </div>
      </div>
    </footer>
  )
}
