'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import { QUESTIONS, SUBJECTS, subjectById, type Mistake, type SubjectId } from '@/lib/data'
import { PageHeader } from './page-header'

const LETTERS = ['A', 'B', 'C', 'D']

export function MistakesBank({
  mistakes,
  flagged,
  onFix,
  onResolve,
}: {
  mistakes: Mistake[]
  flagged: string[]
  onFix: (subject: SubjectId) => void
  onResolve: (id: string) => void
}) {
  const [filter, setFilter] = useState<SubjectId | 'all'>('all')
  const list = mistakes.filter((m) => {
    const q = QUESTIONS.find((x) => x.id === m.questionId)
    return q && (filter === 'all' || q.subject === filter)
  })

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Mistakes Bank"
        title="Pages to Mend"
        lede="Every missed question is pressed here like a specimen. Review the reasoning, then send the subject back through Fix Weak Points."
      >
        <div className="flex flex-wrap gap-2">
          <FilterChip active={filter === 'all'} onClick={() => setFilter('all')}>
            All ({mistakes.length})
          </FilterChip>
          {SUBJECTS.map((s) => (
            <FilterChip key={s.id} active={filter === s.id} onClick={() => setFilter(s.id)}>
              {s.shortName}
            </FilterChip>
          ))}
        </div>
      </PageHeader>

      {list.length === 0 ? (
        <p className="rounded-lg border border-dashed border-espresso/30 bg-parchment p-10 text-center text-sm text-sepia">
          Nothing to mend here. Well done.
        </p>
      ) : (
        <ul className="grid gap-5 lg:grid-cols-2">
          {list.map((m) => {
            const q = QUESTIONS.find((x) => x.id === m.questionId)!
            const s = subjectById(q.subject)
            return (
              <li
                key={m.id}
                className="flex overflow-hidden rounded-lg border border-espresso/15 bg-parchment shadow-[3px_4px_0_#E5D9C3,4px_6px_14px_rgba(35,24,18,0.1)]"
              >
                <div className="ribbon-tail w-3 shrink-0" style={{ backgroundColor: s.cover }} aria-hidden="true" />
                <div className="flex flex-1 flex-col gap-3 p-5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sepia">
                      {s.shortName} · {m.date}
                    </p>
                    {flagged.includes(q.id) && (
                      <span className="rounded-sm bg-rose/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-espresso">
                        Flagged
                      </span>
                    )}
                  </div>
                  <p
                    dir={s.rtl ? 'rtl' : undefined}
                    className={cn('font-semibold leading-relaxed text-ink', s.rtl ? 'font-arabic text-lg' : 'text-sm')}
                  >
                    {q.stem}
                  </p>
                  <div className="grid gap-2 sm:grid-cols-2" dir={s.rtl ? 'rtl' : undefined}>
                    <Answer tone="rose" label={`You chose ${LETTERS[m.chosen]}`} text={q.options[m.chosen]} rtl={s.rtl} />
                    <Answer tone="sage" label={`Answer ${LETTERS[q.answer]}`} text={q.options[q.answer]} rtl={s.rtl} />
                  </div>
                  <p
                    dir={s.rtl ? 'rtl' : undefined}
                    className={cn('text-xs leading-relaxed text-sepia', s.rtl && 'font-arabic text-sm')}
                  >
                    {q.breakdown[q.answer]}
                  </p>
                  {m.note && (
                    <p className="border-l-2 border-dashed border-espresso/30 pl-3 font-serif text-sm italic text-sepia">
                      {m.note}
                    </p>
                  )}
                  <div className="mt-auto flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onFix(q.subject)}
                      className="rounded-sm bg-espresso px-3 py-1.5 text-xs font-semibold text-cream shadow-[0_2px_0_#231812] active:translate-y-0.5"
                    >
                      Fix Weak Points
                    </button>
                    <button
                      type="button"
                      onClick={() => onResolve(m.id)}
                      className="rounded-sm border border-espresso/25 bg-latte px-3 py-1.5 text-xs font-semibold text-espresso active:translate-y-0.5"
                    >
                      Mark as mended
                    </button>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

function Answer({ tone, label, text, rtl }: { tone: 'rose' | 'sage'; label: string; text: string; rtl?: boolean }) {
  return (
    <div className={cn('rounded-sm border px-3 py-2', tone === 'rose' ? 'border-rose/40 bg-rose/10' : 'border-sage/40 bg-sage/10')}>
      <p className="text-[10px] font-bold uppercase tracking-wider text-sepia">{label}</p>
      <p className={cn('text-sm text-ink', rtl && 'font-arabic')}>{text}</p>
    </div>
  )
}

function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'rounded-full border px-3 py-1 text-xs font-semibold transition-colors',
        active ? 'border-espresso bg-espresso text-cream' : 'border-espresso/25 bg-parchment text-sepia hover:text-ink',
      )}
    >
      {children}
    </button>
  )
}
