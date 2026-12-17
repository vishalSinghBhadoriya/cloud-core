'use client'
import { useState } from 'react'
const layers = [
  [
    'Design & user experience',
    'We map the steps a person takes and test a prototype before committing to an interface.',
  ],
  [
    'Software engineering',
    'We connect those interactions to application logic, APIs and data, with tests for the paths people rely on.',
  ],
  [
    'Cloud & infrastructure',
    'We automate deployment and monitor the running product so the team can spot issues and ship changes safely.',
  ],
]
export default function Disciplines() {
  const [active, select] = useState(0)
  return (
    <section className="blocker disciplines">
      <p className="label">03 / Capabilities</p>
      <h2>
        Three disciplines.
        <br />
        One team.
      </h2>
      <div className="split">
        <svg aria-hidden="true" viewBox="0 0 400 340">
          {layers
            .map(([name], i) => (
              <g
                key={name}
                className={active === i ? 'lit' : ''}
                transform={'translate(0 ' + i * 72 + ')'}
              >
                <path d="M18 88 L200 164 382 88 V110 L200 188 18 110Z" fill="currentColor" />
                <path
                  d="M18 88 L200 12 382 88 200 164Z"
                  stroke="var(--paper)"
                  fill="currentColor"
                />
                <path d="M18 88 L200 164 V188 L18 110Z" fill="#0003" />
                <path d="M200 36L324 88 200 140 76 88Z" stroke="white" opacity=".65" fill="none" />
              </g>
            ))
            .reverse()}
        </svg>
        <div>
          {layers.map(([name, description], i) => (
            <div key={name}>
              <button type="button" aria-pressed={active === i} onClick={() => select(i)}>
                0{i + 1} / {name}
              </button>
              {active === i && <p aria-live="polite">{description}</p>}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
