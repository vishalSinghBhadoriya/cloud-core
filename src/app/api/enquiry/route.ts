import { submit } from '@/lib/server/submit'
export const runtime = 'nodejs'
export async function POST(req: Request) {
  return submit(req)
}
