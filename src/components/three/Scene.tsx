'use client'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment } from '@react-three/drei'
import { build, studio, lighting, rest } from './sculpture'
import { useEffect, useMemo, useRef } from 'react'
import * as T from 'three'
type Props = { explode: boolean; story: boolean; loaded: (v: boolean) => void }
function Model({ story, explode, loaded }: Props) {
  const low = useThree((s) => s.size.width < 480)
  const root = useRef<T.Group>(null)
  const model = useMemo(() => build(low), [low])
  const canvas = useThree((s) => s.gl.domElement),
    invalidate = useThree((s) => s.invalidate)
  const state = useRef({ x: 0, y: 0, p: 0, start: 0, spread: 0, ready: false })
  useEffect(() => {
    const s = state.current
    function move(e: PointerEvent) {
      if (!low && !story && e.pointerType === 'mouse') {
        s.x = e.clientX / innerWidth - 0.5
        s.y = e.clientY / innerHeight - 0.5
        invalidate()
      }
    }
    function scroll() {
      const section = canvas.closest('section')!
      const rect = section.getBoundingClientRect()
      const first = section.querySelector('li')?.getBoundingClientRect()
      const last = section.querySelector('li:last-child')?.getBoundingClientRect()
      s.p = story
        ? first && last
          ? T.MathUtils.clamp(
              (innerHeight * (innerWidth <= 850 ? 0.65 : 0.5) - first.top) /
                Math.max(1, last.top - first.top),
              0,
              1,
            )
          : 0
        : Math.min(1, -rect.top / innerHeight)
      invalidate()
    }
    function lost() {
      s.ready = false
      loaded(false)
    }
    scroll()
    if (!low && !story && matchMedia('(pointer:fine)').matches)
      window.addEventListener('pointermove', move)
    window.addEventListener('scroll', scroll)
    canvas.addEventListener('webglcontextlost', lost)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('scroll', scroll)
      canvas.removeEventListener('webglcontextlost', lost)
    }
  }, [canvas, invalidate, loaded, low, story])
  useEffect(
    () => () => {
      model.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose()
          o.material.dispose()
        }
      })
    },
    [model],
  )
  useEffect(() => {
    invalidate()
  }, [explode, invalidate])
  useFrame(({ camera, clock }, dt) => {
    const model = root.current
    if (!model) return
    const s = state.current
    if (!s.ready) {
      s.ready = true
      s.start = clock.elapsedTime
      loaded(true)
    }
    const t = clock.elapsedTime - s.start
    let pending = false
    function ease(a: number, b: number) {
      if (Math.abs(a - b) > 0.0005) pending = true
      return T.MathUtils.damp(a, b, 6, Math.min(0.05, dt))
    }
    s.spread = ease(s.spread, explode ? 1 : story ? Math.sin(Math.PI * s.p) ** 2 : 0)
    model.rotation.set(
      ease(model.rotation.x, rest[0] + s.y * 0.23 + s.p * 0.32),
      ease(model.rotation.y, rest[1] + s.x * 0.33 + (story ? s.p * 0.94 : 0)),
      ease(model.rotation.z, rest[2] + s.p * 0.74),
    )
    camera.position.setZ(ease(camera.position.z, 11.6 + s.spread * 3.45))
    model.children.slice(0, 3).forEach((part, i) => {
      const a = part.rotation.z
      part.position.set(
        -Math.sin(a) * s.spread * 1.04,
        Math.cos(a) * s.spread * 1.04,
        (i - 1) * s.spread * 0.45,
      )
    })
    model.children[3].position.z = s.spread * 0.82
    if (pending || t < 1) invalidate()
  })
  return <primitive ref={root} object={model} />
}
function Studio() {
  const environment = useMemo(() => studio(), []),
    lights = useMemo(() => lighting(), [])
  useEffect(() => () => environment.dispose(), [environment])
  return (
    <>
      <Environment map={environment} />
      <primitive object={lights} />
    </>
  )
}
export default function Scene(props: Props) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[
        1,
        typeof window !== 'undefined' && matchMedia('(pointer:coarse), (max-width: 600px)').matches
          ? 1.15
          : 1.5,
      ]}
      gl={{ alpha: true, antialias: true }}
      camera={{ position: [0, 0, 12], fov: 33 }}
    >
      <Studio />
      <Model {...props} />
    </Canvas>
  )
}
