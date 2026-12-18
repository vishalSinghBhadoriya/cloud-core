import { origin } from '@/lib/seo'
export default function robots() {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/api/', '/admin'] },
    sitemap: new URL('/sitemap.xml', origin).href,
  }
}
