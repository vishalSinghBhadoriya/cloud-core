import { z } from 'zod'
export const statuses = [
  'New',
  'Contacted',
  'In Discussion',
  'Proposal Sent',
  'Negotiation',
  'Converted',
  'Lost',
] as const
export const types = {
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
}
export const limit = 5 * 1024 * 1024
export const attachment = z.object({
  ext: z.enum(['pdf', 'docx', 'png', 'jpg', 'jpeg']),
  size: z.number().int().positive().max(limit),
})
export type Attachment = z.infer<typeof attachment>
export type Founder = { id: string; name: string; active: boolean }
export type Lead = {
  id: string
  reference: string
  created_at: string
  name: string
  email: string
  company: string
  phone: string | null
  services: string[]
  description: string
  budget: string
  timeline: string
  attachment: string | null
  status: (typeof statuses)[number]
  founder_id: string | null
  follow_up: string | null
  revision: number
}
export type Detail = Lead & {
  clientMailEnabled: boolean
  lead_notes: { body: string; created_at: string; founder_id: string }[]
  lead_activity: { event: string; created_at: string; founder_id: string | null }[]
  lead_notifications: { audience: string; state: string; attempts: number }[]
}
