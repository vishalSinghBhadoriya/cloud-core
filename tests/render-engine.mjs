import { chromium } from 'playwright-core'
import ts from 'typescript'
import { readFileSync } from 'node:fs'
import sharp from 'sharp'
const code = ts
  .transpileModule(readFileSync('src/components/three/sculpture.ts', 'utf8'), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
  })
  .outputText.replace("'three'", "'/three.module.js'")
const browser = await chromium.launch({ channel: 'msedge', args: ['--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage()
  await page.route('http://localhost:7999/**', (route) => {
    const name = new URL(route.request().url()).pathname.slice(1)
    if (!name) return route.fulfill({ body: '<body></body>', contentType: 'text/html' })
    if (name === 'model.js') return route.fulfill({ body: code, contentType: 'text/javascript' })
    return route.fulfill({
      path: 'node_modules/three/build/' + name,
      contentType: 'text/javascript',
    })
  })
  await page.goto('http://localhost:7999')
  const data = await page.evaluate(async () => {
    const T = await import('/three.module.js')
    const { build, lighting, studio, rest } = await import('/model.js')
    const model = build(false)
    const renderer = new T.WebGLRenderer({
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: true,
    })
    renderer.setSize(1440, 1440)
    const scene = new T.Scene(),
      cam = new T.PerspectiveCamera(33, 1, 0.1, 100)
    cam.position.z = 11.6
    scene.environment = studio()
    scene.add(model, lighting())
    model.rotation.set(...rest)
    renderer.render(scene, cam)
    return renderer.domElement.toDataURL()
  })
  const img = Buffer.from(data.split(',')[1], 'base64')
  console.log(
    await sharp(img).resize(1080).webp({ quality: 90 }).toFile('public/images/engine.webp'),
  )
  await sharp(img).resize(560).flatten({ background: '#edede6' }).png().toFile('.qa-art.png')
} finally {
  await browser.close()
}
