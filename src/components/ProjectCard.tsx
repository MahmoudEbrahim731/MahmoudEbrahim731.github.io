import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import type { CaseStudyItem } from '../data/portfolio'
import { CornerCrosshair } from './CornerCrosshair'
import {
  AnimatedMetricValue,
  SpecularFrame,
  TiltPreview,
} from './MotionPrimitives'

type CaseTab = 'problem' | 'method' | 'insights'

const CASE_TABS: Array<{ id: CaseTab; label: string }> = [
  { id: 'problem', label: 'Problem & Data' },
  { id: 'method', label: 'Method & Stack' },
  { id: 'insights', label: 'Verified Insights' },
]

function ProjectMedia({ project }: { project: CaseStudyItem }) {
  return (
    <div>
      <TiltPreview className="w-full">
        <div className="relative aspect-[16/10] w-full overflow-hidden border border-[rgba(255,255,255,0.08)] bg-[#060608]">
          <img
            src={project.previewImage}
            alt={project.previewAlt}
            width={project.previewWidth}
            height={project.previewHeight}
            loading="lazy"
            className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover/specular:scale-[1.025]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060608]/30 via-transparent to-transparent"
          />
        </div>
      </TiltPreview>

      <dl className="mt-3 grid grid-cols-3 divide-x divide-[rgba(255,255,255,0.08)] border border-[rgba(255,255,255,0.08)] bg-[#060608]/75">
        {project.metrics.map((metric) => (
          <div key={metric.label} className="px-3 py-2.5">
            <dd>
              <AnimatedMetricValue
                target={metric.target}
                suffix={metric.suffix}
                value={metric.value}
              />
            </dd>
            <dt className="mt-0.5 text-[11px] text-[#71717A]">{metric.label}</dt>
          </div>
        ))}
      </dl>
    </div>
  )
}

function ProjectTabPanel({
  project,
  activeTab,
}: {
  project: CaseStudyItem
  activeTab: CaseTab
}) {
  if (activeTab === 'problem') {
    return (
      <div className="space-y-3 text-[13.5px] leading-[1.6] text-[#9A9AA6]">
        <div>
          <span className="font-mono text-[10.5px] tracking-[0.06em] text-[#D4C5B0]">
            PROBLEM
          </span>
          <p className="mt-1">{project.problem}</p>
        </div>
        <div>
          <span className="font-mono text-[10.5px] tracking-[0.06em] text-[#71717A]">
            DATA SCOPE
          </span>
          <p className="mt-1">{project.data}</p>
        </div>
      </div>
    )
  }

  if (activeTab === 'method') {
    return (
      <div className="space-y-4">
        <p className="text-[13.5px] leading-[1.6] text-[#9A9AA6]">
          {project.method}
        </p>
        <div className="divide-y divide-[rgba(255,255,255,0.08)] border-y border-[rgba(255,255,255,0.08)]">
          {project.stack.map((tech, idx) => (
            <div
              key={tech}
              className="flex items-center justify-between py-2 text-[12.5px]"
            >
              <span className="text-[#F5F5F7]">{tech}</span>
              <span className="font-mono text-[10.5px] text-[#71717A]">
                0{idx + 1}
              </span>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <ul className="space-y-2.5 text-[13px] leading-[1.58] text-[#9A9AA6]">
      {project.insights.map((item) => (
        <li key={item} className="flex items-start gap-2.5">
          <span
            aria-hidden="true"
            className="mt-2 h-1 w-1 shrink-0 bg-[#D4C5B0]"
          />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  )
}

export function ProjectCard({ project }: { project: CaseStudyItem }) {
  const [activeTab, setActiveTab] = useState<CaseTab>('problem')

  return (
    <article id={`project-${project.id}`} className="scroll-mt-24">
      <SpecularFrame className="p-6 sm:p-8">
        <CornerCrosshair className="absolute -top-[5.5px] -left-[5.5px] z-20" />
        <CornerCrosshair className="absolute -top-[5.5px] -right-[5.5px] z-20" />
        <CornerCrosshair className="absolute -bottom-[5.5px] -left-[5.5px] z-20" />
        <CornerCrosshair className="absolute -bottom-[5.5px] -right-[5.5px] z-20" />

        <div className="flex flex-col justify-between gap-4 border-b border-[rgba(255,255,255,0.08)] pb-6 sm:flex-row sm:items-end">
          <div>
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] tracking-[0.04em] text-[#71717A]">
              <span>{project.index}</span>
              <span>·</span>
              <span>{project.year}</span>
              <span>·</span>
              <span className="text-[#9A9AA6]">{project.category}</span>
            </div>

            <div className="mt-2.5 flex flex-wrap items-baseline gap-3">
              <h3 className="text-[26px] font-medium leading-[1.04] tracking-[-0.03em] text-[#F5F5F7] sm:text-[30px]">
                {project.title}
              </h3>
              {project.version ? (
                <span className="font-mono text-[12px] text-[#D4C5B0]">
                  {project.version}
                </span>
              ) : null}
            </div>

            <p className="mt-2 inline-block border border-[rgba(255,255,255,0.10)] bg-[#060608] px-2.5 py-1 font-mono text-[10.5px] text-[#D4C5B0]">
              {project.badge}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {project.links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className={
                  link.primary
                    ? 'inline-flex h-9 items-center gap-1.5 bg-[#F5F5F7] px-4 text-[12px] font-medium text-[#060608] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#E2E8F0] hover:shadow-[0_8px_22px_-6px_rgba(226,232,240,0.2)]'
                    : 'inline-flex h-9 items-center gap-1.5 border border-[rgba(255,255,255,0.12)] bg-[#060608] px-4 text-[12px] text-[#E2E8F0] transition-colors hover:border-[#D4C5B0]/50 hover:text-[#D4C5B0]'
                }
              >
                <span>{link.label}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            ))}
          </div>
        </div>

        <div className="mt-7 grid grid-cols-1 items-start gap-8 lg:grid-cols-[1.08fr_0.92fr]">
          <ProjectMedia project={project} />

          <div className="flex flex-col">
            <p className="text-[14px] leading-[1.6] text-[#9A9AA6]">
              {project.summary}
            </p>

            <div
              role="tablist"
              aria-label={`${project.title} case study tabs`}
              className="mt-6 inline-flex w-full border border-[rgba(255,255,255,0.08)] bg-[#060608] p-1"
            >
              {CASE_TABS.map((tab) => {
                const isSelected = activeTab === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative flex-1 py-2 text-[11.5px] font-medium transition-colors ${
                      isSelected ? 'text-[#F5F5F7]' : 'text-[#71717A] hover:text-[#9A9AA6]'
                    }`}
                  >
                    {isSelected ? (
                      <motion.span
                        layoutId={`spec-tab-${project.id}`}
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        className="absolute inset-0 border border-[rgba(255,255,255,0.12)] bg-[#0D0E12]"
                      />
                    ) : null}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                )
              })}
            </div>

            <div role="tabpanel" className="mt-5 min-h-[172px]">
              <ProjectTabPanel project={project} activeTab={activeTab} />
            </div>
          </div>
        </div>
      </SpecularFrame>
    </article>
  )
}
