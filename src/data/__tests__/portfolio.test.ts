import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  CREDENTIALS,
  DATA_PROJECTS,
  EDUCATION,
  NAV_LINKS,
  PROFILE,
  PROTOTYPE_PROJECTS,
  TOOL_GROUPS,
  WORKFLOW_STAGES,
} from '../portfolio'

const PUBLIC_DIR = resolve(process.cwd(), 'public')

describe('portfolio data integrity', () => {
  it('lists Business Analysis & BI first and avoids claiming unverified framework expertise', () => {
    expect(TOOL_GROUPS[0].category).toBe('Business Analysis & BI')
    const allTools = TOOL_GROUPS.flatMap((g) => g.items).join(' ')
    expect(allTools).not.toContain('Electron')
    expect(allTools).not.toContain('TypeScript')
    expect(allTools).not.toContain('React')
  })

  it('includes 2 core Data & BI projects and 2 AI-assisted prototypes with existing images', () => {
    expect(DATA_PROJECTS).toHaveLength(2)
    expect(PROTOTYPE_PROJECTS).toHaveLength(2)

    for (const project of [...DATA_PROJECTS, ...PROTOTYPE_PROJECTS]) {
      const imgPath = resolve(PUBLIC_DIR, project.previewImage.replace(/^\//, ''))
      expect(existsSync(imgPath)).toBe(true)
      expect(project.previewWidth).toBeGreaterThan(0)
      expect(project.previewHeight).toBeGreaterThan(0)
      expect(project.links.length).toBeGreaterThanOrEqual(1)
      for (const link of project.links) {
        expect(link.href.startsWith('https://')).toBe(true)
      }
    }
  })

  it('references existing portrait, og-preview, and redacted certificate assets', () => {
    expect(existsSync(resolve(PUBLIC_DIR, PROFILE.portrait.src.replace(/^\//, '')))).toBe(true)
    expect(existsSync(resolve(PUBLIC_DIR, 'assets/og-preview.png'))).toBe(true)
    for (const cred of CREDENTIALS) {
      expect(existsSync(resolve(PUBLIC_DIR, cred.image.replace(/^\//, '')))).toBe(true)
    }
  })

  it('defines the 4-stage Collect -> Clean -> Analyze -> Decide workflow and education', () => {
    expect(WORKFLOW_STAGES.map((s) => s.title)).toEqual([
      'Collect',
      'Clean',
      'Analyze',
      'Decide',
    ])
    expect(EDUCATION.degree).toContain('Business Analysis')
    expect(NAV_LINKS.length).toBeGreaterThanOrEqual(4)
  })
})
