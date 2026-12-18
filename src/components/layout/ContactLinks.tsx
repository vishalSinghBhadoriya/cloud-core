import { Mail, Phone } from 'lucide-react'
import { contact } from '@/data/services'

export default function ContactLinks() {
  return (
    <address className="directContact" aria-label="Contact Cloud Core">
      <a href={'mailto:' + contact.email}>
        <Mail size={18} aria-hidden="true" />
        {contact.email}
      </a>
      <div>
        {contact.phones.map((number) => (
          <a key={number} href={'tel:+91' + number.replaceAll(' ', '')}>
            <Phone size={16} aria-hidden="true" />
            +91 {number}
          </a>
        ))}
      </div>
    </address>
  )
}
