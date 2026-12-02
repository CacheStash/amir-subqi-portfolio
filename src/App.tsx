import { useEffect, useState } from 'react'
import {
  ArrowUpRight,
  Check,
  Copy,
  Grid3X3,
  Menu,
  Moon,
  Sun,
  X,
} from 'lucide-react'
import {
  CORE_SKILLS,
  DISTRIBUTION_CHANNELS,
  FOUNDRIES,
  PROFILE,
  TOOLING_PROJECTS,
  TRAJECTORY,
} from './data/profile'
import { BezierSpecimen } from './components/BezierSpecimen'
import { SpecimenWorkbench } from './components/SpecimenWorkbench'
import { KerningLab } from './components/KerningLab'
import { GridOverlay } from './components/GridOverlay'
import { VectorTraceSlider } from './components/VectorTraceSlider'
import { ScrollManifesto } from './components/ScrollManifesto'
import { ProjectDrawer, type CaseSheetItem } from './components/ProjectDrawer'

const NAV_ITEMS = [
  { label: 'Foundries', href: '#foundries' },
  { label: 'Tooling', href: '#tooling' },
  { label: 'Practice', href: '#practice' },
  { label: 'Contact', href: '#contact' },
]

const MARQUEE_ITEMS = [
  'SUBQI STUDIO',
  'BOMBASTYPE FOUNDRY',
  'ROTTEN BANQUET',
  'KOVANOV',
  'AXETTAC',
  'SACRED BRIDGE',
  'ALSTORIA',
  'FONTCANVAS',
  'OPENTYPE KERNING ENGINE',
  'VECTOR AUTO-TRACER',
]

const CASE_SHEETS: CaseSheetItem[] = [
  {
    id: 'subqi-studio',
    category: 'INDEPENDENT FOUNDRY',
    title: 'Subqi Studio',
    role: 'Founder & Independent Type Designer',
    year: 'PRESENT',
    url: 'https://subqi.com',
    displayUrl: 'subqi.com',
    glyphWatermark: 'S',
    summary:
      'Independent type foundry producing and licensing commercial display and editorial families worldwide on a native zero-dollar serverless architecture — no CMS, zero third-party store bloat.',
    highlights: [
      'Original commercial families including Rotten Banquet, Kovanov, and Axettac',
      'Full-feature OpenType TypeTester built natively so buyers test alternates and ligatures without subsetting',
      'Cloudflare Workers, R2, Hono & Supabase backend powering licensing, referral tracking, and automated payouts',
    ],
    stack: ['Typeface Design', 'OpenType', 'React', 'Cloudflare Workers & R2', 'Supabase'],
  },
  {
    id: 'bombastype',
    category: 'COLLABORATIVE FOUNDRY',
    title: 'Bombastype Foundry',
    role: 'Co-Founder & Type Designer',
    year: 'PRESENT',
    url: 'https://bombastype.com',
    displayUrl: 'bombastype.com',
    glyphWatermark: 'B',
    summary:
      'Collaborative commercial foundry building distinctive typefaces for branding, desktop, and logo systems alongside an in-house affiliate engine for global creators.',
    highlights: [
      'Commercial releases including Sacred Bridge and Alstoria',
      'Custom multi-layer chromatic OpenType TypeTester for instant brand lockup testing',
      'Dedicated partner & affiliate platform launched at bombastype.com/affiliate',
    ],
    stack: ['Typeface Design', 'Branding Systems', 'Chromatic TypeTester', 'Affiliate Engine'],
  },
  {
    id: 'fontcanvas',
    category: 'CREATIVE SOFTWARE',
    title: 'FontCanvas',
    role: 'Creator & Frontend Architect',
    year: 'ACTIVE',
    url: 'https://canvas.subqi.com',
    displayUrl: 'canvas.subqi.com',
    glyphWatermark: 'F',
    summary:
      'Browser-based graphic design editor engineered for type-driven layouts, combining Vector, Bitmap, and Layout workspaces with non-destructive distressed masking layers.',
    highlights: [
      'Unified Vector, Bitmap, and Layout workspaces running natively in the browser',
      'Non-destructive distressed masking layers and procedural graphic effects',
      'Built with React, TypeScript, Vite, TailwindCSS, and Paper.js for responsive vector manipulation',
    ],
    stack: ['React', 'TypeScript', 'Vite', 'TailwindCSS', 'Paper.js'],
  },
  {
    id: 'automation-engines',
    category: 'FOUNDRY ENGINEERING',
    title: 'Kerning & Vector Engines',
    role: 'Creative Technologist',
    year: 'IN-HOUSE',
    glyphWatermark: 'K',
    summary:
      'Two specialized TypeScript engines automating the slowest bottlenecks in independent type production: optical kerning class generation and sub-pixel raster-to-Bezier tracing.',
    highlights: [
      'Automated Font Metrics & Kerning Engine generating OpenType kerning classes for display & script families',
      'Sub-pixel Vector Auto-Tracing Engine tuned for clean cubic Bezier fitting and sharp corner preservation',
      'Direct integration into Subqi Studio & Bombastype production pipelines',
    ],
    stack: ['TypeScript', 'Contour Geometry', 'OpenType Tables', 'Cubic Bezier Math'],
  },
]

