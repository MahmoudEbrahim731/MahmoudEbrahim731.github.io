import { describe, expect, it } from 'vitest'
import { createSculptureScene } from '../sculptureScene'

describe('sculptureScene Three.js hierarchy', () => {
  it('constructs obsidian core, wireframe cage, and 3 orbital rings with clean disposal', () => {
    const assets = createSculptureScene()

    expect(assets.ringHandles).toHaveLength(3)
    expect(assets.sculptureGroup.children.length).toBe(5)
    expect(assets.cageMat.opacity).toBeCloseTo(0.28)

    expect(() => assets.dispose()).not.toThrow()
  })
})
