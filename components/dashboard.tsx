'use client'

import {
  CURRICULUM_TOTAL,
  SUBJECTS,
  letterGrade,
  type SubjectId,
  type SubjectStats,
} from '@/lib/data'
import { SubjectBook, type WorkspaceMode } from './subject-book'
import { PageHeader } from './page-header'

export function Dashboard({
  stats,
  mockThreshold,
  onOpen,
}: {
  stats: Record<SubjectId, SubjectStats>
  mockThreshold: number
  onOpen: (subject: SubjectId, mode: WorkspaceMode) => void
}) {
  const all = Object.values(stats)
  const completed = all.reduce((a, s) => a + s.completed, 0)
  const correct = all.reduce((a, s) => a + s.correct, 0)
  const accuracy = completed ? Math.round((correct / completed) * 100) : 0
  const total = CURRICULUM_TOTAL * SUBJECTS.length
  const readiness = Math.round(
    (all.reduce(
      (a, s) => a + Math.min(1, s.completed / CURRICULUM_TOTAL) * (s.completed ? s.correct / s.completed : 0),
      0,
    ) /
      all.length) *
      100,
  )

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Field Journal · Term II"
        title="Good evening, Shaimaa"
        lede="Five subjects on the desk. Pick up where you left off, or mend the pages that gave you trouble."
      />

      <section aria-label="Key metrics" className="grid gap-4 md:grid-cols-3">
        <KpiCard label="Overall Accuracy" value={`${accuracy}%`} footnote={`${correct} correct of ${completed} answered`}>
          <GradePill grade={letterGrade(accuracy)} />
        </KpiCard>
        <KpiCard
          label="Curriculum Completion"
          value={`${completed} / ${total}`}
          footnote={`${CURRICULUM_TOTAL} questions per subject`}
        >
          <div className="flex gap-1" aria-hidden="true">
            {SUBJECTS.map((s) => (
              <span
                key={s.id}
                className="h-6 w-1.5 overflow-hidden rounded-sm bg-espresso/10"
                title={s.shortName}
              >
                <span
                  className="block w-full rounded-sm"
                  style={{
                    height: `${(stats[s.id].completed / CURRICULUM_TOTAL) * 100}%`,
                    marginTop: `${100 - (stats[s.id].completed / CURRICULUM_TOTAL) * 100}%`,
                    backgroundColor: s.cover,
                  }}
                />
              </span>
            ))}
          </div>
        </KpiCard>
        <KpiCard label="Hard Mock Readiness" value={`${readiness}%`} footnote="Weighted by completion and accuracy">
          <span className="rounded-full border border-sage/40 bg-sage/10 px-2.5 py-0.5 text-xs font-semibold text-sage">
            {readiness >= 85 ? 'Ready' : 'Building'}
          </span>
        </KpiCard>
      </section>

      <section aria-labelledby="shelf-heading" className="flex flex-col gap-5">
        <div className="flex items-end justify-between gap-4 border-b border-espresso/15 pb-3">
          <h2 id="shelf-heading" className="font-serif text-2xl font-semibold text-espresso">
            The Subject Shelf
          </h2>
          <p className="text-xs text-sepia">
            Hard Mock unlocks at <span className="font-semibold tabular-nums">{mockThreshold}</span> questions
          </p>
        </div>
        <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
          {SUBJECTS.map((s, i) => (
            <SubjectBook
              key={s.id}
              subject={s}
              stats={stats[s.id]}
              mockThreshold={mockThreshold}
              onOpen={(mode) => onOpen(s.id, mode)}
              index={i}
            />
          ))}
        </div>
      </section>
    </div>
  )
}

function KpiCard({
  label,
  value,
  footnote,
  children,
}: {
  label: string
  value: string
  footnote: string
  children?: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-espresso/15 bg-parchment p-5 shadow-[0_3px_0_#E5D9C3,0_8px_20px_rgba(35,24,18,0.08)]">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sepia">{label}</p>
        {children}
      </div>
      <p className="font-serif text-4xl font-bold tabular-nums text-ink">{value}</p>
      <p className="text-xs text-sepia">{footnote}</p>
    </div>
  )
}

export function GradePill({ grade }: { grade: string }) {
  const tone = grade.startsWith('A')
    ? 'bg-sage text-cream'
    : grade.startsWith('B')
      ? 'bg-espresso text-cream'
      : grade === 'C'
        ? 'bg-latte text-espresso border border-espresso/30'
        : 'bg-rose text-cream'
  return (
    <span className={`min-w-10 rounded-sm px-2 py-0.5 text-center font-serif text-sm font-bold ${tone}`}>
      {grade}
    </span>
  )
}
