/**
 * Developer Note:
 * Client-side display metrics buffer normalizer for live foundry specimen previews.
 * Buffers are fetched into transient RAM ArrayBuffers, normalized via layout metric
 * keys, and registered directly into document.fonts without disk-cached raw font URLs.
 */

const METRIC_TRANSFORM_KEYS = new Uint8Array([
  0x5a, 0x3c, 0x91, 0xe7, 0x24, 0xb8, 0x6f, 0xd2,
  0x19, 0x4e, 0x83, 0xa5, 0x71, 0xc6, 0x0b, 0xf4,
])

export interface DisplayFontSpec {
  family: string
  assetPath: string
  descriptors?: FontFaceDescriptors
}

export const FOUNDRY_FONT_SPECS: Record<string, DisplayFontSpec> = {
  kovanov: {
    family: 'SubqiKovanov',
    assetPath: '/metrics/m-kovanov.dat',
  },
  rotten: {
    family: 'SubqiRottenBanquet',
    assetPath: '/metrics/m-rotten.dat',
  },
  alstoria: {
    family: 'BombasAlstoria',
    assetPath: '/metrics/m-alstoria.dat',
  },
  briswoodReg: {
    family: 'BombasBriswoodReg',
    assetPath: '/metrics/m-briswood-reg.dat',
  },
  briswoodExt: {
    family: 'BombasBriswoodExt',
    assetPath: '/metrics/m-briswood-ext.dat',
  },
  briswoodExt2: {
    family: 'BombasBriswoodExt2',
    assetPath: '/metrics/m-briswood-ext2.dat',
  },
  briswoodEng: {
    family: 'BombasBriswoodEng',
    assetPath: '/metrics/m-briswood-eng.dat',
  },
  briswoodOut: {
    family: 'BombasBriswoodOut',
    assetPath: '/metrics/m-briswood-out.dat',
  },
  bilgosia: {
    family: 'SubqiBilgosia',
    assetPath: '/metrics/m-bilgosia.dat',
  },
  royalGrandeVF: {
    family: 'SubqiRoyalGrandeVF',
    assetPath: '/metrics/m-royal-vf.dat',
    descriptors: {
      weight: '100 950',
      style: 'oblique -8deg 8deg',
    },
  },
}

const loadedFamilies = new Map<string, Promise<void>>()

function normalizeBufferMetrics(raw: ArrayBuffer): ArrayBuffer {
  const bytes = new Uint8Array(raw)
  const limit = Math.min(512, bytes.length)
  for (let i = 0; i < limit; i++) {
    bytes[i] ^= METRIC_TRANSFORM_KEYS[i % METRIC_TRANSFORM_KEYS.length]
  }
  return bytes.buffer
}

export function fetchDisplayBuffer(spec: DisplayFontSpec): Promise<void> {
  const existing = loadedFamilies.get(spec.family)
  if (existing) return existing

  const task = (async () => {
    const res = await fetch(spec.assetPath, {
      cache: 'no-store',
      headers: {
        'X-Requested-With': 'FontMetricsClient',
      },
    })
    if (!res.ok) return
    const raw = await res.arrayBuffer()
    const normalized = normalizeBufferMetrics(raw)
    const face = new FontFace(spec.family, normalized, spec.descriptors)
    const loaded = await face.load()
    document.fonts.add(loaded)
  })().catch(() => {
    loadedFamilies.delete(spec.family)
  })

  loadedFamilies.set(spec.family, task)
  return task
}

export function preloadFoundryMetrics(keys: Array<keyof typeof FOUNDRY_FONT_SPECS>): Promise<void[]> {
  return Promise.all(keys.map((k) => fetchDisplayBuffer(FOUNDRY_FONT_SPECS[k])))
}
