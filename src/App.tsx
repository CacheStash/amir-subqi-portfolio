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

const NAV_ITEMS = [
  { label: 'Foundries', href: '#foundries' },
  { label: 'Tooling', href: '#tooling' },
  { label: 'Practice', href: '#practice' },
  { label: 'Contact', href: '#contact' },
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

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', dark)
    const metaTheme = document.querySelector('meta[name="theme-color"]')
    if (metaTheme) {
      metaTheme.setAttribute('content', dark ? '#0d0d0c' : '#f3f1eb')
    }
  }, [dark])

  // Update Yogyakarta WIB clock every 30s
  useEffect(() => {
    const id = window.setInterval(() => setWibTime(formatWibTime()), 30_000)
    return () => window.clearInterval(id)
  }, [])

  // Keyboard shortcut: press G to toggle baseline/column grid, Escape to close menu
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

      {/* Sticky Swiss Header — desktop nav activates at lg (1024px) so 768px tablet never clips */}
      <header className="sticky top-0 z-50 bg-[var(--canvas)]/95 backdrop-blur-sm border-b border-[var(--rule)]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          {/* Wordmark */}
          <a
            href="#top"
            className="inline-flex items-center gap-2.5 text-sm font-semibold tracking-tight text-[var(--ink)] py-2"
          >
            <span className="inline-block w-2.5 h-2.5 bg-[var(--accent)]" aria-hidden="true" />
            <span>Amir Subqi</span>
          </a>

          {/* Desktop Navigation (lg+) */}
          <nav aria-label="Primary" className="hidden lg:flex items-center gap-7">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm text-[var(--ink-secondary)] hover:text-[var(--ink)] transition-colors py-2"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Utilities */}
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

      {/* Mobile & Tablet Navigation Drawer */}
      {menuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className="fixed inset-0 top-16 z-40 lg:hidden bg-[var(--canvas)] border-t border-[var(--rule)] flex flex-col justify-between p-6 sm:p-8 overflow-y-auto"
        >
          <nav className="flex flex-col divide-y divide-[var(--rule)] border-b border-[var(--rule)]">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="py-5 text-2xl font-medium tracking-tight text-[var(--ink)] hover:text-[var(--accent)] transition-colors flex items-center justify-between"
              >
                <span>{item.label}</span>
                <ArrowUpRight className="w-5 h-5 text-[var(--ink-muted)]" />
              </a>
            ))}
          </nav>

          <div className="pt-8 space-y-4">
            <div className="flex items-center justify-between text-xs font-mono-tech text-[var(--ink-muted)]">
              <span>{PROFILE.location}</span>
              <span>{wibTime} WIB</span>
            </div>
            <a
              href={`mailto:${PROFILE.email}`}
              className="inline-flex items-center gap-2 text-sm font-medium text-[var(--accent)] py-2"
            >
              {PROFILE.email}
            </a>
          </div>
        </div>
      )}

      <main id="top">
        {/* HERO — Asymmetric Swiss Split, Headline & Primary Actions Above the Fold */}
        <section className="border-b border-[var(--rule)]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 sm:py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left Editorial Column */}
            <div className="lg:col-span-7 flex flex-col justify-between">
              <h1 className="text-[2.5rem] sm:text-6xl lg:text-[4.25rem] font-medium tracking-[-0.035em] leading-[1.03] text-[var(--ink)] max-w-[16ch]">
                Typefaces, marks, and the{' '}
                <span className="font-serif-display italic font-normal text-[var(--accent)]">
                  tools
                </span>{' '}
                that build them.
              </h1>

              <p className="mt-6 text-base sm:text-lg text-[var(--ink-secondary)] max-w-[54ch] leading-relaxed">
                Amir Subqi Setiaji is an independent type designer, brand &amp; logo designer, and
                creative technologist based in Yogyakarta — running{' '}
                <a
                  href="https://subqi.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--ink)] underline decoration-[var(--rule)] underline-offset-4 hover:decoration-[var(--accent)]"
                >
                  Subqi Studio
                </a>{' '}
                and co-operating{' '}
                <a
                  href="https://bombastype.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--ink)] underline decoration-[var(--rule)] underline-offset-4 hover:decoration-[var(--accent)]"
                >
                  Bombastype Foundry
                </a>
                .
              </p>

              {/* Primary + Secondary Actions (generous 44px height) */}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href="#foundries"
                  className="inline-flex items-center gap-2 h-11 px-5 bg-[var(--ink)] text-[var(--canvas)] text-sm font-medium hover:bg-[var(--accent)] hover:text-[var(--on-accent)] transition-colors"
                >
                  Explore Foundries
                  <ArrowUpRight className="w-4 h-4" />
                </a>

                <button
                  type="button"
                  onClick={copyEmail}
                  className="inline-flex items-center gap-2 h-11 px-5 border border-[var(--rule)] bg-[var(--surface)] text-sm text-[var(--ink)] hover:border-[var(--ink)] transition-colors cursor-pointer"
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

              {/* Compact Swiss Metadata Ledger */}
              <dl className="mt-10 pt-6 border-t border-[var(--rule)] grid grid-cols-2 sm:grid-cols-3 gap-6 text-sm">
                <div>
                  <dt className="font-mono-tech text-xs text-[var(--ink-muted)]">Practice</dt>
                  <dd className="mt-1 font-medium text-[var(--ink)]">100% Independent</dd>
                </div>
                <div>
                  <dt className="font-mono-tech text-xs text-[var(--ink-muted)]">Active Since</dt>
                  <dd className="mt-1 font-medium text-[var(--ink)] tabular">2012 — Present</dd>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <dt className="font-mono-tech text-xs text-[var(--ink-muted)]">Base</dt>
                  <dd className="mt-1 font-medium text-[var(--ink)]">Sleman, Yogyakarta</dd>
                </div>
              </dl>
            </div>

            {/* Right Interactive Bezier Glyph Specimen */}
            <div className="lg:col-span-5">
              <BezierSpecimen />
            </div>
          </div>
        </section>

        {/* FOUNDRIES & TYPE SPECIMEN */}
        <section id="foundries" className="border-b border-[var(--rule)] scroll-mt-16">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 sm:py-24">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-10 border-b border-[var(--rule)]">
              <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.025em] text-[var(--ink)]">
                Foundries &amp; Commercial Releases
              </h2>
              <p className="text-sm text-[var(--ink-secondary)] max-w-md">
                Original type families licensed directly through independent foundry infrastructure
                and global design marketplaces.
              </p>
            </div>

            {/* Two Flagship Foundries */}
            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[var(--rule)] border-b border-[var(--rule)]">
              {FOUNDRIES.map((foundry, idx) => (
                <article
                  key={foundry.id}
                  className={`py-8 sm:py-10 ${idx === 0 ? 'md:pr-10' : 'md:pl-10'}`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-2xl font-medium tracking-tight text-[var(--ink)]">
                        {foundry.name}
                      </h3>
                      <p className="text-sm text-[var(--ink-muted)] mt-1">{foundry.role}</p>
                    </div>

                    <a
                      href={foundry.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono-tech text-xs text-[var(--accent)] border border-[var(--rule)] px-3 h-9 hover:border-[var(--accent)] transition-colors shrink-0"
                    >
                      {foundry.displayUrl}
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>

                  <p className="mt-5 text-[var(--ink-secondary)] leading-relaxed">
                    {foundry.summary}
                  </p>

                  <ul className="mt-5 space-y-2.5 text-sm text-[var(--ink-secondary)]">
                    {foundry.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span
                          className="inline-block w-1.5 h-1.5 bg-[var(--accent)] mt-2 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  {foundry.accentLink && (
                    <div className="mt-5 pt-4 border-t border-[var(--rule)]">
                      <a
                        href={foundry.accentLink.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-mono-tech text-xs text-[var(--ink-secondary)] hover:text-[var(--accent)] transition-colors py-1"
                      >
                        Affiliate Program: {foundry.accentLink.label}
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  )}
                </article>
              ))}
            </div>

            {/* Interactive Typeface Release Specimen */}
            <div className="mt-10 sm:mt-12">
              <div className="flex items-baseline justify-between gap-4 mb-4">
                <h3 className="text-lg font-medium text-[var(--ink)]">Selected Release Index</h3>
                <span className="font-mono-tech text-xs text-[var(--ink-muted)]">
                  5 commercial families
                </span>
              </div>
              <SpecimenWorkbench />
            </div>

            {/* Global Distribution Ledger */}
            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 border border-[var(--rule)] divide-y md:divide-y-0 md:divide-x divide-[var(--rule)] bg-[var(--surface)]">
              {DISTRIBUTION_CHANNELS.map((channel) => (
                <div key={channel.name} className="p-5 sm:p-6 flex flex-col justify-between gap-3">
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

        {/* CREATIVE TECHNOLOGY & TOOLING */}
        <section id="tooling" className="border-b border-[var(--rule)] scroll-mt-16">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 sm:py-24">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-10 border-b border-[var(--rule)]">
              <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.025em] text-[var(--ink)]">
                Creative Technology &amp; Tooling
              </h2>
              <p className="text-sm text-[var(--ink-secondary)] max-w-md">
                Browser-based software built to solve real bottlenecks in vector drafting,
                lettering digitization, and OpenType production.
              </p>
            </div>

            {/* Tooling Ledger Rows */}
            <div className="divide-y divide-[var(--rule)] border-b border-[var(--rule)]">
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

            {/* Interactive Optical Kerning Micro-Lab */}
            <div className="mt-10">
              <KerningLab />
            </div>
          </div>
        </section>

        {/* PRACTICE, TRAJECTORY & CORE CAPABILITIES */}
        <section id="practice" className="border-b border-[var(--rule)] scroll-mt-16">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 sm:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
              {/* Left Narrative Column */}
              <div className="lg:col-span-5">
                <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.025em] text-[var(--ink)] leading-tight">
                  Over a decade of independent craft, zero office jobs.
                </h2>
                <p className="mt-5 text-[var(--ink-secondary)] leading-relaxed">
                  Since starting in vocational high school in 2012, every typeface, brand mark, and
                  software tool has been built independently from Yogyakarta for a global audience.
                </p>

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

                {/* Curated Education Footnote */}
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

              {/* Right Trajectory Timeline */}
              <div className="lg:col-span-7 divide-y divide-[var(--rule)] border-t lg:border-t-0 lg:border-l border-[var(--rule)] lg:pl-12">
                {TRAJECTORY.map((chapter) => (
                  <article key={chapter.period} className="py-7 first:pt-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-mono-tech text-sm font-medium text-[var(--accent)]">
                        {chapter.period}
                      </span>
                      <span className="font-mono-tech text-xs text-[var(--ink-muted)]">
                        {chapter.context}
                      </span>
                    </div>
                    <h3 className="mt-2.5 text-xl font-medium text-[var(--ink)]">
                      {chapter.title}
                    </h3>
                    <p className="mt-2.5 text-[var(--ink-secondary)] leading-relaxed">
                      {chapter.summary}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* CONTACT & FOOTER */}
      <footer id="contact" className="scroll-mt-16 bg-[var(--surface)]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-14 border-b border-[var(--rule)]">
            <div className="lg:col-span-7">
              <h2 className="text-3xl sm:text-5xl font-medium tracking-[-0.03em] text-[var(--ink)] leading-[1.08] max-w-[16ch]">
                Custom type, licensing, or creative tooling.
              </h2>
              <p className="mt-4 text-[var(--ink-secondary)] max-w-lg">
                Available for bespoke logotypes, custom typeface commissions, enterprise font
                licensing, and typographic software collaborations.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="inline-flex items-center gap-2 h-11 px-5 bg-[var(--accent)] text-[var(--on-accent)] text-sm font-medium hover:bg-[var(--accent-hover)] transition-colors"
                >
                  Email {PROFILE.email}
                  <ArrowUpRight className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={copyEmail}
                  className="inline-flex items-center gap-2 h-11 px-4 border border-[var(--rule)] bg-[var(--canvas)] text-sm text-[var(--ink)] hover:border-[var(--ink)] transition-colors cursor-pointer"
                >
                  {copied ? <Check className="w-4 h-4 text-[var(--accent)]" /> : <Copy className="w-4 h-4 text-[var(--ink-muted)]" />}
                  <span>{copied ? 'Copied' : 'Copy address'}</span>
                </button>
              </div>
            </div>

            {/* Verified External Links */}
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div>
                <h3 className="font-mono-tech text-xs text-[var(--ink-muted)] mb-3">
                  Platforms &amp; Foundries
                </h3>
                <ul className="space-y-1">
                  {PROFILE.links.map((link) => (
                    <li key={link.url}>
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-between w-full py-2.5 text-sm text-[var(--ink)] hover:text-[var(--accent)] transition-colors border-b border-[var(--rule)]/60"
                      >
                        <span>{link.label}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="font-mono-tech text-xs text-[var(--ink-muted)] mb-3">Index</h3>
                <ul className="space-y-1">
                  {NAV_ITEMS.map((item) => (
                    <li key={item.href}>
                      <a
                        href={item.href}
                        className="inline-flex items-center w-full py-2.5 text-sm text-[var(--ink-secondary)] hover:text-[var(--ink)] transition-colors border-b border-[var(--rule)]/60"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Consistent Bottom Bar */}
          <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs font-mono-tech text-[var(--ink-muted)]">
            <span>
              © {new Date().getFullYear()} {PROFILE.name} — {PROFILE.role}
            </span>
            <span>{PROFILE.location} · YGY {wibTime} WIB</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
