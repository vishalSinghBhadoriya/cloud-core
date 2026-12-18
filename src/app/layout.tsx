import Footer from '@/components/layout/Footer'
import '@fontsource-variable/manrope'
import '@fontsource-variable/space-grotesk'
import '@fontsource/ibm-plex-mono/latin-400.css'
import '@/styles/site.css'
import '@/styles/layout.css'
import '@/styles/home.css'
import '@/styles/pages.css'
import '@/styles/sections.css'
import '@/styles/portfolio.css'
import Motion from '@/animations/Motion'
import Header from '@/components/layout/Header'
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
        <Footer />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(org) }}
        />
      </body>
    </html>
  )
}
