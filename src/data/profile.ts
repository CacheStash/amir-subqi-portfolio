export interface FoundryInfo {
  id: string
  name: string
  role: string
  url: string
  displayUrl: string
  summary: string
  highlights: string[]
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
  location: 'Sleman, Yogyakarta, Indonesia',
  email: 'amirsubqisetiaji@gmail.com',
  independentSince: 2012,
  links: [
    { label: 'Subqi Studio', display: 'subqi.com', url: 'https://subqi.com' },
    { label: 'Bombastype Foundry', display: 'bombastype.com', url: 'https://bombastype.com' },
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
      'Commercial releases including Rotten Banquet, Kovanov, Bilgosia, and Royal Grande Variable',
      'Zero-dollar serverless architecture (Cloudflare Workers/R2, Hono, Supabase) with full-feature OpenType previews and automated payouts',
    ],
  },
  {
    id: 'bombastype',
    name: 'Bombastype Foundry',
    role: 'Co-Founder & Type Designer',
    url: 'https://bombastype.com',
    displayUrl: 'bombastype.com',
    summary:
      'Collaborative type foundry crafting layered chromatic and display families tailored for brand identities, desktop publishing, and custom logotypes.',
    highlights: [
      'Commercial releases including Alstoria, Sacred Bridge, and the 5-layer chromatic Briswood family',
      'Custom multi-layer chromatic TypeTester and independent partner distribution infrastructure',
    ],
  },
]

export const DISTRIBUTION_CHANNELS = [
  {
    name: 'Direct Foundry Licensing',
    detail: 'Commercial desktop, web, and enterprise font licensing delivered directly via Subqi Studio and Bombastype Foundry.',
  },
  {
    name: 'MyFonts & Monotype',
    detail: 'Direct foundry catalog management, commercial licensing tiers, and international royalty distribution.',
  },
  {
    name: 'Global Marketplaces',
    detail: 'Independent storefronts offering commercial typefaces and curated graphic assets to designers worldwide.',
  },
]

export const TRAJECTORY: TrajectoryChapter[] = [
  {
    period: '2012',
    title: 'Straight from vocational high school to global clients',
    context: 'International Branding & Graphic Assets · SMK Negeri 7 Yogyakarta',
    summary:
      'Discovered graphic design in 12th grade (Multimedia) and launched directly into international logo design and commercial graphic assets — establishing a 100% self-employed career without ever holding a traditional office job.',
  },
  {
    period: '2016–2022',
    title: 'Full-time typeface design & global distribution',
    context: 'Commercial Typefaces · Global Marketplaces · Monotype Network',
    summary:
      'Shifted focus to full-time commercial typeface production, OpenType engineering, and curated graphic collections reaching millions of designers worldwide.',
  },
  {
    period: 'Present',
    title: 'Independent foundries & native web architecture',
    context: 'Subqi Studio · Bombastype Foundry',
    summary:
      'Leading Subqi Studio and co-operating Bombastype Foundry on custom serverless infrastructure — crafting expressive display, layered chromatic, and multi-axis variable typefaces.',
  },
]

export const CORE_SKILLS = {
  typography: [
    'Typeface Design',
    'Custom Lettering',
    'Logo & Brand Identity',
    'OpenType Features',
    'Variable & Layered Fonts',
    'Font Metrics & Kerning',
  ],
  engineering: [
    'React & TypeScript',
    'Vite & TailwindCSS',
    'Cloudflare (Workers, Pages, R2)',
    'Supabase & Serverless APIs',
    'Interactive TypeTesters',
    'Vector & Bezier Geometry',
  ],
}
