import { ArrowUpRight } from 'lucide-react'
import {
  CREDENTIALS,
  EDUCATION,
  TOOL_GROUPS,
  type CredentialItem,
} from '../data/portfolio'
import { CornerCrosshair } from './CornerCrosshair'
import { MaskedReveal } from './MotionPrimitives'

interface CredentialsSectionProps {
  onSelectCredential: (cred: CredentialItem) => void
}

export function CredentialsSection({ onSelectCredential }: CredentialsSectionProps) {
  return (
    <section
      id="credentials"
      aria-labelledby="credentials-heading"
      className="relative scroll-mt-16 border-b border-[rgba(255,255,255,0.08)]"
    >
      <div className="relative mx-auto max-w-[960px] px-6 py-20 sm:px-8 sm:py-24 md:border-x md:border-[rgba(255,255,255,0.08)]">
        <CornerCrosshair className="hidden md:block absolute -bottom-[5.5px] -left-[5.5px]" />
        <CornerCrosshair className="hidden md:block absolute -bottom-[5.5px] -right-[5.5px]" />

        <MaskedReveal>
          <p className="font-mono text-[11px] tracking-[0.06em] text-[#71717A]">
            STACK &amp; VERIFIED CREDENTIALS
          </p>
          <h2
            id="credentials-heading"
            className="mt-2.5 text-[30px] font-medium leading-[0.95] tracking-[-0.04em] text-[#F5F5F7] sm:text-[36px]"
          >
            Tools, training &amp; academics.
          </h2>
        </MaskedReveal>

        {/* Technical Stack — Open Hairline Index Rows (No Boxes, No Progress Bars) */}
        <div className="mt-12">
          <h3 className="text-[12px] font-medium text-[#71717A]">Technical Stack</h3>
          <div className="mt-3 divide-y divide-[rgba(255,255,255,0.08)] border-y border-[rgba(255,255,255,0.08)]">
            {TOOL_GROUPS.map((group) => (
              <div
                key={group.category}
                className="grid grid-cols-1 gap-2 py-4 sm:grid-cols-[180px_1fr] sm:items-baseline sm:gap-6"
              >
                <span className="text-[13px] font-medium text-[#E2E8F0]">
                  {group.category}
                </span>
                <span className="text-[14px] leading-[1.6] text-[#9A9AA6]">
                  {group.items.join(' · ')}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Verified Credentials & Education — Open Hairline Index Rows */}
        <div className="mt-14">
          <h3 className="text-[12px] font-medium text-[#71717A]">
            Credentials &amp; Education
          </h3>
          <div className="mt-3 divide-y divide-[rgba(255,255,255,0.08)] border-y border-[rgba(255,255,255,0.08)]">
            {CREDENTIALS.map((cred) => (
              <div
                key={cred.id}
                className="flex flex-col justify-between gap-4 py-5 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-[15px] font-medium tracking-[-0.015em] text-[#F5F5F7]">
                    {cred.title}
                  </p>
                  <p className="mt-1 text-[13px] text-[#9A9AA6]">
                    <span>{cred.issuer}</span>
                    <span className="mx-2 text-[#71717A]">·</span>
                    <span className="font-mono text-[12px] text-[#71717A]">
                      {cred.meta}
                    </span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4 shrink-0">
                  <button
                    type="button"
                    onClick={() => onSelectCredential(cred)}
                    className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#D4C5B0] transition-colors hover:text-[#F5F5F7]"
                  >
                    <span>View Certificate</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>

                  {cred.externalUrl && cred.externalLabel ? (
                    <a
                      href={cred.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[12.5px] text-[#9A9AA6] transition-colors hover:text-[#F5F5F7]"
                    >
                      <span>{cred.externalLabel}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  ) : null}
                </div>
              </div>
            ))}

            {/* Education Row */}
            <div className="flex flex-col justify-between gap-2 py-5 sm:flex-row sm:items-center">
              <div>
                <p className="text-[15px] font-medium tracking-[-0.015em] text-[#F5F5F7]">
                  {EDUCATION.degree}
                </p>
                <p className="mt-1 text-[13px] text-[#9A9AA6]">
                  {EDUCATION.institution}
                </p>
              </div>
              <span className="font-mono text-[12px] text-[#71717A] shrink-0">
                {EDUCATION.status}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
