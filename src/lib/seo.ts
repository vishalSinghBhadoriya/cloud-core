export const origin = new URL(process.env.SITE_URL || 'http://localhost:3000')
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
