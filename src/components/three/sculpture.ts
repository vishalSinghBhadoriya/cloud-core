import * as T from 'three'

// The cross section follows a closed, swept arch. Opposite ends rise and
// fall through the shared plane so adjacent arches pass over one another.
function archPath() {
  const path = new T.Shape()
  path.moveTo(0, 2.72)
  path.bezierCurveTo(1.38, 2.72, 2.14, 1.78, 2.14, 1.04)
  path.bezierCurveTo(2.14, 0.37, 1.54, 0.36, 0.92, 0.71)
  path.bezierCurveTo(0.26, 1.08, -0.26, 1.08, -0.92, 0.71)
  path.bezierCurveTo(-1.54, 0.36, -2.14, 0.37, -2.14, 1.04)
  path.bezierCurveTo(-2.14, 1.78, -1.38, 2.72, 0, 2.72)
  return path
}
function sweep(
  path: T.Shape,
  low: boolean,
  halfWidth: number,
  halfDepth: number,
  radius: number,
  offset: number,
) {
  const segments = low ? 84 : 180
  const bevel = low ? 3 : 6
  const profile: number[][] = []
  for (let side = 0; side < 4; side++) {
    const sx = side === 0 || side === 3 ? 1 : -1,
      sy = side < 2 ? 1 : -1
    for (let k = 0; k <= bevel; k++) {
      const angle = ((side + k / bevel) * Math.PI) / 2
      profile.push([
        sx * (halfWidth - radius) + radius * Math.cos(angle),
        sy * (halfDepth - radius) + radius * Math.sin(angle),
        Math.cos(angle),
        Math.sin(angle),
      ])
    }
  }
  const length = profile.length
  const positions: number[] = [],
    normals: number[] = [],
    indices: number[] = [],
    colors: number[] = []
  for (let i = 0; i < segments; i++) {
    const u = i / segments
    const p = path.getPointAt(u),
      tangent = path.getTangentAt(u)
    const along = new T.Vector3(tangent.x, tangent.y, tangent.x * 0.39).normalize()
    const up = new T.Vector3(-0.39, 0, 1).normalize()
    const outward = new T.Vector3().crossVectors(up, along)
    const twist = 0.25 * Math.sin(2 * Math.PI * u) - 0.13
    outward.applyAxisAngle(along, twist)
    up.applyAxisAngle(along, twist)
    const origin = new T.Vector3(p.x, p.y, p.x * 0.39)
    for (const [j, [x, z, nx, nz]] of profile.entries()) {
      const v = origin
        .clone()
        .addScaledVector(outward, x)
        .addScaledVector(up, z + offset)
      positions.push(v.x, v.y, v.z)
      const n = outward.clone().multiplyScalar(nx).addScaledVector(up, nz)
      normals.push(n.x, n.y, n.z)
      const ao =
        (0.42 + 0.58 * T.MathUtils.smoothstep(v.length(), 0.9, 2.3)) *
        (0.6 + 0.4 * T.MathUtils.smoothstep(v.z, -0.8, 0.35))
      colors.push(ao, ao, ao)
      const a = i * length + j,
        b = i * length + ((j + 1) % length),
        c = ((i + 1) % segments) * length + j,
        d = ((i + 1) % segments) * length + ((j + 1) % length)
      indices.push(a, b, c, c, b, d)
    }
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  return geometry
}
export function build(low: boolean) {
  const model = new T.Group(),
    path = archPath()
  const finish = (color: string, metalness: number, roughness: number) =>
    new T.MeshStandardMaterial({ color, metalness, roughness, vertexColors: true })
  const titanium = finish('#babbb9', 0.9, 0.27),
    ceramic = finish('#d8d7cf', 0.23, 0.26),
    graphite = finish('#404348', 0.82, 0.34),
    edge = finish('#edece8', 0.96, 0.17)
  const face = sweep(path, low, 0.315, 0.192, 0.075, 0.258)
  const back = sweep(path, low, 0.308, 0.16, 0.052, -0.29)
  const spine = sweep(path, low, 0.285, 0.115, 0.02, -0.035)
  const trim = sweep(path, low, 0.312, 0.026, 0.012, 0.031)
  const blade = sweep(path, true, 0.306, 0.012, 0.006, -0.038)
  for (let i = 0; i < 3; i++) {
    const part = new T.Group()
    part.rotation.z = (i * Math.PI * 2) / 3
    part.add(
      new T.Mesh(face, i === 1 ? titanium : ceramic),
      new T.Mesh(back, titanium),
      new T.Mesh(spine, graphite),
      new T.Mesh(trim, edge),
    )
    for (let j = 0; j < (low ? 2 : 3); j++) {
      const rib = new T.Mesh(blade, titanium)
      rib.position.z = -0.034 * j
      part.add(rib)
    }
    model.add(part)
  }
  const core = new T.Mesh(
    new T.SphereGeometry(0.745, low ? 40 : 80, low ? 24 : 56),
    new T.MeshStandardMaterial({ color: '#003be8', metalness: 0.42, roughness: 0.105 }),
  )
  model.add(core)
  model.rotation.set(0.24, -0.26, -0.12)
  return model
}

// Linear studio reflection map. Broad white panels and narrow flags
// give curved metal edges readable highlights without an external HDR file.
export function studio() {
  const w = 512,
    h = 256,
    pixels = new Float32Array(w * h * 4)
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const u = x / w,
        v = y / h
      const strip = (center: number, width: number) =>
        Math.exp(-Math.pow(Math.abs(u - center) / width, 8))
      const light =
        0.055 +
        0.45 * v +
        3.1 * strip(0.9, 0.058) +
        1.65 * strip(0.34, 0.1) +
        2.6 * strip(0.63, 0.026) +
        2.2 * Math.pow(v, 5)
      const intensity = light * 0.65 * (1 - 0.86 * Math.exp(-Math.pow((v - 0.45) / 0.085, 4)))
      pixels.set([intensity, intensity * 1.005, intensity * 1.025, 1], 4 * (y * w + x))
    }
  const map = new T.DataTexture(pixels, w, h, T.RGBAFormat, T.FloatType)
  map.mapping = T.EquirectangularReflectionMapping
  map.needsUpdate = true
  return map
}
export function lighting() {
  const rig = new T.Group()
  const key = new T.DirectionalLight(0xfffbef, 1.25),
    fill = new T.DirectionalLight(0xdbeaff, 0.36)
  key.position.set(-5, 8, 4)
  fill.position.set(6, 1, 3)
  rig.add(key, fill, new T.AmbientLight(0xffffff, 0.23))
  return rig
}
export const rest = [0.31, -0.36, -0.18] as const
