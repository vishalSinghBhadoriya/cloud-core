import { z } from 'zod'
import { services } from '@/data/services'
const line = z
  .string()
  .trim()
  .min(1, 'Please fill in this field.')
  .max(120)
  .regex(/^[^\r\n]+$/)
export const schema = z.object({
  name: line,
  email: z.email('Enter a valid email address.').max(254),
  company: line,
  phone: z
    .string()
    .trim()
    .max(32)
    .regex(/^[+() .0-9-]*$/, 'Check the phone number.')
    .optional(),
  services: z
    .array(z.enum(services.map((s) => s.name)))
    .min(1, 'Select at least one service.')
    .max(8),
  budget: line,
  timeline: line,
  description: z.string().trim().min(10, 'Please add at least 10 characters.').max(3000),
  consent: z.boolean().refine(Boolean, 'Please confirm your consent.'),
  website: z.string().max(0),
})
export type Brief = z.infer<typeof schema>