function formatWibTime() {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date())
  } catch {
    return '--:--'
  }
}

export default function App() {
  const [dark, setDark] = useState(false)
  const [showGrid, setShowGrid] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [wibTime, setWibTime] = useState<string>(formatWibTime)
  const [activeSheet, setActiveSheet] = useState<CaseSheetItem | null>(null)

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', dark)
    const metaTheme = document.querySelector('meta[name="theme-color"]')
    if (metaTheme) {
      metaTheme.setAttribute('content', dark ? '#0d0d0c' : '#f3f1eb')
    }
  }, [dark])

  useEffect(() => {
    const id = window.setInterval(() => setWibTime(formatWibTime()), 30_000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable

      if (e.key === 'Escape' && menuOpen) {
        setMenuOpen(false)
        return
      }
      if (!isTyping && !e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === 'g') {
        e.preventDefault()
        setShowGrid((prev) => !prev)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [menuOpen])

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      window.location.href = `mailto:${PROFILE.email}`
    }
  }

  return (
    <div className="min-h-screen bg-[var(--canvas)] text-[var(--ink)] transition-colors duration-200">
      <GridOverlay visible={showGrid} />
      <ProjectDrawer item={activeSheet} onClose={() => setActiveSheet(null)} />

      {/* Sticky Swiss Header — desktop nav activates at lg (1024px) so 768px tablet never clips */}
      <header className="sticky top-0 z-50 bg-[var(--canvas)]/95 backdrop-blur-sm border-b border-[var(--rule)]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 h-16 flex items-center justify-between gap-4">
          <a
            href="#top"
            className="inline-flex items-center gap-2.5 text-sm font-semibold tracking-tight text-[var(--ink)] py-2"
          >
            <span className="inline-block w-2.5 h-2.5 bg-[var(--accent)]" aria-hidden="true" />
            <span>AMIR SUBQI</span>
          </a>

          <nav aria-label="Primary" className="hidden lg:flex items-center gap-8">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--ink)] transition-colors py-2"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <span
              className="hidden xl:inline-flex items-center font-mono-tech text-xs text-[var(--ink-muted)] mr-2"
              title="Local time in Yogyakarta, Indonesia"
            >
              YGY {wibTime} WIB
            </span>

            <button
              type="button"
              onClick={() => setShowGrid((v) => !v)}
              aria-pressed={showGrid}
              aria-label="Toggle 12-column baseline grid"
              className={`hidden sm:inline-flex items-center gap-1.5 h-10 px-3 text-xs font-mono-tech border transition-colors cursor-pointer ${
                showGrid
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]'
                  : 'border-[var(--rule)] text-[var(--ink-secondary)] hover:border-[var(--ink)] hover:text-[var(--ink)]'
              }`}
            >
              <Grid3X3 className="w-3.5 h-3.5" />
              <span>Grid [G]</span>
            </button>

            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              className={`w-10 h-10 flex items-center justify-center border border-[var(--rule)] hover:border-[var(--ink)] transition-colors cursor-pointer ${
                dark ? 'text-[var(--ink)]' : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
              }`}
            >
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="lg:hidden inline-flex items-center gap-2 h-10 px-3.5 border border-[var(--rule)] text-xs font-mono-tech text-[var(--ink)] hover:border-[var(--ink)] transition-colors cursor-pointer"
            >
              {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              <span>{menuOpen ? 'Close' : 'Menu'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen Cobalt Proofing Blue Menu Drawer (Mobile & Tablet) */}
      {menuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className="fixed inset-0 top-16 z-40 lg:hidden bg-[#0044ff] text-white flex flex-col justify-between p-6 sm:p-10 overflow-y-auto"
        >
          <nav className="flex flex-col divide-y divide-white/20 border-b border-white/20">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="py-6 text-4xl sm:text-5xl font-medium tracking-tight text-white hover:opacity-80 transition-opacity flex items-center justify-between"
              >
                <span>{item.label}</span>
                <ArrowUpRight className="w-7 h-7 opacity-80" />
              </a>
            ))}
          </nav>

          <div className="pt-8 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono-tech text-white/75">
              <span>{PROFILE.location}</span>
              <span>YGY {wibTime} WIB</span>
            </div>
            <a
              href={`mailto:${PROFILE.email}`}
              className="inline-flex items-center gap-2 text-base font-medium text-white underline underline-offset-4 py-1"
            >
              {PROFILE.email}
            </a>
          </div>
        </div>
      )}

      <main id="top">
        {/* HERO — Monumental Neo-Swiss Split with Interactive Multi-Glyph Bezier Plate */}
        <section className="border-b border-[var(--rule)]">
          <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-12 sm:py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 flex flex-col justify-between">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono-tech text-xs text-[var(--ink-muted)] mb-6">
                <span>SLEMAN, YOGYAKARTA</span>
                <span>·</span>
                <span>INDEPENDENT SINCE 2012</span>
              </div>

              <h1 className="text-[2.85rem] sm:text-6xl lg:text-[5.25rem] font-medium tracking-[-0.04em] leading-[0.98] text-[var(--ink)]">
                Typefaces,{' '}
                <span className="font-serif-display italic font-normal text-[var(--accent)]">
                  marks
                </span>
                , and the tools that build them.
              </h1>

              <p className="mt-7 text-base sm:text-lg text-[var(--ink-secondary)] max-w-[54ch] leading-relaxed">
                Amir Subqi Setiaji is an independent type designer, brand &amp; logo designer, and
                creative technologist — leading{' '}
                <a
                  href="https://subqi.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--ink)] font-medium underline decoration-[var(--rule)] underline-offset-4 hover:decoration-[var(--accent)]"
                >
                  Subqi Studio
                </a>{' '}
                and co-operating{' '}
                <a
                  href="https://bombastype.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--ink)] font-medium underline decoration-[var(--rule)] underline-offset-4 hover:decoration-[var(--accent)]"
                >
                  Bombastype Foundry
                </a>
                .
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href="#foundries"
                  className="inline-flex items-center gap-2 h-12 px-6 bg-[var(--ink)] text-[var(--canvas)] text-sm font-medium hover:bg-[var(--accent)] hover:text-[var(--on-accent)] transition-colors"
                >
                  Explore Foundries
                  <ArrowUpRight className="w-4 h-4" />
                </a>

                <button
                  type="button"
                  onClick={copyEmail}
                  className="inline-flex items-center gap-2 h-12 px-5 border border-[var(--rule)] bg-[var(--surface)] text-sm text-[var(--ink)] hover:border-[var(--ink)] transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-[var(--accent)]" />
                      <span>Email copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-[var(--ink-muted)]" />
                      <span>{PROFILE.email}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <BezierSpecimen />
            </div>
          </div>
        </section>

        {/* FULL-BLEED KINETIC SPECIMEN RIBBON */}
        <div
          className="border-b border-[var(--rule)] bg-[var(--ink)] text-[var(--canvas)] py-3.5 overflow-hidden select-none"
          aria-hidden="true"
        >
          <div className="animate-marquee flex items-center gap-8 font-mono-tech text-xs tracking-wider">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
              <span key={idx} className="inline-flex items-center gap-8 shrink-0">
                <span>{item}</span>
                <span className="inline-block w-1.5 h-1.5 bg-[var(--accent)]" />
              </span>
            ))}
          </div>
        </div>

        {/* SELECTED FOUNDRIES & ARCHITECTURAL POSTER CARDS */}
        <section id="foundries" className="border-b border-[var(--rule)] scroll-mt-16">
          <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-24">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-12 border-b border-[var(--rule)]">
              <h2 className="text-4xl sm:text-5xl lg:text-6xl font-medium tracking-[-0.035em] leading-[1.02] text-[var(--ink)]">
                Foundries &amp;{' '}
                <span className="font-serif-display italic font-normal">Flagship</span> Systems
              </h2>
              <p className="text-sm sm:text-base text-[var(--ink-secondary)] max-w-md">
                Click any foundry or engineering pillar below to inspect its full deliverables,
                licensing architecture, and stack.
              </p>
            </div>

            {/* 4 Bold Swiss Architectural Poster Cards (Click to open Slide-Over Sheet) */}
            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-5">
              {CASE_SHEETS.map((sheet, idx) => {
                const isDarkCard = idx === 0 || idx === 3
                return (
                  <button
                    key={sheet.id}
                    type="button"
                    onClick={() => setActiveSheet(sheet)}
                    className={`group text-left border transition-colors p-7 sm:p-9 relative overflow-hidden flex flex-col justify-between min-h-[290px] sm:min-h-[320px] cursor-pointer ${
                      isDarkCard
                        ? 'bg-[#0d0d0c] text-[#f2f0ea] border-[#262522] hover:border-[#4d88ff]'
                        : 'bg-[var(--surface)] text-[var(--ink)] border-[var(--rule)] hover:border-[var(--accent)]'
                    }`}
                  >
                    {/* Oversized Kinetic Background Glyph Watermark */}
                    <span
                      className={`font-serif-display italic text-[13rem] sm:text-[16rem] leading-none absolute -right-4 -bottom-10 select-none pointer-events-none transition-transform duration-500 group-hover:-translate-y-2 group-hover:scale-105 ${
                        isDarkCard ? 'text-[#4d88ff]/12' : 'text-[var(--accent)]/8'
                      }`}
                      aria-hidden="true"
                    >
                      {sheet.glyphWatermark}
                    </span>

                    <div className="relative z-10 flex items-center justify-between gap-4">
                      <span
                        className={`font-mono-tech text-xs ${
                          isDarkCard ? 'text-[#4d88ff]' : 'text-[var(--accent)]'
                        }`}
                      >
                        {sheet.category}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 font-mono-tech text-xs ${
                          isDarkCard ? 'text-[#a5a298]' : 'text-[var(--ink-muted)]'
                        }`}
                      >
                        {sheet.displayUrl ?? sheet.year}
                        <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </div>

                    <div className="relative z-10 mt-10">
                      <h3 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em]">
                        {sheet.title}
                      </h3>
                      <p
                        className={`mt-3 text-sm sm:text-base max-w-md leading-relaxed ${
                          isDarkCard ? 'text-[#b5b2a8]' : 'text-[var(--ink-secondary)]'
                        }`}
                      >
                        {sheet.summary}
                      </p>

                      <div className="mt-6 flex flex-wrap gap-1.5">
                        {sheet.stack.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className={`font-mono-tech text-[11px] px-2.5 py-1 border ${
                              isDarkCard
                                ? 'border-[#2c2b28] bg-[#161614] text-[#c5c2b8]'
                                : 'border-[var(--rule)] bg-[var(--canvas)] text-[var(--ink-secondary)]'
                            }`}
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>

            {/* Monumental Live Specimen Proof Sheet */}
            <div className="mt-14">
              <div className="flex flex-wrap items-baseline justify-between gap-4 mb-4">
                <h3 className="text-2xl font-medium tracking-tight text-[var(--ink)]">
                  Live Foundry Proof Sheet
                </h3>
                <span className="font-mono-tech text-xs text-[var(--ink-muted)]">
                  5 commercial families · Subqi Studio &amp; Bombastype
                </span>
              </div>
              <SpecimenWorkbench />
            </div>

            {/* Global Distribution Ledger */}
            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 border border-[var(--rule)] divide-y md:divide-y-0 md:divide-x divide-[var(--rule)] bg-[var(--surface)]">
              {DISTRIBUTION_CHANNELS.map((channel) => (
                <div key={channel.name} className="p-6 flex flex-col justify-between gap-3">
                  <div>
                    <h4 className="text-base font-medium text-[var(--ink)]">{channel.name}</h4>
                    <p className="mt-2 text-sm text-[var(--ink-secondary)] leading-relaxed">
                      {channel.detail}
                    </p>
                  </div>
                  {channel.url && channel.linkLabel && (
                    <a
                      href={channel.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono-tech text-xs text-[var(--accent)] hover:underline underline-offset-4 py-1 w-fit"
                    >
                      {channel.linkLabel}
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FULL-BLEED OBSIDIAN SCROLL-SCRUBBED MANIFESTO */}
        <ScrollManifesto />

        {/* CREATIVE TECHNOLOGY & INTERACTIVE ENGINEERING LABS */}
        <section id="tooling" className="border-b border-[var(--rule)] scroll-mt-16">
          <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-24">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-12 border-b border-[var(--rule)]">
              <h2 className="text-4xl sm:text-5xl lg:text-6xl font-medium tracking-[-0.035em] leading-[1.02] text-[var(--ink)]">
                Creative Tech &amp;{' '}
                <span className="font-serif-display italic font-normal text-[var(--accent)]">
                  Engineering
                </span>{' '}
                Labs
              </h2>
              <p className="text-sm sm:text-base text-[var(--ink-secondary)] max-w-md">
                Interactive demonstrations of the actual browser software and typography automation
                engines built in-house.
              </p>
            </div>

            {/* Interactive Before/After Vector Auto-Tracing Comparator */}
            <div className="mt-10">
              <VectorTraceSlider />
            </div>

            {/* Interactive Optical Kerning Lab */}
            <div className="mt-6">
              <KerningLab />
            </div>

            {/* Engineering Index Rows */}
            <div className="mt-12 divide-y divide-[var(--rule)] border-y border-[var(--rule)]">
              {TOOLING_PROJECTS.map((project) => (
                <article
                  key={project.id}
                  className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-start"
                >
                  <div className="lg:col-span-4">
                    <h3 className="text-xl font-medium text-[var(--ink)]">{project.name}</h3>
                    <p className="text-sm text-[var(--ink-muted)] mt-1">{project.subtitle}</p>
                    {project.url && project.displayUrl && (
                      <a
                        href={project.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 mt-3 font-mono-tech text-xs text-[var(--accent)] hover:underline underline-offset-4 py-1"
                      >
                        {project.displayUrl}
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>

                  <p className="lg:col-span-5 text-[var(--ink-secondary)] leading-relaxed">
                    {project.summary}
                  </p>

                  <div className="lg:col-span-3 flex flex-wrap gap-1.5 lg:justify-end">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="font-mono-tech text-xs px-2.5 py-1 border border-[var(--rule)] bg-[var(--surface)] text-[var(--ink-secondary)]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* PRACTICE, TRAJECTORY & CORE CAPABILITIES */}
        <section id="practice" className="border-b border-[var(--rule)] scroll-mt-16">
          <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
              <div className="lg:col-span-5">
                <h2 className="text-4xl sm:text-5xl font-medium tracking-[-0.03em] text-[var(--ink)] leading-[1.05]">
                  100% self-employed since 2012.
                </h2>
                <p className="mt-5 text-[var(--ink-secondary)] leading-relaxed">
                  From international logo contests in vocational high school to operating
                  independent type foundries and building browser-based design tools — every step
                  has been built independently from Yogyakarta.
                </p>

                {/* Foundry Links Quick Bar */}
                <div className="mt-6 flex flex-wrap gap-2">
                  {FOUNDRIES.map((f) => (
                    <a
                      key={f.id}
                      href={f.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-mono-tech text-xs px-3 h-10 border border-[var(--rule)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
                    >
                      {f.displayUrl}
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  ))}
                </div>

                {/* Core Skills 2-Column Ledger */}
                <div className="mt-10 pt-8 border-t border-[var(--rule)] grid grid-cols-1 sm:grid-cols-2 gap-8">
                  <div>
                    <h3 className="font-mono-tech text-xs text-[var(--ink-muted)] mb-3">
                      Typography &amp; Design
                    </h3>
                    <ul className="space-y-2 text-sm text-[var(--ink)]">
                      {CORE_SKILLS.typography.map((skill) => (
                        <li key={skill}>{skill}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-mono-tech text-xs text-[var(--ink-muted)] mb-3">
                      Web &amp; Creative Tech
                    </h3>
                    <ul className="space-y-2 text-sm text-[var(--ink)]">
                      {CORE_SKILLS.engineering.map((skill) => (
                        <li key={skill}>{skill}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-[var(--rule)] text-sm text-[var(--ink-secondary)] space-y-1.5">
                  <p className="font-mono-tech text-xs text-[var(--ink-muted)]">Background</p>
                  <p>SMK Negeri 7 Yogyakarta — Multimedia</p>
                  <p>
                    Universitas Amikom Yogyakarta — Information Systems{' '}
                    <span className="text-[var(--ink-muted)]">
                      (left at the final stretch to build full-time)
                    </span>
                  </p>
                </div>
              </div>

              <div className="lg:col-span-7 divide-y divide-[var(--rule)] border-t lg:border-t-0 lg:border-l border-[var(--rule)] lg:pl-12">
                {TRAJECTORY.map((chapter) => (
                  <article key={chapter.period} className="py-8 first:pt-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-mono-tech text-base font-medium text-[var(--accent)]">
                        {chapter.period}
                      </span>
                      <span className="font-mono-tech text-xs text-[var(--ink-muted)]">
                        {chapter.context}
                      </span>
                    </div>
                    <h3 className="mt-3 text-2xl font-medium tracking-tight text-[var(--ink)]">
                      {chapter.title}
                    </h3>
                    <p className="mt-3 text-[var(--ink-secondary)] leading-relaxed">
                      {chapter.summary}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* MONUMENTAL CONTACT & FOOTER */}
      <footer id="contact" className="scroll-mt-16 bg-[#0d0d0c] text-[#f2f0ea]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-20 sm:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-16 border-b border-[#262522]">
            <div className="lg:col-span-7">
              <h2 className="text-4xl sm:text-5xl lg:text-6xl font-medium tracking-[-0.035em] leading-[1.03] max-w-[15ch]">
                Custom type,{' '}
                <span className="font-serif-display italic font-normal text-[#4d88ff]">
                  licensing
                </span>
                , or tooling.
              </h2>
              <p className="mt-5 text-[#a5a298] max-w-lg leading-relaxed">
                Available for bespoke logotypes, custom typeface commissions, enterprise font
                licensing, and browser-based typographic software collaborations.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="inline-flex items-center gap-2 h-12 px-6 bg-[#4d88ff] text-[#0a0a0a] text-sm font-semibold hover:bg-[#6c9eff] transition-colors"
                >
                  Email {PROFILE.email}
                  <ArrowUpRight className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={copyEmail}
                  className="inline-flex items-center gap-2 h-12 px-5 border border-[#2c2b28] bg-[#151513] text-sm text-[#f2f0ea] hover:border-[#f2f0ea] transition-colors cursor-pointer"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-[#4d88ff]" />
                  ) : (
                    <Copy className="w-4 h-4 text-[#8a877e]" />
                  )}
                  <span>{copied ? 'Copied' : 'Copy address'}</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div>
                <h3 className="font-mono-tech text-xs text-[#7d7a72] mb-3">
                  Platforms &amp; Foundries
                </h3>
                <ul className="space-y-1">
                  {PROFILE.links.map((link) => (
                    <li key={link.url}>
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-between w-full py-2.5 text-sm text-[#f2f0ea] hover:text-[#4d88ff] transition-colors border-b border-[#262522]"
                      >
                        <span>{link.label}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#7d7a72]" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="font-mono-tech text-xs text-[#7d7a72] mb-3">Index</h3>
                <ul className="space-y-1">
                  {NAV_ITEMS.map((item) => (
                    <li key={item.href}>
                      <a
                        href={item.href}
                        className="inline-flex items-center w-full py-2.5 text-sm text-[#a5a298] hover:text-[#f2f0ea] transition-colors border-b border-[#262522]"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs font-mono-tech text-[#7d7a72]">
            <span>
              © {new Date().getFullYear()} {PROFILE.name} — {PROFILE.role}
            </span>
            <span>
              {PROFILE.location} · YGY {wibTime} WIB
            </span>
          </div>
        </div>
      </footer>
    </div>
  )
}
