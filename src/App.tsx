import { useEffect, useRef, useState } from 'react'
import {
  ArrowUp,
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
  TRAJECTORY,
} from './data/profile'
import { Preloader } from './components/Preloader'
import { ScrollConstellation } from './components/ScrollConstellation'
import { DynamicCursorField } from './components/DynamicCursorField'
import { HeroHeadline } from './components/HeroHeadline'
import { BezierSpecimen } from './components/BezierSpecimen'
import { ReactiveMarquee } from './components/ReactiveMarquee'
import { SpecimenWorkbench } from './components/SpecimenWorkbench'
import { VariableRoyalGrandeSection } from './components/VariableRoyalGrandeSection'
import { LayeredBriswoodSection } from './components/LayeredBriswoodSection'
import { ScrollManifesto } from './components/ScrollManifesto'
import { VectorTraceSlider } from './components/VectorTraceSlider'
import { KerningLab } from './components/KerningLab'
import { GridOverlay } from './components/GridOverlay'
import { ProjectDrawer, type CaseSheetItem } from './components/ProjectDrawer'
import { useElementScrollProgress, useInViewOnce } from './hooks/useScrollProgress'

const NAV_ITEMS = [
  { label: 'Foundries', href: '#foundries' },
  { label: 'Variable', href: '#variable' },
  { label: 'Layered', href: '#layered' },
  { label: 'Craft', href: '#craft' },
  { label: 'Practice', href: '#practice' },
  { label: 'Contact', href: '#contact' },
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
      'Independent type foundry producing and licensing commercial display, editorial, and variable families worldwide on a native serverless architecture — no CMS bloat.',
    highlights: [
      'Commercial releases including Rotten Banquet, Kovanov, Bilgosia, and Royal Grande Variable',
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
      'Collaborative commercial foundry building layered chromatic and display typefaces for branding, desktop, and logo systems alongside independent partner distribution.',
    highlights: [
      'Commercial releases including Alstoria, Sacred Bridge, and the 5-layer chromatic Briswood family',
      'Custom multi-layer chromatic OpenType TypeTester for instant brand lockup testing',
      'Direct commercial licensing and global creator affiliate distribution',
    ],
    stack: ['Typeface Design', 'Layered Type', 'Chromatic TypeTester', 'Serverless Storefront'],
  },
  {
    id: 'brand-logotypes',
    category: 'BRAND & LETTERING',
    title: 'Custom Marks & Logotypes',
    role: 'Brand & Lettering Designer',
    year: 'SINCE 2012',
    glyphWatermark: 'A',
    summary:
      'Over a decade crafting bespoke brand identities, custom wordmarks, and hand-tuned display lettering for international clients across publishing, apparel, and digital products.',
    highlights: [
      '100% self-employed global brand and logo design practice launched straight from vocational high school in 2012',
      'Precision vector construction built on clean cubic Bezier geometry and strict nodes at extremes',
      'Tailored display lettering engineered for crisp reproduction from small marks to large-scale packaging',
    ],
    stack: ['Brand Identity', 'Custom Logotypes', 'Hand Lettering', 'Vector Construction'],
  },
  {
    id: 'foundry-engineering',
    category: 'WEB & OPENTYPE',
    title: 'Native Foundry Platforms',
    role: 'Creative Technologist',
    year: 'ACTIVE',
    glyphWatermark: 'N',
    summary:
      'Purpose-built web engineering for independent type foundries — combining edge-protected font previews, multi-axis variable specimens, and lightweight serverless commerce.',
    highlights: [
      'Zero-CMS architecture running cleanly on Cloudflare Workers, Pages, R2, and Supabase',
      'Interactive multi-layer chromatic and variable OpenType TypeTesters engineered in React & TypeScript',
      'Stream-protected binary font previews designed to safeguard commercial foundry catalogs',
    ],
    stack: ['React & TypeScript', 'Cloudflare Edge', 'Supabase', 'OpenType Web Specs'],
  },
]

