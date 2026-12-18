import { founder } from '@/lib/server/founders'
import { Login, Dashboard } from './Dashboard'
import './admin.css'
export const dynamic = 'force-dynamic'
export const metadata = { title: 'Founder dashboard', robots: { index: false, follow: false } }
export default async function Admin() {
  const actor = await founder()
  return (
    <section className="admin blocker">
      {actor ? <Dashboard name={actor.name} /> : <Login />}
    </section>
  )
}
