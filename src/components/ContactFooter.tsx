import { ArrowUp, ArrowUpRight, Check, Copy, Mail } from 'lucide-react'
import { PROFILE } from '../data/portfolio'
import { CornerCrosshair } from './CornerCrosshair'
import { MagneticButton, MaskedReveal } from './MotionPrimitives'

interface ContactFooterProps {
  copied: boolean
  onCopyEmail: () => void
}

export function ContactFooter({ copied, onCopyEmail }: ContactFooterProps) {
  return (
    <>
      <section
        id="contact"
        aria-labelledby="contact-heading"
        className="relative scroll-mt-16 border-b border-[rgba(255,255,255,0.08)]"
      >
        <div className="relative mx-auto max-w-[960px] px-6 py-20 sm:px-8 sm:py-24 md:border-x md:border-[rgba(255,255,255,0.08)]">
          <CornerCrosshair className="hidden md:block absolute -bottom-[5.5px] -left-[5.5px]" />
          <CornerCrosshair className="hidden md:block absolute -bottom-[5.5px] -right-[5.5px]" />

          <MaskedReveal>
            <p className="font-mono text-[11px] tracking-[0.06em] text-[#71717A]">
              CONTACT
            </p>
            <h2
              id="contact-heading"
              className="mt-2.5 max-w-[18ch] text-[30px] font-medium leading-[1.03] tracking-[-0.035em] text-[#F5F5F7] sm:text-[38px]"
            >
              Let&apos;s turn raw data into clear decisions.
            </h2>
            <p className="mt-4 max-w-[46ch] text-[14.5px] leading-[1.6] text-[#9A9AA6]">
              Open to Business Analysis internships and freelance data work.
            </p>
          </MaskedReveal>

          <div className="mt-9 flex flex-wrap items-center gap-3.5">
            <MagneticButton
              href={PROFILE.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-1.5 bg-[#F5F5F7] px-5 text-[13px] font-medium tracking-[-0.01em] text-[#060608] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#E2E8F0] hover:shadow-[0_10px_28px_-8px_rgba(226,232,240,0.24)]"
            >
              <span>Connect on LinkedIn</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </MagneticButton>

            <button
              type="button"
              onClick={onCopyEmail}
              className="inline-flex h-10 items-center gap-2 border border-[rgba(255,255,255,0.12)] bg-transparent px-4 text-[13px] text-[#F5F5F7] transition-colors hover:border-[#D4C5B0]/50 hover:text-[#D4C5B0]"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#D4C5B0]" /> : <Copy className="h-3.5 w-3.5 text-[#9A9AA6]" />}
              <span>{copied ? 'Email Copied' : 'Copy Email'}</span>
            </button>

            <a
              href={`mailto:${PROFILE.email}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-2 px-3 text-[13px] text-[#9A9AA6] transition-colors hover:text-[#F5F5F7]"
            >
              <Mail className="h-3.5 w-3.5" />
              <span>Email Me</span>
            </a>

            <a
              href={PROFILE.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-1 px-3 text-[13px] text-[#9A9AA6] transition-colors hover:text-[#F5F5F7]"
            >
              <span>GitHub</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </section>

      <footer className="mx-auto flex max-w-[960px] flex-col justify-between gap-4 px-6 py-10 text-[12px] text-[#71717A] sm:flex-row sm:items-center sm:px-8 md:border-x md:border-[rgba(255,255,255,0.08)]">
        <span>&copy; 2026 {PROFILE.fullName}</span>
        <a
          href="#top"
          className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#9A9AA6] transition-colors hover:text-[#F5F5F7]"
        >
          <span>Back to top</span>
          <ArrowUp className="h-3 w-3" />
        </a>
      </footer>
    </>
  )
}
