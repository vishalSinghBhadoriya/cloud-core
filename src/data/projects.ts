export type Project = {
  title: string
  slug: string
  category: string
  type: 'Concept' | 'Commercial'
  description: string
  cover: string
  gallery: string[]
  video?: string
  technologies: string[]
  challenge: string
  solution: string
  features: string[]
  process: string
  outcomes?: string
  live?: string
  github?: string
  services: string[]
}
export const projects: Project[] = []
export type Insight = {
  slug: string
  title: string
  published: string
  body: string
  author: string
}
