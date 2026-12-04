export interface DatumItem {
  label: string
  value: string
  mono: boolean
}

export interface ProfileData {
  name: string
  fullName: string
  eyebrow: string
  headline: string
  bio: string
  email: string
  github: string
  linkedin: string
  cvUrl: string | null
  portrait: {
    src: string
    alt: string
    indexLabel: string
    locationTag: string
  }
  datum: DatumItem[]
}

export interface NavLinkItem {
  label: string
  href: string
  external: boolean
}

export interface WorkflowStage {
  id: string
  step: string
  title: string
  shortRole: string
  summary: string
  detail: string
  artifacts: string[]
}

export interface ProjectLink {
  label: string
  href: string
  primary: boolean
}

export interface ProjectMetric {
  target?: number
  suffix?: string
  value?: string
  label: string
}

export interface CaseStudyItem {
  id: string
  index: string
  title: string
  badge: string
  version?: string | null
  year: string
  category: string
  summary: string
  problem: string
  data: string
  method: string
  insights: string[]
  metrics: ProjectMetric[]
  stack: string[]
  previewImage: string
  previewWidth: number
  previewHeight: number
  previewAlt: string
  links: ProjectLink[]
}

export interface ToolGroup {
  category: string
  items: string[]
}

export interface CredentialItem {
  id: string
  title: string
  issuer: string
  meta: string
  image: string
  imageAlt: string
  externalUrl: string | null
  externalLabel: string | null
}

export interface EducationItem {
  degree: string
  institution: string
  status: string
}

export declare const PROFILE: ProfileData
export declare const NAV_LINKS: NavLinkItem[]
export declare const WORKFLOW_STAGES: WorkflowStage[]
export declare const DATA_PROJECTS: CaseStudyItem[]
export declare const PROTOTYPE_PROJECTS: CaseStudyItem[]
export declare const TOOL_GROUPS: ToolGroup[]
export declare const CREDENTIALS: CredentialItem[]
export declare const EDUCATION: EducationItem
