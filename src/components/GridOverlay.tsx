export function GridOverlay({ visible }: { visible: boolean }) {
  if (!visible) return null

  return (
    <div
      className="fixed inset-0 z-40 pointer-events-none select-none"
      aria-hidden="true"
    >
      {/* 12-Column Swiss Grid */}
      <div className="max-w-7xl mx-auto h-full px-5 sm:px-8 grid grid-cols-4 md:grid-cols-8 lg:grid-cols-12 gap-4">
        {Array.from({ length: 12 }).map((_, i) => (
          <div
            key={i}
            className={`h-full border-x border-[var(--accent)]/15 bg-[var(--accent-grid)] ${
              i >= 4 && i < 8 ? 'hidden md:block' : ''
            } ${i >= 8 ? 'hidden lg:block' : ''}`}
          />
        ))}
      </div>

      {/* Subtle 32px Typographic Baseline Rhythm */}
      <div
        className="absolute inset-0 opacity-35"
        style={{
          backgroundImage: 'linear-gradient(to bottom, var(--accent) 1px, transparent 1px)',
          backgroundSize: '100% 32px',
          opacity: 0.08,
        }}
      />
    </div>
  )
}