export default function App() {
  const [dark, setDark] = useState(true)
  const [showGrid, setShowGrid] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [activeSheet, setActiveSheet] = useState<CaseSheetItem | null>(null)

  const cardsRef = useRef<HTMLDivElement | null>(null)
  const proofRef = useRef<HTMLDivElement | null>(null)
  const timelineRef = useRef<HTMLDivElement | null>(null)
  const footerRef = useRef<HTMLElement | null>(null)

  const cardsInView = useInViewOnce(cardsRef, 0.14)
  const cardsProgress = useElementScrollProgress(cardsRef, 0)
  const proofProgress = useElementScrollProgress(proofRef, 0.5)
  const timelineProgress = useElementScrollProgress(timelineRef, 0)
  const footerInView = useInViewOnce(footerRef, 0.2)

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', dark)
    const metaTheme = document.querySelector('meta[name="theme-color"]')
    if (metaTheme) {
      metaTheme.setAttribute('content', dark ? '#0d0d0c' : '#f3f1eb')
    }
  }, [dark])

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
    <div className="min-h-screen bg-[var(--canvas)] text-[var(--ink)] transition-colors duration-200 relative">
      <ScrollConstellation dark={dark} />
      <Preloader />
      <DynamicCursorField />
      <GridOverlay visible={showGrid} />
      <ProjectDrawer item={activeSheet} onClose={() => setActiveSheet(null)} />

      {/* Sticky Swiss Header — no clock, desktop nav activates at lg (1024px) */}
      <header className="sticky top-0 z-50 bg-[var(--canvas)]/80 backdrop-blur-md border-b border-[var(--rule)]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 h-16 flex items-center justify-between gap-4">
          <a
            href="#top"
            className="inline-flex items-center gap-2.5 text-sm font-semibold tracking-tight text-[var(--ink)] py-2"
          >
            <span className="inline-block w-2.5 h-2.5 bg-[var(--accent)]" aria-hidden="true" />
            <span>AMIR SUBQI</span>
          </a>

          <nav aria-label="Primary" className="hidden lg:flex items-center gap-7">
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
                className="py-5 text-3xl sm:text-5xl font-medium tracking-tight text-white hover:opacity-80 transition-opacity flex items-center justify-between"
              >
                <span>{item.label}</span>
                <ArrowUpRight className="w-6 h-6 opacity-80" />
              </a>
            ))}
          </nav>

          <div className="pt-8 space-y-2">
            <div className="text-xs font-mono-tech text-white/75">{PROFILE.location}</div>
            <a
              href={`mailto:${PROFILE.email}`}
              className="inline-flex items-center gap-2 text-base font-medium text-white underline underline-offset-4 py-1"
            >
              {PROFILE.email}
            </a>
          </div>
        </div>
      )}

      <main id="top" className="relative z-10">
        {/* HERO — Optical-Hover Headline + Real Kovanov Shape-Based OpenType Node Editor */}
        <section className="border-b border-[var(--rule)]">
          <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-12 sm:py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 flex flex-col justify-between">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono-tech text-xs text-[var(--ink-muted)] mb-6">
                <span>SLEMAN, YOGYAKARTA</span>
                <span>·</span>
                <span>INDEPENDENT SINCE 2012</span>
              </div>

              <HeroHeadline />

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

        {/* SCROLL-REACTIVE DIRECTION-REVERSING MARQUEE */}
        <ReactiveMarquee />

        {/* FOUNDRIES & LIVE REAL-FONT PROOF SHEET */}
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

            {/* 4 Swiss Architectural Poster Cards — Staggered Scroll Reveal + Parallax Watermarks */}
            <div ref={cardsRef} className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-5">
              {CASE_SHEETS.map((sheet, idx) => {
                const isDarkCard = idx === 0 || idx === 3
                const watermarkShift = (cardsProgress - 0.5) * (idx % 2 === 0 ? -36 : 36)
                return (
                  <button
                    key={sheet.id}
                    type="button"
                    onClick={() => setActiveSheet(sheet)}
                    style={{ transitionDelay: cardsInView ? `${idx * 95}ms` : '0ms' }}
                    className={`group text-left border transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] p-7 sm:p-9 relative overflow-hidden flex flex-col justify-between min-h-[290px] sm:min-h-[320px] cursor-pointer ${
                      cardsInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
                    } ${
                      isDarkCard
                        ? 'bg-[#0d0d0c]/95 text-[#f2f0ea] border-[#262522] hover:border-[#4d88ff]'
                        : 'bg-[var(--surface)]/95 text-[var(--ink)] border-[var(--rule)] hover:border-[var(--accent)]'
                    }`}
                  >
                    <span
                      style={{ transform: `translate3d(0, ${watermarkShift.toFixed(1)}px, 0)` }}
                      className={`font-serif-display italic text-[13rem] sm:text-[16rem] leading-none absolute -right-4 -bottom-10 select-none pointer-events-none transition-transform duration-300 group-hover:scale-105 ${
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

            {/* Live Real-Font Foundry Proof Sheet — Scroll-Driven Scale Unfold */}
            <div
              ref={proofRef}
              style={{
                transform: `scale(${(0.955 + Math.min(1, proofProgress * 1.8) * 0.045).toFixed(4)}) translate3d(0, ${((1 - Math.min(1, proofProgress * 1.8)) * 22).toFixed(1)}px, 0)`,
              }}
              className="mt-14 transition-transform duration-200 ease-out will-change-transform"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-4 mb-4">
                <h3 className="text-2xl font-medium tracking-tight text-[var(--ink)]">
                  Live Foundry Proof Sheet
                </h3>
                <span className="font-mono-tech text-xs text-[var(--ink-muted)]">
                  Rotten Banquet · Kovanov · Alstoria · Briswood · Bilgosia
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
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FULL-BLEED COBALT BLUE SECTION — 2-AXIS ROYAL GRANDE VARIABLE FONT */}
        <VariableRoyalGrandeSection />

        {/* CHROMATIC LAYERED FONT STACKING — BRISWOOD (5 REAL LAYERS) */}
        <LayeredBriswoodSection />

        {/* FULL-BLEED OBSIDIAN SCROLL-SCRUBBED MANIFESTO */}
        <ScrollManifesto />

        {/* PRECISION TYPE CRAFT & CONTOUR LABS */}
        <section id="craft" className="border-b border-[var(--rule)] scroll-mt-16">
          <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-24">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-12 border-b border-[var(--rule)]">
              <h2 className="text-4xl sm:text-5xl lg:text-6xl font-medium tracking-[-0.035em] leading-[1.02] text-[var(--ink)]">
                Contour{' '}
                <span className="font-serif-display italic font-normal text-[var(--accent)]">
                  Precision
                </span>{' '}
                &amp; Optical Craft
              </h2>
              <p className="text-sm sm:text-base text-[var(--ink-secondary)] max-w-md">
                Every commercial family is engineered down to its cubic Bezier extrema, balanced
                sidebearings, and optical pair kerning.
              </p>
            </div>

            {/* Real Kovanov Black Solid Block vs Nodes at Extremes Comparator */}
            <div className="mt-10">
              <VectorTraceSlider />
            </div>

            {/* Interactive Optical Kerning Lab */}
            <div className="mt-6">
              <KerningLab />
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

              <div
                ref={timelineRef}
                className="lg:col-span-7 divide-y divide-[var(--rule)] border-t lg:border-t-0 lg:border-l border-[var(--rule)] lg:pl-12 relative"
              >
                {/* Scroll-Drawing Vertical Cobalt Progress Line */}
                <div
                  aria-hidden="true"
                  style={{ height: `${Math.min(100, Math.round(timelineProgress * 115))}%` }}
                  className="hidden lg:block absolute top-0 left-[-1px] w-[2px] bg-[var(--accent)] transition-[height] duration-150 ease-out"
                />

                {TRAJECTORY.map((chapter, idx) => {
                  const lit = timelineProgress >= idx * 0.24
                  return (
                    <article
                      key={chapter.period}
                      className={`py-8 first:pt-0 transition-all duration-500 ${
                        lit ? 'opacity-100 translate-x-0' : 'opacity-45 translate-x-2'
                      }`}
                    >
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
                  )
                })}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* MONUMENTAL BOLD "LET'S TALK" CONTACT SECTION & FOOTER */}
      <footer
        ref={footerRef}
        id="contact"
        className="scroll-mt-16 bg-[#0d0d0c] text-[#f2f0ea] relative z-10 overflow-hidden border-t border-[#262522]"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pt-20 sm:pt-28 pb-12 relative z-10">
          {/* Centered Eyebrow & Giant Slot-Roll "LET'S TALK" CTA with Mask-Up Reveal */}
          <div className="flex flex-col items-center text-center pb-16 sm:pb-24 border-b border-[#262522]">
            <p className="inline-flex items-center gap-2.5 font-mono-tech text-xs sm:text-sm text-[#8a877e] mb-6">
              <span className="inline-block w-2 h-2 rounded-full bg-[#4d88ff]" />
              <span>Custom typefaces, brand marks, or enterprise licensing?</span>
            </p>

            {/* Giant Vertical Slot-Roll CTA */}
            <div className="overflow-hidden">
              <a
                href={`mailto:${PROFILE.email}`}
                aria-label={`Let's talk — email ${PROFILE.email}`}
                className={`group relative inline-block overflow-hidden h-[1.02em] text-[clamp(3.6rem,13.5vw,13.5rem)] font-semibold tracking-[-0.04em] leading-[1.02] uppercase select-none transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  footerInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'
                }`}
              >
                <span className="block transition-transform duration-500 ease-[cubic-bezier(0.83,0,0.17,1)] group-hover:-translate-y-1/2">
                  <span className="block h-[1.02em]">
                    <span className="text-[#f2f0ea]">LET&apos;S </span>
                    <span className="text-[#4d88ff]">TALK</span>
                  </span>
                  <span className="block h-[1.02em] text-[#4d88ff]" aria-hidden="true">
                    LET&apos;S TALK
                  </span>
                </span>
              </a>
            </div>

            {/* Email with animated underline wipe + quick Copy */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <a
                href={`mailto:${PROFILE.email}`}
                className="group relative text-base sm:text-xl font-medium text-[#d8d5cc] hover:text-[#4d88ff] transition-colors py-1"
              >
                <span>{PROFILE.email}</span>
                <span className="absolute left-0 right-0 bottom-0 h-px bg-[#4d88ff] origin-right scale-x-0 group-hover:origin-left group-hover:scale-x-100 transition-transform duration-500" />
              </a>

              <button
                type="button"
                onClick={copyEmail}
                className="inline-flex items-center gap-1.5 h-10 px-4 border border-[#2c2b28] bg-[#151513] text-xs font-mono-tech text-[#d8d5cc] hover:border-[#4d88ff] hover:text-white transition-colors cursor-pointer"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-[#4d88ff]" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-[#8a877e]" />
                )}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          {/* 3-Column Meta Row: Index, Foundries (Subqi & Bombastype only), & Back-to-Top Circle */}
          <div className="py-12 grid grid-cols-1 sm:grid-cols-3 gap-8 items-start border-b border-[#262522]">
            <div>
              <h3 className="font-mono-tech text-xs text-[#7d7a72] mb-3">Index</h3>
              <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#b5b2a8]">
                {NAV_ITEMS.map((item) => (
                  <li key={item.href}>
                    <a href={item.href} className="hover:text-white transition-colors py-1 inline-block">
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-mono-tech text-xs text-[#7d7a72] mb-3">Foundries</h3>
              <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-[#f2f0ea]">
                {PROFILE.links.map((link) => (
                  <li key={link.url}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 hover:text-[#4d88ff] transition-colors py-1"
                    >
                      <span>{link.label}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#7d7a72]" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex sm:justify-end">
              <a
                href="#top"
                aria-label="Back to top"
                className="w-14 h-14 rounded-full border border-[#2c2b28] bg-[#151513] flex items-center justify-center text-[#f2f0ea] hover:border-[#4d88ff] hover:bg-[#4d88ff] hover:text-[#0a0a0a] transition-colors"
              >
                <ArrowUp className="w-5 h-5" />
              </a>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs font-mono-tech text-[#7d7a72]">
            <span>
              © {new Date().getFullYear()} {PROFILE.name} — {PROFILE.role}
            </span>
            <span>{PROFILE.location}</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
