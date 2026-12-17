import { ArrowUp } from 'lucide-react'
import '@fontsource-variable/manrope'
import '@fontsource-variable/space-grotesk'
import '@fontsource/ibm-plex-mono/latin-400.css'
import '@/styles/site.css'
import '@/styles/layout.css'
import '@/styles/home.css'
import '@/styles/pages.css'
import '@/styles/sections.css'
import Motion from '@/animations/Motion'
import Header from '@/components/layout/Header'
import Link from 'next/link'
import Image from 'next/image'
import { navigation, services, contact } from '@/data/services'
import { origin, org } from '@/lib/seo'
export const metadata = {
  metadataBase: origin,
  title: { default: 'Cloud Core', template: '%s | Cloud Core' },
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body id="top">
        <a href="#main" className="skip">
          Skip to content
        </a>
        <Header />
        <Motion />
        <main id="main">{children}</main>
        <footer>
          <div className="foot">
            <div>
              <Image width={260} height={85} src="/brand/white.png" alt="Cloud Core" />
              <Link href="/contact">Start a Project</Link>
              {contact.email && <a href={'mailto:' + contact.email}>{contact.email}</a>}
              {contact.socials.map((s) => (
                <a key={s.url} href={s.url}>
                  {s.label}
                </a>
              ))}
            </div>
            <div>
              <p className="label">Explore</p>
              {navigation.map(([label, path]) => (
                <Link href={path} key={path}>
                  {label}
                </Link>
              ))}
            </div>
            <div>
              <p className="label">Expertise</p>
              {services.map((s) => (
                <Link key={s.slug} href={'/services/' + s.slug}>
                  {s.name}
                </Link>
              ))}
            </div>
            <a href="#top" className="toTop">
              Back to top <ArrowUp size={18} />
            </a>
          </div>
          <p className="word">Cloud Core</p>
          <div className="flex flex-wrap gap-5">
            <span className="mr-auto">&copy; {new Date().getFullYear()} Cloud Core</span>
            <Link href="/privacy-policy">Privacy policy</Link>
            <Link href="/terms">Terms</Link>
          </div>
        </footer>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(org) }}
        />
      </body>
    </html>
  )
}

