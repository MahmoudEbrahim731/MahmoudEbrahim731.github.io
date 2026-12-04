import { describe, expect, it } from 'vitest'
import { createConstellationScene } from '../constellationScene'

describe('constellationScene Three.js hierarchy', () => {
  it('constructs 4 labeled workflow nodes, 3 directional pulses, and disposes cleanly', () => {
    const assets = createConstellationScene()

    expect(assets.primaryNodes).toHaveLength(4)
    expect(assets.primaryHalos).toHaveLength(4)
    expect(assets.pulseMeshes).toHaveLength(3)
    expect(assets.pulseSegments).toHaveLength(3)

    expect(() => assets.dispose()).not.toThrow()
  })
})
