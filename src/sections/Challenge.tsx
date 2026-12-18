'use client'
import Script from 'next/script'
import { useEffect, useRef, useState } from 'react'
type Widget = {
  render: (el: HTMLElement, options: Record<string, unknown>) => string
  remove: (id: string) => void
}
declare global {
  interface Window {
    turnstile?: Widget
  }
}
export default function Challenge({ onToken }: { onToken: (s: string) => void }) {
  const el = useRef<HTMLDivElement>(null)
  const [ready, set] = useState(false),
    [failed, fail] = useState(false)
  const key = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
  useEffect(() => {
    if (!key || !ready || !el.current || !window.turnstile) return
    const api = window.turnstile
    const id = api.render(el.current, {
      sitekey: key,
      action: 'enquiry',
      size: 'compact',
      theme: 'light',
      callback: (s: string) => {
        fail(false)
        onToken(s)
      },
      'expired-callback': () => {
        onToken('')
        fail(true)
      },
      'error-callback': () => {
        fail(true)
        onToken('')
      },
    })
    return () => {
      api.remove(id)
    }
  }, [ready, key, onToken])
  if (!key) return <p role="status">Online submissions are temporarily unavailable.</p>
  return (
    <div>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        onReady={() => set(true)}
        onError={() => fail(true)}
      />
      <div ref={el} />
      {failed && (
        <p role="alert">Verification unavailable or expired. Go back one step and try again.</p>
      )}
    </div>
  )
}
