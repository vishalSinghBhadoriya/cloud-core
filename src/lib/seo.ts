const production = process.env.NODE_ENV === 'production'
const configured = process.env.SITE_URL
export const origin = new URL(
  production && (!configured || new URL(configured).hostname === 'localhost')
    ? 'https://cloud-core-six.vercel.app'
    : configured || 'http://localhost:3000',
)
export function seo(path: string, title: string, description: string) {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, images: ['/brand/social.png'] },
  }
}
export const org = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Cloud Core',
  url: origin.href,
  logo: new URL('/brand/color.png', origin).href,
}
