import { describe, expect, it } from 'vitest'
import { createSeededRandom, createTerrainGrid } from '../terrainShaders'

describe('terrainShaders deterministic math & grid geometry', () => {
  it('produces reproducible pseudo-random sequences in [0, 1)', () => {
    const a = createSeededRandom(731)
    const b = createSeededRandom(731)
    const c = createSeededRandom(732)

    const seqA = Array.from({ length: 8 }, () => a())
    const seqB = Array.from({ length: 8 }, () => b())
    const seqC = Array.from({ length: 8 }, () => c())

    expect(seqA).toEqual(seqB)
    expect(seqA).not.toEqual(seqC)
    for (const val of seqA) {
      expect(val).toBeGreaterThanOrEqual(0)
      expect(val).toBeLessThan(1)
    }
  })

  it('reduces mesh vertex density on mobile compared to desktop', () => {
    const desktop = createTerrainGrid(false)
    const mobile = createTerrainGrid(true)

    expect(mobile.vertCount).toBeLessThan(desktop.vertCount)
    expect(desktop.cols).toBe(46)
    expect(desktop.rows).toBe(30)
    expect(mobile.cols).toBe(24)
    expect(mobile.rows).toBe(16)
    expect(desktop.nodeIndices.length).toBeGreaterThan(0)
    expect(mobile.nodeIndices.length).toBeGreaterThan(0)

    desktop.lineGeo.dispose()
    desktop.pointsGeo.dispose()
    mobile.lineGeo.dispose()
    mobile.pointsGeo.dispose()
  })
})
