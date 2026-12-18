'use client'
import { usePathname } from 'next/navigation'
import { useEffect } from 'react'
export default function Motion() {
  const path = usePathname()
  useEffect(() => {
    let active = true,
      cleanup = () => {}
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    async function init() {
      cleanup()
      if (media.matches) return
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ])
      if (!active || media.matches) return
      gsap.registerPlugin(ScrollTrigger)
      const ctx = gsap.context(() => {
        const image = document.querySelector('.architecture img')
        if (image && innerWidth > 850)
          gsap.fromTo(
            image,
            { yPercent: -5 },
            {
              yPercent: 5,
              ease: 'none',
              scrollTrigger: {
                trigger: image.parentElement,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            },
          )
        for (const el of document.querySelectorAll(
          '.manifesto h2,.architecture,.previewArt,.beliefs p',
        )) {
          gsap.from(el, {
            scrollTrigger: { trigger: el, start: 'top 90%', once: true },
            duration: 0.75,
            y: innerWidth < 851 ? 12 : 32,
            clipPath: 'inset(0 0 20% 0)',
            ease: 'power3.out',
          })
        }
      })
      cleanup = () => ctx.revert()
    }
    window.addEventListener('scroll', init, { once: true })
    media.addEventListener('change', init)
    return () => {
      window.removeEventListener('scroll', init)
      active = false
      cleanup()
      media.removeEventListener('change', init)
    }
  }, [path])
  return null
}
