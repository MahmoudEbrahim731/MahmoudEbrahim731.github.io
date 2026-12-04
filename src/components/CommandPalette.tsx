import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowUpRight,
  Award,
  BarChart3,
  Copy,
  FileDown,
  FileSpreadsheet,
  Layers,
  Search,
  Terminal,
} from 'lucide-react'
import { PROFILE } from '../data/portfolio'

interface CommandAction {
  id: string
  label: string
  hint: string
  keywords: string
  icon: 'marketing' | 'excel' | 'velt' | 'maren' | 'creds' | 'copy' | 'external' | 'cv'
  run: () => void
}

interface CommandPaletteProps {
  open: boolean
  onClose: () => void
  onCopyEmail: () => void
}

function CommandPaletteDialog({
  onClose,
  onCopyEmail,
}: Omit<CommandPaletteProps, 'open'>) {
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement | null>(null)

  const actions = useMemo<CommandAction[]>(
    () => [
      {
        id: 'jump-approach',
        label: 'Jump to Approach',
        hint: 'BA Workflow · 3D',
        keywords: 'approach workflow ba business analysis requirements 3d',
        icon: 'creds',
        run: () => {
          document.getElementById('approach')?.scrollIntoView({ behavior: 'smooth' })
          onClose()
        },
      },
      {
        id: 'jump-marketing',
        label: 'Jump to Retail Marketing Star Schema',
        hint: 'Data & BI · 01',
        keywords: 'sql power bi marketing star schema campaigns roas 1m rows',
        icon: 'marketing',
        run: () => {
          document.getElementById('project-marketing-star-schema')?.scrollIntoView({ behavior: 'smooth' })
          onClose()
        },
      },
      {
        id: 'jump-excel',
        label: 'Jump to European QSR Sales Audit',
        hint: 'Data & BI · 02',
        keywords: 'excel qsr sales audit power query sumifs dashboard',
        icon: 'excel',
        run: () => {
          document.getElementById('project-excel-sales-analysis')?.scrollIntoView({ behavior: 'smooth' })
          onClose()
        },
      },
      {
        id: 'jump-velt',
        label: 'Jump to Velt',
        hint: 'Prototype · 03',
        keywords: 'velt windows desktop clipboard ocr ai-assisted spec',
        icon: 'velt',
        run: () => {
          document.getElementById('project-velt')?.scrollIntoView({ behavior: 'smooth' })
          onClose()
        },
      },
      {
        id: 'jump-maren',
        label: 'Jump to MAREN',
        hint: 'Prototype · 04',
        keywords: 'maren concept store apparel ecommerce business rules',
        icon: 'maren',
        run: () => {
          document.getElementById('project-maren')?.scrollIntoView({ behavior: 'smooth' })
          onClose()
        },
      },
      {
        id: 'view-credentials',
        label: 'View Credentials',
        hint: 'Stack & Certs',
        keywords: 'credentials certificates techtrek aws education stack',
        icon: 'creds',
        run: () => {
          document.getElementById('credentials')?.scrollIntoView({ behavior: 'smooth' })
          onClose()
        },
      },
      {
        id: 'copy-email',
        label: 'Copy Email',
        hint: PROFILE.email,
        keywords: 'email mail contact copy mahmoudibrahim20066',
        icon: 'copy',
        run: () => {
          onCopyEmail()
          onClose()
        },
      },
      {
        id: 'open-github',
        label: 'Open GitHub',
        hint: 'MahmoudEbrahim731',
        keywords: 'github code repositories profile',
        icon: 'external',
        run: () => {
          window.open(PROFILE.github, '_blank', 'noopener,noreferrer')
          onClose()
        },
      },
      {
        id: 'open-linkedin',
        label: 'Open LinkedIn',
        hint: 'Profile',
        keywords: 'linkedin network profile resume',
        icon: 'external',
        run: () => {
          window.open(PROFILE.linkedin, '_blank', 'noopener,noreferrer')
          onClose()
        },
      },
      ...(PROFILE.cvUrl
        ? [
            {
              id: 'download-cv',
              label: 'Download CV',
              hint: 'PDF · 1 Page',
              keywords: 'cv resume pdf download',
              icon: 'cv' as const,
              run: () => {
                if (!PROFILE.cvUrl) return
                const anchor = document.createElement('a')
                anchor.href = PROFILE.cvUrl
                anchor.download = 'Mahmoud_Ibrahim_CV.pdf'
                document.body.appendChild(anchor)
                anchor.click()
                anchor.remove()
                onClose()
              },
            },
          ]
        : []),
    ],
    [onClose, onCopyEmail],
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return actions
    return actions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        a.hint.toLowerCase().includes(q) ||
        a.keywords.includes(q),
    )
  }, [actions, query])

  useEffect(() => {
    const timer = window.setTimeout(() => inputRef.current?.focus(), 20)
    document.body.style.overflow = 'hidden'
    return () => {
      window.clearTimeout(timer)
      document.body.style.overflow = ''
    }
  }, [])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSelectedIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSelectedIndex((prev) =>
          filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0,
        )
      } else if (e.key === 'Enter') {
        e.preventDefault()
        const target = filtered[selectedIndex]
        if (target) target.run()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [filtered, onClose, selectedIndex])

  const renderIcon = (kind: CommandAction['icon']) => {
    const cls = 'h-4 w-4 shrink-0 text-[#9A9AA6]'
    switch (kind) {
      case 'marketing':
        return <BarChart3 className={cls} />
      case 'excel':
        return <FileSpreadsheet className={cls} />
      case 'velt':
        return <Terminal className={cls} />
      case 'maren':
        return <Layers className={cls} />
      case 'creds':
        return <Award className={cls} />
      case 'copy':
        return <Copy className={cls} />
      case 'cv':
        return <FileDown className={cls} />
      default:
        return <ArrowUpRight className={cls} />
    }
  }

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.14 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#060608]/80 px-4 pt-[14vh] backdrop-blur-md"
    >
      <motion.div
        initial={{ opacity: 0, y: -10, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -8, scale: 0.985 }}
        transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[540px] border border-[rgba(255,255,255,0.14)] bg-[#0D0E12]/95 shadow-2xl backdrop-blur-xl"
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 border-b border-[rgba(255,255,255,0.08)] px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-[#71717A]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setSelectedIndex(0)
            }}
            placeholder="Type a command or jump to a section..."
            aria-label="Search commands"
            className="w-full bg-transparent text-[14px] text-[#F5F5F7] placeholder:text-[#71717A] focus:outline-none"
          />
          <kbd className="border border-[rgba(255,255,255,0.10)] bg-[#060608] px-1.5 py-0.5 font-mono text-[10px] text-[#71717A]">
            ESC
          </kbd>
        </div>

        {/* Action List */}
        <div className="max-h-[340px] overflow-y-auto py-1.5">
          {filtered.length === 0 ? (
            <p className="px-4 py-6 text-center text-[13px] text-[#71717A]">
              No matching commands.
            </p>
          ) : (
            filtered.map((action, idx) => {
              const isActive = idx === selectedIndex
              return (
                <button
                  key={action.id}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={action.run}
                  className={`flex w-full items-center justify-between px-4 py-2.5 text-left transition-colors ${
                    isActive
                      ? 'bg-[rgba(255,255,255,0.06)] text-[#F5F5F7]'
                      : 'text-[#9A9AA6]'
                  }`}
                >
                  <span className="flex items-center gap-3 text-[13.5px]">
                    {renderIcon(action.icon)}
                    <span>{action.label}</span>
                  </span>
                  <span className="font-mono text-[11px] text-[#71717A]">
                    {action.hint}
                  </span>
                </button>
              )
            })
          )}
        </div>

        {/* Footer Key Hints */}
        <div className="flex items-center justify-between border-t border-[rgba(255,255,255,0.08)] px-4 py-2 font-mono text-[10.5px] text-[#71717A]">
          <span>↑↓ Navigate · Enter Select</span>
          <span>⌘K / Ctrl+K</span>
        </div>
      </motion.div>
    </motion.div>
  )
}

export function CommandPalette({ open, onClose, onCopyEmail }: CommandPaletteProps) {
  return (
    <AnimatePresence>
      {open ? <CommandPaletteDialog onClose={onClose} onCopyEmail={onCopyEmail} /> : null}
    </AnimatePresence>
  )
}
