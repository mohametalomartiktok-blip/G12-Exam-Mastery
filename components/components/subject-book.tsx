'use client'

import { cn } from '@/lib/utils'
import { CURRICULUM_TOTAL, letterGrade, type Subject, type SubjectStats } from '@/lib/data'

export type WorkspaceMode = 'practice' | 'weak' | 'mock'

export function SubjectBook({
  subject,
  stats,
  mockThreshold,
  onOpen,
  index,
}: {
  subject: Subject
  stats: SubjectStats
  mockThreshold: number
  onOpen: (mode: WorkspaceMode) => void
  index: number
}) {
  const pct = Math.round((stats.completed / CURRICULUM_TOTAL) * 100)
  const accuracy = stats.completed ? Math.round((stats.correct / stats.completed) * 100) : 0
  const locked = stats.completed < mockThreshold

  return (
    <article
      className="rise-in group relative flex flex-col overflow-hidden rounded-r-lg rounded-l-sm border-l-[12px] border-espresso bg-parchment shadow-[4px_6px_0_#E5D9C3,6px_8px_20px_rgba(35,24,18,0.14),inset_4px_0_8px_rgba(255,255,255,0.35)] transition-transform duration-300 hover:-translate-y-1"
      style={{ animationDelay: `${index * 70}ms` }}
      aria-labelledby={`book-${subject.id}`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-1.5 bg-gradient-to-r from-cream/40 to-transparent"
      />
      <div
        className="relative flex flex-col gap-1 px-5 pb-6 pt-5 text-cream"
        style={{ backgroundColor: subject.cover }}
        dir={subject.rtl ? 'rtl' : undefined}
      >
        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-cream/70">
          {subject.shortName} · Vol. XII
        </span>
        <h3
          id={`book-${subject.id}`}
          className={cn('text-2xl font-bold leading-tight', subject.rtl ? 'font-arabic' : 'font-serif')}
        >
          {subject.name}
        </h3>
        <span aria-hidden="true" className="mt-3 block h-px w-16 bg-cream/40" />
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5" dir={subject.rtl ? 'rtl' : undefined}>
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-sm text-sepia">
            <bdi>
              <span className="font-semibold tabular-nums text-ink">{stats.completed}</span>
              <span className="tabular-nums"> / {CURRICULUM_TOTAL}</span> questions
            </bdi>
          </p>
          <span className="font-serif text-sm font-bold text-espresso">{letterGrade(accuracy)}</span>
        </div>
        <div
          className="h-2 overflow-hidden rounded-full bg-espresso/10"
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${subject.name} completion`}
        >
          <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: subject.cover }} />
        </div>
        <p className="text-xs tabular-nums text-sepia">
          <bdi>{accuracy}% accuracy</bdi>
        </p>

        <div className="mt-auto flex flex-col gap-2">
          <BookButton primary onClick={() => onOpen('practice')}>
            {stats.completed > 0 ? 'Resume' : 'Start'}
          </BookButton>
          <BookButton onClick={() => onOpen('weak')}>Fix Weak Points</BookButton>
          <BookButton onClick={() => onOpen('mock')} disabled={locked}>
            {locked ? `Hard Mock — locked (${stats.completed}/${mockThreshold})` : 'Hard Mock'}
          </BookButton>
        </div>
      </div>
    </article>
  )
}

function BookButton({
  primary,
  disabled,
  onClick,
  children,
}: {
  primary?: boolean
  disabled?: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'rounded-sm px-3 py-2 text-xs font-semibold tracking-wide transition-transform active:translate-y-0.5',
        primary
          ? 'bg-espresso text-cream shadow-[0_2px_0_#231812] hover:bg-ink'
          : 'border border-espresso/25 bg-latte text-espresso shadow-[0_2px_0_rgba(59,40,30,0.15)] hover:bg-parchment',
        disabled && 'cursor-not-allowed border-dashed opacity-60 shadow-none active:translate-y-0',
      )}
    >
      <bdi>{children}</bdi>
    </button>
  )
}
