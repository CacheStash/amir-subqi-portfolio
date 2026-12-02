export interface FoundryInfo {
  id: string
  name: string
  role: string
  url: string
  displayUrl: string
  summary: string
  highlights: string[]
  accentLink?: { label: string; url: string }
}

export interface TypefaceRelease {
  id: string
  name: string
  foundry: 'Subqi Studio' | 'Bombastype Foundry'
  url: string
  classification: string
  sampleText: string
  defaultTracking: number
  useSerifDisplay?: boolean
  useItalic?: boolean
  defaultWeight: number
  note: string
}

export interface ToolingProject {
  id: string
  name: string
  subtitle: string
  url?: string
  displayUrl?: string
  summary: string
  stack: string[]
}

export interface TrajectoryChapter {
  period: string
  title: string
  context: string
  summary: string
}

export const PROFILE = {
  name: 'Amir Subqi Setiaji',
  shortName: 'Amir Subqi',
  role: 'Independent Type Designer & Creative Technologist',
  extendedRole: 'Independent Type Designer · Brand & Logo Designer · Creative Technologist',
  location: 'Sleman, Yogyakarta, Indonesia',
  email: 'amirsubqisetiaji@gmail.com',
  independentSince: 2012,
  links: [
    { label: 'Subqi Studio', display: 'subqi.com', url: 'https://subqi.com' },
    { label: 'Bombastype Foundry', display: 'bombastype.com', url: 'https://bombastype.com' },
    { label: 'FontCanvas', display: 'canvas.subqi.com', url: 'https://canvas.subqi.com' },
    { label: 'Canva Creators', display: 'canva.com/p/amirsubqi', url: 'https://www.canva.com/p/amirsubqi' },
    { label: 'Behance', display: 'behance.net/amirsubqisetiaji', url: 'https://www.behance.net/amirsubqisetiaji' },
  ],
} as const

export const FOUNDRIES: FoundryInfo[] = [
  {
    id: 'subqi-studio',
    name: 'Subqi Studio',
    role: 'Founder & Independent Type Designer',
    url: 'https://subqi.com',
    displayUrl: 'subqi.com',
    summary:
      'Independent type foundry built natively with zero CMS bloat — producing and licensing commercial typeface families for global branding, editorial, and display work.',
    highlights: [
      'Commercial releases including Rotten Banquet, Kovanov, and Axettac',
      'Zero-dollar serverless architecture (Cloudflare Workers/R2, Hono, Supabase) with a full-feature OpenType TypeTester, licensing, and automated payouts',
    ],
  },
  {
    id: 'bombastype',
    name: 'Bombastype Foundry',
    role: 'Co-Founder & Type Designer',
    url: 'https://bombastype.com',
    displayUrl: 'bombastype.com',
    summary:
      'Collaborative type foundry crafting versatile commercial families tailored for brand identities, desktop publishing, and custom logotypes with independent creator distribution.',
    highlights: [
      'Commercial releases including Sacred Bridge and Alstoria',
      'Custom multi-layer chromatic OpenType TypeTester and an in-house affiliate system built for global partners',
    ],
    accentLink: {
      label: 'bombastype.com/affiliate',
      url: 'https://bombastype.com/affiliate',
    },
  },
]

export const TYPEFACE_RELEASES: TypefaceRelease[] = [
  {
    id: 'rotten-banquet',
    name: 'Rotten Banquet',
    foundry: 'Subqi Studio',
    url: 'https://subqi.com',
    classification: 'Expressive Display',
    sampleText: 'Rotten Banquet — Dark Editorial Display',
    defaultTracking: -0.02,
    useSerifDisplay: true,
    defaultWeight: 400,
    note: 'High-contrast display voice built for posters, album packaging, and bold headlines.',
  },
  {
    id: 'kovanov',
    name: 'Kovanov',
    foundry: 'Subqi Studio',
    url: 'https://subqi.com',
    classification: 'Editorial & Commercial',
    sampleText: 'Kovanov — Structured Modern Serif',
    defaultTracking: -0.015,
    useSerifDisplay: true,
    useItalic: true,
    defaultWeight: 400,
    note: 'Distributed across Subqi Studio and Creative Market for editorial and luxury branding.',
  },
  {
    id: 'axettac',
    name: 'Axettac',
    foundry: 'Subqi Studio',
    url: 'https://subqi.com',
    classification: 'Geometric Display',
    sampleText: 'AXETTAC — PRECISION GEOMETRY',
    defaultTracking: 0.04,
    defaultWeight: 700,
    note: 'Engineered contours and tight proportions suited for tech identities and wordmarks.',
  },
  {
    id: 'sacred-bridge',
    name: 'Sacred Bridge',
    foundry: 'Bombastype Foundry',
    url: 'https://bombastype.com',
    classification: 'Branding & Logotype',
    sampleText: 'Sacred Bridge — Timeless Identity',
    defaultTracking: -0.01,
    useSerifDisplay: true,
    defaultWeight: 400,
    note: 'Designed for distinctive logotypes, editorial titles, and packaging systems.',
  },
  {
    id: 'alstoria',
    name: 'Alstoria',
    foundry: 'Bombastype Foundry',
    url: 'https://bombastype.com',
    classification: 'Commercial Display',
    sampleText: 'Alstoria — Refined Commercial Type',
    defaultTracking: 0,
    defaultWeight: 500,
    note: 'Balanced display family crafted for desktop publishing and contemporary brand systems.',
  },
]

