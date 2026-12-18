export type Project = {
  slug: string
  title: string
  category: string
  description: string
  alt: string
  overview: string
  challenge: string
  approach: string
  design: string
  features: { image: string; heading: string; body: string; height?: number }[]
  technology: string
  responsive: string
  outcome: string
}
export const projects: Project[] = [
  {
    slug: 'habitat',
    title: 'Habitat',
    category: 'Real estate / Web application',
    description:
      'A property search for India that starts with an address and goes inside the floor plan.',
    alt: 'Habitat search panel against a brick courtyard home',
    overview:
      'Habitat brings homes, commercial space, plots and paying guest accommodation into one search. Buyers and renters can start with a locality, a property type and a budget in lakhs or crores.',
    challenge:
      'A square-foot figure says little about daily life. Could a dining table block the kitchen doorway? Is there enough separation for a quiet call? Those questions are easy to miss in a list of specifications.',
    approach:
      'Keep the search controls together, then offer a second way to explore. A guided plan connects everyday priorities to individual rooms, while a plot tool turns dimensions into a drawing and a cost estimate.',
    design:
      'Playfair Display gives the opening line the feel of an architecture journal. Terracotta accents echo the brick façade. The plan switches to a dark drafting surface so pale dimension lines and room boundaries stand out.',
    features: [
      {
        image: 'plan',
        heading: 'Read a room.',
        body: 'Selecting “Host comfortably” highlights the living and dining area. A short prompt asks the viewer to trace the route from the entrance to the kitchen with a table in place.',
      },
      {
        image: 'plot',
        heading: 'Put land in perspective.',
        body: 'The 40 × 60 ft preset draws a 2,400 sq ft plot against a grid. At ₹2,500 per square foot the estimate reads ₹60,00,000, alongside the selected road orientation.',
      },
      {
        image: 'tool',
        heading: 'Choose a local unit.',
        body: 'Plot Studio adds road width, a quoted price and an area selector. It also lets visitors supply a locally confirmed conversion for regional units.',
      },
    ],
    technology:
      'The React and TypeScript application uses React Router for navigation. Search filters live in the URL. TanStack Query handles listing requests, while the floor plan and plot calculations can run independently of those requests.',
    responsive:
      'The courtyard photograph moves below the headline. The location field gets its own row, with property type and budget side by side above a full-width search button.',
    outcome:
      'The concept gives people a practical way to prepare for a viewing, from setting a budget to deciding what to measure when they arrive.',
  },
  {
    slug: 'velocity',
    title: 'Velocity',
    category: 'Automotive / Interactive website',
    description:
      'A cinematic showroom for four fictional performance cars, from first impression to a personal build.',
    alt: 'Silver VXR-01 in a dark concrete garage beneath outlined lettering',
    overview:
      'Velocity lets automotive enthusiasts explore a fictional range spanning a hypercar, a grand tourer, a sports coupe and an electric concept. Each model pairs an image with a distinct performance profile.',
    challenge:
      'A dramatic hero can sell the shape of a car in seconds. Comparing power output or checking the price of an option calls for a slower, more precise interface.',
    approach:
      'The opening sequence introduces the VXR-01 at full scale. The collection then puts the same measures beside every vehicle. In the studio the preview stays in sight as the visitor makes decisions.',
    design:
      'Condensed Barlow headlines alternate solid and outlined letters to leave the silhouette visible. Red marks the primary action. Small monospaced labels give performance figures the rhythm of an instrument panel.',
    features: [
      {
        image: 'collection',
        heading: 'Four cars, one index.',
        body: 'The collection offers model search, category and minimum power filters, price sorting and a comparison tray for up to three vehicles.',
      },
      {
        image: 'studio',
        heading: 'Specify the VXR-01.',
        body: 'Six paint swatches sit beside a photographic side view. The package list explains each option and its illustrative price, with a total below.',
      },
      {
        image: 'build',
        height: 1695,
        heading: 'See the price change.',
        body: 'Choosing Velocity Red and track calibration takes the concept total from $825,000 to $839,400. The preview changes colour while the build summary keeps both choices visible.',
      },
    ],
    technology:
      'React Router loads pages on demand. Responsive WebP imagery carries the vehicle detail, with GSAP and ScrollTrigger coordinating movement. Zustand keeps saved configurations and comparison choices between visits.',
    responsive:
      'On mobile the two actions sit above the car. A dedicated portrait composition keeps the nose, wheels and rear wing visible together, with the model identifier along the bottom edge.',
    outcome:
      'The finished concept connects the emotional first view of a car with the detailed choices behind a build. All vehicles, prices and specifications are illustrative.',
  },
  {
    slug: 'reboot',
    title: 'Reboot',
    category: 'Mobile repair / E-commerce',
    description:
      'An interactive repair bench and a technology store, connected by the device in your hand.',
    alt: 'Reboot’s lime headline and exploded phone assembly with disassembly controls',
    overview:
      'Reboot is a mobile repair and retail concept for people choosing between a repair, an accessory and a replacement device. Its repair lab connects familiar symptoms to components and estimated prices.',
    challenge:
      'Someone with a fast-draining phone may know the symptom without knowing the part. A shopper looking for a charger already knows the category. Both need a short route to the right information.',
    approach:
      'Separate repair and shopping at the first decision. The lab lets visitors isolate parts or compare a damaged screen with a replacement using a draggable divider. The store leads with categories, filters and prices.',
    design:
      'Lime highlights on a near-black grid draw attention to the selected component. The accessories catalogue switches to a light background and evenly spaced product images for easier comparison.',
    features: [
      {
        image: 'battery',
        heading: 'From symptom to component.',
        body: 'Choosing Battery isolates the part in the assembly and connects rapid discharge and sudden shutdowns to a replacement option. An estimate action sits beside the indicative price.',
      },
      {
        image: 'estimate',
        heading: 'Estimate before booking.',
        body: 'The estimator starts with brand and model, then separates the problem, part choice and estimate into distinct steps. It makes clear that inspection is required for a confirmed quote.',
      },
      {
        image: 'store',
        heading: 'Browse the counter.',
        body: 'The accessories view groups chargers, cables, power banks and cases. Shoppers can narrow the selection by brand, condition and maximum price in rupees.',
      },
      {
        image: 'products',
        heading: 'Compare at a glance.',
        body: 'Consistent product angles and brand labels make it easier to distinguish similar chargers. Each product includes a wishlist control and a direct cart action.',
      },
    ],
    technology:
      'The React and TypeScript storefront loads the Three.js assembly separately and provides a fallback when WebGL is unavailable. Zustand persists shopping and repair selections. The estimator uses local demonstration data.',
    responsive:
      'The interactive assembly moves beneath the repair and store actions. Its slider and reset controls stay together, followed by compact shortcuts to the catalogue.',
    outcome:
      'The concept shows how a product illustration can double as a service directory. Visitors can identify a part, explore a repair estimate or switch to shopping without leaving the experience.',
  },
]
