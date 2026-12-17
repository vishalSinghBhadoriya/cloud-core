'use client'
import { useRef, useState, useEffect } from 'react'
import Link from 'next/link'

import Image from 'next/image'
import { ChevronDown, Menu, X } from 'lucide-react'
import { services, navigation } from '@/data/services'
export default function Header() {
  const [open, set] = useState(false),
    dialog = useRef<HTMLDialogElement>(null),
    toggle = useRef<HTMLButtonElement>(null),
    header = useRef<HTMLElement>(null)
  useEffect(() => {
    function outside(e: Event) {
      if (!header.current?.contains(e.target as Node)) set(false)
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [])
  function close() {
    set(false)
    dialog.current?.close()
  }
  const links = navigation.slice(1).map(([label, path]) => (
    <Link href={path} key={path}>
      {label}
    </Link>
  ))
  const cta = (
    <Link className="btn ink" href="/contact">
      Start a Project
    </Link>
  )
  return (
    <header
      ref={header}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) set(false)
      }}
      onKeyDown={(e) => {
        if (open && e.key === 'Escape') {
          set(false)
          toggle.current?.focus()
        }
      }}
      onClick={(e) => {
        if ((e.target as Element).closest('a')) close()
      }}
    >
      <Link href="/" aria-label="Cloud Core home">
        <Image
          priority
          width={210}
          height={52}
          src="/brand/color.png"
          alt="Cloud Core IT & Digital Solutions"
        />
      </Link>
      <nav>
        <button ref={toggle} aria-expanded={open} onClick={() => set(!open)}>
          Expertise <ChevronDown size={16} />
        </button>
        {open && (
          <div className="mega">
            <Link href="/services">All expertise</Link>
            {services.map((s) => (
              <Link key={s.slug} href={'/services/' + s.slug}>
                {s.name}
                <small>{s.description}</small>
              </Link>
            ))}
          </div>
        )}
        {links}
      </nav>
      {cta}
      <button className="mobile" aria-label="Open menu" onClick={() => dialog.current?.showModal()}>
        <Menu />
      </button>
      <dialog ref={dialog}>
        <button aria-label="Close menu" onClick={close}>
          <X />
        </button>
        <Link href="/services">Expertise</Link>
        {links}
        {cta}
      </dialog>
    </header>
  )
}
