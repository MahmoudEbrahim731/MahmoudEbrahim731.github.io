import { describe, expect, it } from 'vitest'
import { createDataMorphScene, NODE_COUNT } from '../dataMorphScene'

describe('dataMorphScene 3D morph targets & stage rigs', () => {
  it('builds 160 nodes across 4 stage target buffers and disposes cleanly', () => {
    const assets = createDataMorphScene()

    expect(assets.nodeInstanced.count).toBe(NODE_COUNT)
    expect(assets.stageTargets).toHaveLength(4)
    assets.stageTargets.forEach((buf) => {
      expect(buf).toHaveLength(NODE_COUNT * 3)
    })
    expect(assets.dimSatellites).toHaveLength(4)
    expect(assets.kpiBars).toHaveLength(6)
    expect(assets.kpiBars.filter((b) => b.isPeak)).toHaveLength(1)

    expect(() => assets.dispose()).not.toThrow()
  })
})
