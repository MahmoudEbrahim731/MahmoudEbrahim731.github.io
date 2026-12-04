import { useMemo } from 'react'

const GRAIN_TILE_SIZE = 128
const GRAIN_SEED = 0x5f3759df
const LCG_MULTIPLIER = 1664525
const LCG_INCREMENT = 1013904223

function generateGrainDataUrl(): string {
  if (typeof document === 'undefined') return ''
  const canvas = document.createElement('canvas')
  canvas.width = GRAIN_TILE_SIZE
  canvas.height = GRAIN_TILE_SIZE
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''

  const imageData = ctx.createImageData(GRAIN_TILE_SIZE, GRAIN_TILE_SIZE)
  const data = imageData.data
  let state = GRAIN_SEED

  for (let i = 0; i < data.length; i += 4) {
    state = (state * LCG_MULTIPLIER + LCG_INCREMENT) >>> 0
    const lum = (state >>> 24) & 0xff
    data[i] = lum
    data[i + 1] = lum
    data[i + 2] = lum
    data[i + 3] = 255
  }

  ctx.putImageData(imageData, 0, 0)
  return canvas.toDataURL('image/png')
}

/**
 * Generates a deterministic 128x128 monochrome film-grain texture tile once on mount
 * and renders it as a fixed, pointer-events-none overlay at opacity 0.025.
 */
export function FilmGrain() {
  const tileUrl = useMemo(() => generateGrainDataUrl(), [])

  if (!tileUrl) return null

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 opacity-[0.025]"
      style={{
        backgroundImage: `url(${tileUrl})`,
        backgroundRepeat: 'repeat',
        backgroundSize: `${GRAIN_TILE_SIZE}px ${GRAIN_TILE_SIZE}px`,
      }}
    />
  )
}
