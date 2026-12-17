'use client'
import Link from 'next/link'
export function Magnetic() {
  return (
    <Link
      className="btn"
      href="/contact"
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches)
          return
        const r = e.currentTarget.getBoundingClientRect()
        e.currentTarget.style.transform =
          'translate(' +
          (e.clientX - r.left - r.width / 2) * 0.08 +
          'px,' +
          (e.clientY - r.top - r.height / 2) * 0.13 +
          'px)'
      }}
      onPointerLeave={(e) => {
        e.currentTarget.style.transform = ''
      }}
    >
      Start a Project
    </Link>
  )
}
