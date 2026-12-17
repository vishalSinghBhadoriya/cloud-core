'use client'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react'
export default function Explorer({ names, children }: { names: string[]; children: ReactNode[] }) {
  const [active, select] = useState(0)
  const tabs = useRef<HTMLDivElement>(null)
  const [horizontal, setHorizontal] = useState(false)
  useEffect(() => {
    const media = matchMedia('(max-width: 850px)')
    const sync = () => setHorizontal(media.matches)
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])
  function move(index: number) {
    const next = (index + names.length) % names.length
    select(next)
    const tab = tabs.current?.querySelectorAll('button')[next]
    tab?.focus({ preventScroll: true })
    tab?.scrollIntoView({ block: 'nearest', inline: 'center' })
  }
  return (
    <div className="explorer">
      <div
        className="tablist"
        ref={tabs}
        role="tablist"
        aria-label="Services"
        aria-orientation={horizontal ? 'horizontal' : 'vertical'}
        onKeyDown={(e) => {
          const next: Record<string, number> = {
            ArrowLeft: active - 1,
            ArrowRight: active + 1,
            ArrowDown: active + 1,
            ArrowUp: active - 1,
            Home: 0,
            End: names.length - 1,
          }
          if (Object.hasOwn(next, e.key)) {
            e.preventDefault()
            move(next[e.key])
          }
        }}
      >
        {names.map((name, i) => (
          <button
            key={name}
            id={'service-' + i}
            role="tab"
            aria-selected={active === i}
            aria-controls={'detail-' + i}
            tabIndex={i === active ? 0 : -1}
            onClick={() => select(i)}
          >
            <small>0{i + 1}</small>
            {name}
            <ArrowUpRight />
          </button>
        ))}
      </div>
      <div className="servicePanels">
        <div className="panelControls">
          <button aria-label="Previous service" onClick={() => move(active - 1)}>
            <ChevronLeft />
          </button>
          <button aria-label="Next service" onClick={() => move(active + 1)}>
            <ChevronRight />
          </button>
        </div>
        {children.map((child, i) => (
          <div
            className="panel"
            key={names[i]}
            id={'detail-' + i}
            role="tabpanel"
            aria-labelledby={'service-' + i}
            hidden={active !== i}
          >
            {child}
          </div>
        ))}
      </div>
    </div>
  )
}
