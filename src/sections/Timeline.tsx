import { useState, useRef } from 'react'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'

function stamp(d: Date) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-')
}
const label = (d: Date) => d.toLocaleDateString('en-GB', { dateStyle: 'long' })
export default function Timeline({
  value,
  onChange,
  trigger,
}: {
  value: string
  onChange: (s: string) => void
  trigger: (el: HTMLButtonElement | null) => void
}) {
  const [open, setOpen] = useState(false)
  const [cursor, setCursor] = useState(new Date())
  const panel = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const today = stamp(new Date())
  const y = cursor.getFullYear(),
    m = cursor.getMonth(),
    day = cursor.getDate()
  const first = new Date(y, m, 1),
    count = new Date(y, m + 1, 0).getDate()
  const selected = value && value !== 'Flexible' ? new Date(value + 'T12:00') : null
  function move(d: Date, focus = true) {
    setCursor(stamp(d) < today ? new Date() : d)
    if (focus)
      requestAnimationFrame(() =>
        panel.current?.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus(),
      )
  }
  function month(delta: number, focus = true) {
    move(new Date(y, m + delta, Math.min(day, new Date(y, m + delta + 1, 0).getDate())), focus)
  }
  function close() {
    setOpen(false)
    button.current?.focus()
  }
  return (
    <div
      className="timeline"
      onKeyDown={(e) => {
        if (open && e.key === 'Escape') {
          e.preventDefault()
          close()
        }
      }}
    >
      <span id="completion">Expected completion</span>
      <button
        type="button"
        ref={(el) => {
          button.current = el
          trigger(el)
        }}
        aria-labelledby="completion chosen"
        aria-expanded={open}
        onClick={() => {
          if (!open) move(selected || new Date())
          setOpen(!open)
        }}
      >
        <span id="chosen">{selected ? label(selected) : value || 'Choose a date'}</span>
        <CalendarDays size={20} />
      </button>
      {open && (
        <div ref={panel} className="calendar" role="group" aria-label="Completion calendar">
          <div>
            <button
              type="button"
              aria-label="Previous month"
              disabled={stamp(first) <= today}
              onClick={() => month(-1, false)}
            >
              <ChevronLeft />
            </button>
            <strong aria-live="polite">
              {first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
            </strong>
            <button type="button" aria-label="Next month" onClick={() => month(1, false)}>
              <ChevronRight />
            </button>
          </div>
          <section aria-label="Days">
            {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((s) => (
              <small key={s}>{s}</small>
            ))}
            {Array.from({ length: count }, (_, i) => {
              const d = new Date(y, m, i + 1),
                key = stamp(d)
              return (
                <button
                  type="button"
                  key={key}
                  style={i === 0 ? { gridColumnStart: ((first.getDay() + 6) % 7) + 1 } : undefined}
                  disabled={key < today}
                  tabIndex={day === i + 1 ? 0 : -1}
                  aria-label={label(d)}
                  aria-pressed={value === key}
                  aria-current={today === key ? 'date' : undefined}
                  onClick={() => {
                    onChange(key)
                    close()
                  }}
                  onKeyDown={(e) => {
                    const shift: Record<string, number> = {
                      ArrowLeft: -1,
                      ArrowRight: 1,
                      ArrowUp: -7,
                      ArrowDown: 7,
                      Home: 1 - day,
                      End: count - day,
                    }
                    if (e.key in shift) move(new Date(y, m, day + shift[e.key]))
                    else if (e.key === 'PageUp' || e.key === 'PageDown')
                      month(e.key === 'PageUp' ? -1 : 1)
                    else return
                    e.preventDefault()
                  }}
                >
                  {i + 1}
                </button>
              )
            })}
          </section>
        </div>
      )}
      <button
        type="button"
        aria-pressed={value === 'Flexible'}
        onClick={() => {
          onChange('Flexible')
          setOpen(false)
        }}
      >
        I’m flexible
      </button>
    </div>
  )
}
