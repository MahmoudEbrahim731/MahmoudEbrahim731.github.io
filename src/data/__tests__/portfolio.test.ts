import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  CREDENTIALS,
  EDUCATION,
  NAV_LINKS,
  PROFILE,
  PROJECTS,
  TOOL_GROUPS,
  WORKFLOW_STAGES,
} from '../portfolio'

const PUBLIC_DIR = resolve(process.cwd(), 'public')

describe('portfolio data integrity', () => {
  it('places Business Analysis & BI first in technical stack', () => {
    expect(TOOL_GROUPS[0].category).toBe('Business Analysis & BI')
    expect(TOOL_GROUPS.map((g) => g.category)).toEqual([
      'Business Analysis & BI',
      'Development',
      'Cloud',
    ])
  })

  it('includes exactly Velt and MAREN with valid verified URLs and existing local images', () => {
    expect(PROJECTS).toHaveLength(2)
    expect(PROJECTS.map((p) => p.id)).toEqual(['velt', 'maren'])

    for (const project of PROJECTS) {
      const imgPath = resolve(PUBLIC_DIR, project.previewImage.replace(/^\//, ''))
      expect(existsSync(imgPath)).toBe(true)
      expect(project.links.length).toBeGreaterThanOrEqual(2)
      for (const link of project.links) {
        expect(link.href.startsWith('https://')).toBe(true)
      }
    }
  })

  it('references existing portrait and redacted certificate assets', () => {
    expect(existsSync(resolve(PUBLIC_DIR, PROFILE.portrait.src.replace(/^\//, '')))).toBe(true)
    for (const cred of CREDENTIALS) {
      expect(existsSync(resolve(PUBLIC_DIR, cred.image.replace(/^\//, '')))).toBe(true)
    }
  })

  it('defines 3 BA workflow stages, education, and valid navigation links', () => {
    expect(WORKFLOW_STAGES).toHaveLength(3)
    expect(EDUCATION.degree).toContain('Business Analytics')
    expect(NAV_LINKS.length).toBeGreaterThanOrEqual(4)
  })
})
