# Cloud Core

Premium IT and digital solutions agency website built with Next.js, TypeScript, Three.js and GSAP.

The App Router serves the website and handles `POST /api/enquiry` through Resend. The interactive scene uses React Three Fiber.

## Local development and deployment

Use Node 22.13+, run `npm ci`, copy `.env.example` to `.env.local` and run `npm run dev`. Read the [lead system setup and Netlify release guide](docs/lead-system.md) for database, private storage, founder access, Turnstile and Resend configuration. Submissions are disabled without verification.

## Editorial configuration

- Edit src/data/services.ts for capabilities, approach, FAQs, navigation and contact links. Populate technology by service slug with confirmed tool names only. The architecture diagram shows the product layers. Vendor names appear only for populated entries. Use the data key for the storage layer.
- Add three complete records in src/data/founders.ts. Use an approved portrait path such as /images/team/photo.webp, a name, role, biography, expertise list and LinkedIn URL. Missing profiles are omitted.
- Edit src/data/projects.ts to add a concept. Store matching home.webp (1440 × 900), mobile.webp (780 × 1688) and feature screenshots under public/images/projects/<slug>/. Use internal case study links only. The homepage, Work index, sitemap and next project links follow the array order.
- Insight is a future content type with no public route. Keep data module interfaces when replacing arrays with CMS queries.
- Colour tokens live in src/styles/site.css. The original logos are in public/brand. The geometry and lighting in src/components/three/sculpture.ts are shared by the scene and the poster renderer. Run node tests/render-engine.mjs with Edge installed after changing either.

## Verification

Run `npm run test:leads`, `npm run check`, `npm run lint`, `npm run build` and `npm run test:lead-browser` in a clean local checkout. Use `npm start` for the production preview.