export const DISTRIBUTION_CHANNELS = [
  {
    name: 'Canva Creators',
    detail: 'Published graphic template collections used by millions of global users under strict typographic curation.',
    url: 'https://www.canva.com/p/amirsubqi',
    linkLabel: 'canva.com/p/amirsubqi',
  },
  {
    name: 'MyFonts & Monotype',
    detail: 'Direct foundry catalog management, commercial licensing tiers, and international royalty distribution.',
  },
  {
    name: 'Creative Market',
    detail: 'Independent storefront offering commercial typefaces and curated design assets worldwide.',
  },
]

export const TOOLING_PROJECTS: ToolingProject[] = [
  {
    id: 'fontcanvas',
    name: 'FontCanvas',
    subtitle: 'Browser-Based Graphic Design Editor',
    url: 'https://canvas.subqi.com',
    displayUrl: 'canvas.subqi.com',
    summary:
      'Multi-workspace web design environment combining Vector, Bitmap, and Layout modes with non-destructive distressed masking layers directly in the browser.',
    stack: ['React', 'TypeScript', 'Vite', 'TailwindCSS', 'Paper.js'],
  },
  {
    id: 'metrics-kerning',
    name: 'Automated Font Metrics & Kerning Engine',
    subtitle: 'Algorithmic Spacing & OpenType Class System',
    summary:
      'Optical spacing and kerning pipeline that analyzes glyph contour geometry to generate balanced sidebearings and OpenType kerning classes for display and script families.',
    stack: ['TypeScript', 'OpenType Tables', 'Contour Geometry'],
  },
  {
    id: 'vector-tracer',
    name: 'Vector Auto-Tracing Engine',
    subtitle: 'Sub-Pixel Raster-to-Bezier Converter',
    summary:
      'TypeScript vectorization engine tuned for clean cubic Bezier curve fitting and crisp corner preservation when digitizing hand lettering and ink sketches.',
    stack: ['TypeScript', 'Cubic Bezier Fitting', 'Corner Detection'],
  },
]

export const TRAJECTORY: TrajectoryChapter[] = [
  {
    period: '2012',
    title: 'Straight from vocational high school to global clients',
    context: '99designs · Envato / GraphicRiver · SMK Negeri 7 Yogyakarta',
    summary:
      'Discovered graphic design in 12th grade (Multimedia) and launched directly into international logo contests and commercial digital assets — establishing a 100% self-employed career without ever holding a traditional office job.',
  },
  {
    period: '2016–2022',
    title: 'Full-time typeface design & global marketplaces',
    context: 'Creative Market · MyFonts (Monotype) · Canva Creators',
    summary:
      'Shifted focus to commercial typeface production, OpenType engineering, and curated graphic templates reaching millions of designers through global marketplaces and the Canva Creators program.',
  },
  {
    period: 'Present',
    title: 'Independent foundries & browser-based typography tooling',
    context: 'Subqi Studio · Bombastype Foundry · FontCanvas',
    summary:
      'Leading Subqi Studio and co-operating Bombastype Foundry on custom serverless infrastructure while engineering web-based tools for vector tracing, layout editing, and automated font kerning.',
  },
]

export const CORE_SKILLS = {
  typography: [
    'Typeface Design',
    'Custom Lettering',
    'Logo & Brand Identity',
    'OpenType Features',
    'Font Metrics & Kerning',
    'Graphic Templates',
  ],
  engineering: [
    'React & TypeScript',
    'Vite & TailwindCSS',
    'Paper.js',
    'Cloudflare (Workers, Pages, R2)',
    'Supabase',
    'Bezier & Vector Automation',
  ],
}
