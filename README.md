# Cloud Core

Premium IT and digital solutions agency website built with Next.js, TypeScript, Three.js and GSAP.

The App Router serves the website and handles `POST /api/enquiry` through Resend. The interactive scene uses React Three Fiber.

## Local development

Use Node 22.13 or a compatible newer LTS release. Run `npm ci`, copy `.env.example` to `.env.local`, then run `npm run dev`. Open http://localhost:3000. Missing mail configuration deliberately returns HTTP 503 after validation. No local submissions are stored or logged.

## Production deployment

Connect the private repository to a full Next.js host using branch `main` and the repository root. Install with `npm ci` including development dependencies, build with `npm run build`, and use the host's Next.js runtime or `npm start` on a Node server. On a self-managed server, set `PORT` in the process environment and forward HTTPS traffic to that port. Keep the production build, public assets and installed dependencies together.

Only `.env.example` belongs in Git. Configure real values in the hosting environment and keep mail settings server-only. Never prefix them with `NEXT_PUBLIC_`.

| Variable | Production value |
| --- | --- |
| `SITE_URL` | Public HTTPS origin at build time for canonical links and sitemap |
| `RESEND_API_KEY` | Server secret with email sending access |
| `ENQUIRY_FROM` | Sender on a verified Resend domain |
| `ENQUIRY_TO` | Monitored recipient inbox |
| `TRUSTED_IP_HEADER` | Optional client IP header set by a trusted proxy |

## Release checklist

1. Run `npm run lint`, `npm run check` and `npm run build`. Run `npm start` to preview the production output.
2. Verify the homepage, static assets, `/robots.txt` and `/sitemap.xml` on the configured domain. Static export cannot handle the enquiry endpoint.
3. Restart after changing secrets and rebuild after changing the origin.
4. The endpoint allows five attempts per ten minutes per process. Set TRUSTED_IP_HEADER only when an upstream proxy overwrites that header with the actual client address. Otherwise all requests share one bucket. For multiple instances or serverless hosting, enforce a shared per-IP limit at the edge before opening traffic. Keep request bodies out of logs.
5. Confirm delivery with an authorised test message. Review the draft policy and terms against actual retention, processors, jurisdiction and company details. Recheck keyboard access, reduced motion, mobile performance and WebGL on target devices.

## Editorial configuration

- Edit src/data/services.ts for capabilities, approach, FAQs, navigation and contact links. Populate technology by service slug with confirmed tool names only. The architecture diagram shows the product layers. Vendor names appear only for populated entries. Use the data key for the storage layer.
- Add three complete records in src/data/founders.ts. Use an approved portrait path such as /images/team/photo.webp, a name, role, biography, expertise list and LinkedIn URL. Missing profiles are omitted.
- Add typed Project records to src/data/projects.ts. Supply a unique URL-safe slug, local cover and gallery paths under public/images, service slugs for cross-linking and either Concept or Commercial. Use only verified outcomes. Live and source links are optional. The portfolio is paused. To restore it, move the pages from src/app/_work into src/app/work and reinstate navigation, sitemap entries and the Work sections on home and service pages.
- Insight is a future content type with no public route. Keep data module interfaces when replacing arrays with CMS queries.
- Colour tokens live in src/styles/site.css. The original logos are in public/brand. The geometry and lighting in src/components/three/sculpture.ts are shared by the scene and the poster renderer. Run node tests/render-engine.mjs with Edge installed after changing either.

## Verification

Use a clean local environment without mail credentials for form tests. A configured instance sends real enquiries. Test all service links, mobile menu Escape and focus return, all three form steps, invalid data, rate limits, and the static hero with WebGL disabled. Audit a production build with Lighthouse and collect field interaction metrics after deployment.

### Local Edge smoke test

With Microsoft Edge installed, start a production build without mail credentials using `npm start -- -H 127.0.0.1 -p 3123`. In another PowerShell terminal run `node tests/browser.mjs capture` to capture normal and exploded views. Set `$env:LOCAL_UNCONFIGURED_FORM='true'` only after checking the server has no mail credentials. Run `node tests/browser.mjs` for navigation, responsive layout, keyboard and validation checks. The test expects HTTP 503 for a valid local submission and 400 for malformed requests. Run node tests/sections.mjs to test the keyboard service explorer, technology diagram and process controls. Generated screenshots are ignored by Git.

The hero shows a static render while the interactive scene loads. Mouse movement, keyboard focus or tapping the model activates WebGL. The process sequence activates as it comes into view. Reduced motion keeps the static render throughout.

