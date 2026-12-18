import { projects } from '@/data/projects'
import { origin } from '@/lib/seo'
import { services } from '@/data/services'
export default function sitemap() {
  return [
    '',
    'about',
    'work',
    ...projects.map((p) => 'work/' + p.slug),
    'services',
    'process',
    'contact',
    'privacy-policy',
    'terms',
    ...services.map((s) => 'services/' + s.slug),
  ].map((p) => ({ url: new URL('/' + p, origin).href }))
}
