'use client'
import { useEffect, useRef, useState } from 'react'
import { stages } from '@/data/services'
export default function StageControl() {
  const panel = useRef<HTMLDivElement>(null)
  const [active, set] = useState(0)
  useEffect(() => {
    const items = Array.from(panel.current!.closest('.story')!.querySelectorAll<HTMLElement>('li'))
    let frame = 0
    function update() {
      frame = 0
      const line = innerHeight * (innerWidth <= 850 ? 0.65 : 0.5)
      const index = items.reduce(
        (last, item, i) => (item.getBoundingClientRect().top <= line ? i : last),
        0,
      )
      items.forEach((item, i) => item.toggleAttribute('data-current', index === i))
      set(index)
    }
    function queue() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', queue)
    }
  }, [])
  return (
    <div ref={panel} className="stageControl" role="group" aria-label="Jump to a project stage">
      <p>
        <strong>0{active + 1}</strong> / 06 <span>{stages[active][0]}</span>
      </p>
      <div>
        {stages.map(([label], i) => (
          <a
            key={label}
            title={label}
            aria-label={label}
            aria-current={active === i ? 'step' : undefined}
            href={'#phase-' + i}
          />
        ))}
      </div>
    </div>
  )
}
