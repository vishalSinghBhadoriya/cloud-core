'use client'
import { useRef, useState } from 'react'
import Image from 'next/image'
import dynamic from 'next/dynamic'
import { Scan, Combine } from 'lucide-react'
import './engine.css'
const Scene = dynamic(() => import('./Scene'), { ssr: false })
export default function Engine({ story = false }: { story?: boolean }) {
  const host = useRef<HTMLDivElement>(null)
  const { visible, available } = useEngineVisible(host, story),
    [explode, set] = useState(false),
    [ready, loaded] = useState(false)
  return (
    <div ref={host} className={'engine ' + (story ? 'sequence' : '')}>
      <div
        className="drawing"
        role="img"
        aria-label="Cloud Core Engine, three interwoven titanium and ceramic arches around a blue core"
      >
        <svg viewBox="0 0 600 600" aria-hidden="true">
          <circle cx="300" cy="300" r="277" strokeDasharray="3 5" />
          {[64, 536].flatMap((x) =>
            [90, 510].map((y) => (
              <path key={x + '-' + y} d={'M' + (x - 6) + ' ' + y + 'h12m-6 -6v12'} />
            )),
          )}
        </svg>
        <div className="shadowEngine" />
        {story && (
          <div className="componentTags" aria-hidden="true">
            <span>Design</span>
            <span>Engineering</span>
            <span>Infrastructure</span>
          </div>
        )}
        <div className="render">
          {(!visible || !ready) && (
            <Image
              alt=""
              src="/images/engine.webp"
              fill
              preload={!story}
              fetchPriority={story ? 'auto' : 'high'}
              sizes={story ? '(max-width: 850px) 68vw, 40vw' : '(max-width: 500px) 90vw, (max-width: 850px) 460px, 49vw'}
            />
          )}
          {visible && <Scene story={story} explode={explode} loaded={loaded} />}
        </div>
      </div>
      {!story && (
        <div className="instrument">
          <span className="label">Cloud Core Engine</span>
          {available && (
            <button aria-pressed={explode} onClick={() => set(!explode)}>
              {explode ? <Combine size={18} /> : <Scan size={18} />}
              {visible && !ready ? 'Loading 3D…' : explode ? 'Assemble' : 'Exploded view'}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
import { useEngineVisible } from '@/hooks/useEngineVisible'
