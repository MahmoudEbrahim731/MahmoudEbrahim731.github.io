import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import type { ProjectItem } from '../data/portfolio'
import { CornerCrosshair } from './CornerCrosshair'
import {
  AnimatedMetricValue,
  SpecularFrame,
  TiltPreview,
} from './MotionPrimitives'

type SpecTab = 'overview' | 'features' | 'stack'

const SPEC_TABS: Array<{ id: SpecTab; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'features', label: 'Key Features' },
  { id: 'stack', label: 'Tech Stack' },
]

function ProjectMedia({ project }: { project: ProjectItem }) {
  const [videoFailed, setVideoFailed] = useState(false)
  const showVideo = Boolean(project.previewVideo) && !videoFailed

  return (
    <div>
      <TiltPreview className="w-full">
        <div className="relative aspect-[16/10] w-full overflow-hidden border border-[rgba(255,255,255,0.08)] bg-[#060608]">
          {showVideo && project.previewVideo ? (
            <video
              src={project.previewVideo}
              poster={project.previewImage}
              autoPlay
              loop
              muted
              playsInline
              onError={() => setVideoFailed(true)}
              aria-label={project.previewAlt}
              className="h-full w-full object-cover object-top"
            />
          ) : (
            <img
              src={project.previewImage}
              alt={project.previewAlt}
              loading="lazy"
              className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover/specular:scale-[1.015]"
            />
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060608]/35 via-transparent to-transparent"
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
  project: ProjectItem
  activeTab: SpecTab
}) {
  if (activeTab === 'overview') {
    return (
      <p className="text-[13.5px] leading-[1.65] text-[#9A9AA6]">
        {project.overview}
      </p>
    )
  }

  if (activeTab === 'features') {
    return (
      <ul className="space-y-2.5 text-[13px] leading-[1.55] text-[#9A9AA6]">
        {project.features.map((feat) => (
          <li key={feat} className="flex items-start gap-2.5">
            <span
              aria-hidden="true"
              className="mt-2 h-1 w-1 shrink-0 bg-[#D4C5B0]"
            />
            <span>{feat}</span>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <div className="divide-y divide-[rgba(255,255,255,0.08)] border-y border-[rgba(255,255,255,0.08)]">
      {project.stack.map((tech, idx) => (
        <div
          key={tech}
          className="flex items-center justify-between py-2.5 text-[13px]"
        >
          <span className="text-[#F5F5F7]">{tech}</span>
          <span className="font-mono text-[11px] text-[#71717A]">
            0{idx + 1}
          </span>
        </div>
      ))}
    </div>
  )
}

export function ProjectCard({ project }: { project: ProjectItem }) {
  const [activeTab, setActiveTab] = useState<SpecTab>('overview')

  return (
    <article id={`project-${project.id}`} className="scroll-mt-24">
      <SpecularFrame className="p-6 sm:p-8">
        <CornerCrosshair className="absolute -top-[5.5px] -left-[5.5px] z-20" />
        <CornerCrosshair className="absolute -top-[5.5px] -right-[5.5px] z-20" />
        <CornerCrosshair className="absolute -bottom-[5.5px] -left-[5.5px] z-20" />
        <CornerCrosshair className="absolute -bottom-[5.5px] -right-[5.5px] z-20" />

        <div className="flex flex-col justify-between gap-4 border-b border-[rgba(255,255,255,0.08)] pb-6 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-2.5 font-mono text-[11px] tracking-[0.04em] text-[#71717A]">
              <span>{project.index}</span>
              <span>·</span>
              <span>{project.year}</span>
              <span>·</span>
              <span className="text-[#9A9AA6]">{project.category}</span>
            </div>

            <div className="mt-2.5 flex items-baseline gap-3">
              <h3 className="text-[28px] font-medium leading-[0.95] tracking-[-0.035em] text-[#F5F5F7] sm:text-[32px]">
                {project.title}
              </h3>
              {project.version ? (
                <span className="font-mono text-[12px] text-[#D4C5B0]">
                  {project.version}
                </span>
              ) : null}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {project.links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className={
                  link.primary
                    ? 'inline-flex h-9 items-center gap-1.5 bg-[#F5F5F7] px-4 text-[12px] font-medium text-[#060608] transition-colors hover:bg-[#E2E8F0]'
                    : 'inline-flex h-9 items-center gap-1.5 border border-[rgba(255,255,255,0.12)] bg-[#060608] px-4 text-[12px] text-[#E2E8F0] transition-colors hover:border-[#D4C5B0]/50 hover:text-[#D4C5B0]'
                }
              >
                <span>{link.label}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            ))}
          </div>
        </div>

        <div className="mt-7 grid grid-cols-1 items-start gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <ProjectMedia project={project} />

          <div className="flex flex-col">
            <p className="text-[14px] leading-[1.6] text-[#9A9AA6]">
              {project.summary}
            </p>

            <div
              role="tablist"
              aria-label={`${project.title} specification tabs`}
              className="mt-6 inline-flex w-full border border-[rgba(255,255,255,0.08)] bg-[#060608] p-1"
            >
              {SPEC_TABS.map((tab) => {
                const isSelected = activeTab === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative flex-1 py-2 text-[12px] font-medium transition-colors ${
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

            <div role="tabpanel" className="mt-5 min-h-[144px]">
              <ProjectTabPanel project={project} activeTab={activeTab} />
            </div>
          </div>
        </div>
      </SpecularFrame>
    </article>
  )
}
