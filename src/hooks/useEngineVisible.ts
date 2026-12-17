import { useState, useEffect, type RefObject } from 'react'
let supported: boolean | undefined
function supportsGL() {
  if (supported !== undefined) return supported
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    supported = !!gl
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return supported
  } catch {
    return false
  }
}
export function useEngineVisible(host: RefObject<HTMLDivElement | null>, story: boolean) {
  const [visible, show] = useState(false)
  const [available, enable] = useState(false)
  useEffect(() => {
    const element = host.current!,
      motion = matchMedia('(prefers-reduced-motion: reduce)')
    let active = false,
      requested = story
    function check() {
      const allowed = active && !motion.matches && !document.hidden
      const capable = allowed && (!requested || supportsGL())
      enable(capable)
      show(capable && requested)
    }
    function activate() {
      if (requested || motion.matches) return
      requested = true
      check()
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        active = entry.isIntersecting
        check()
      },
      { rootMargin: '80px' },
    )
    observer.observe(element)
    // Keep the first frame light on touch devices until a visitor engages.
    if (matchMedia('(pointer:fine)').matches)
      window.addEventListener('pointermove', activate, { once: true })
    element.addEventListener('click', activate)
    element.addEventListener('focusin', activate)
    motion.addEventListener('change', check)
    document.addEventListener('visibilitychange', check)
    return () => {
      observer.disconnect()
      window.removeEventListener('pointermove', activate)
      element.removeEventListener('click', activate)
      element.removeEventListener('focusin', activate)
      motion.removeEventListener('change', check)
      document.removeEventListener('visibilitychange', check)
    }
  }, [host, story])
  return { visible, available }
}
