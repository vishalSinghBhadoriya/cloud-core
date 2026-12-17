import { origin } from '@/lib/seo'
import { services } from '@/data/services'
import { projects } from '@/data/projects'
export default function sitemap() {
  return [
    '',
    'about',
    'services',
    'work',
    'process',
    'contact',
    'privacy-policy',
    'terms',
    ...services.map((s) => 'services/' + s.slug),
    ...projects.map((p) => 'work/' + p.slug),
  ].map((p) => ({ url: new URL('/' + p, origin).href }))
}
