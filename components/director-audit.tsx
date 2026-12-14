import { cn } from '@/lib/utils'
import { STUDENTS, SUBJECTS, WRITING_SUBMISSIONS, letterGrade } from '@/lib/data'
import { PageHeader } from './page-header'
import { GradePill } from './dashboard'

const COORD_ACTIVITY = [
  { subject: 'science', reviewed: 42, pending: 3, avgTurnaround: '1.2 days', lastActive: 'Today 09:24' },
  { subject: 'arabic', reviewed: 28, pending: 7, avgTurnaround: '2.6 days', lastActive: 'Today 10:02' },
  { subject: 'english', reviewed: 51, pending: 2, avgTurnaround: '0.9 days', lastActive: 'Today 11:15' },
  { subject: 'lss', reviewed: 19, pending: 4, avgTurnaround: '1.8 days', lastActive: 'Yesterday' },
  { subject: 'math', reviewed: 36, pending: 9, avgTurnaround: '2.1 days', lastActive: 'Today 13:05' },
] as const

export function DirectorAudit() {
  const cohortAvg = (id: (typeof SUBJECTS)[number]['id']) =>
    Math.round(
      STUDENTS.reduce((a, s) => a + Object.values(s.marks[id]).reduce((x, y) => x + y, 0) / Object.values(s.marks[id]).length, 0) /
        STUDENTS.length,
    )
  const flagged = WRITING_SUBMISSIONS.filter((w) => w.aiScore > 10)

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Director Audit · Preview"
        title="The Ledger"
        lede="Cohort performance, coordinator review throughput, and academic integrity flags across Grade 12."
      />

      <section aria-label="Cohort averages" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {SUBJECTS.map((s) => {
          const avg = cohortAvg(s.id)
          return (
            <div
              key={s.id}
              className="flex flex-col gap-2 overflow-hidden rounded-lg border border-espresso/15 bg-parchment shadow-[0_3px_0_#E5D9C3]"
            >
              <div className="h-1.5" style={{ backgroundColor: s.cover }} aria-hidden="true" />
              <div className="flex flex-col gap-2 px-4 pb-4 pt-2">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sepia">{s.shortName} cohort</p>
                <div className="flex items-center justify-between">
                  <p className="font-serif text-3xl font-bold tabular-nums text-ink">{avg}%</p>
                  <GradePill grade={letterGrade(avg)} />
                </div>
              </div>
            </div>
          )
        })}
      </section>

      <section aria-labelledby="coord-heading" className="flex flex-col gap-4 rounded-xl border border-espresso/15 bg-parchment p-5 md:p-6">
        <h2 id="coord-heading" className="font-serif text-xl font-semibold text-espresso">
          Coordinator Review Throughput
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead>
              <tr className="border-b border-espresso/20 text-xs uppercase tracking-wider text-sepia">
                <th className="py-2 pr-4 font-semibold">Subject</th>
                <th className="py-2 pr-4 font-semibold">Coordinator</th>
                <th className="py-2 pr-4 font-semibold tabular-nums">Reviewed</th>
                <th className="py-2 pr-4 font-semibold tabular-nums">Pending</th>
                <th className="py-2 pr-4 font-semibold">Turnaround</th>
                <th className="py-2 font-semibold">Last active</th>
              </tr>
            </thead>
            <tbody>
              {COORD_ACTIVITY.map((c) => {
                const s = SUBJECTS.find((x) => x.id === c.subject)!
                return (
                  <tr key={c.subject} className="border-b border-espresso/10">
                    <td className="py-3 pr-4 font-semibold text-ink">{s.shortName}</td>
                    <td className={cn('py-3 pr-4 text-ink', s.rtl && 'font-arabic')}>{s.coordinator}</td>
                    <td className="py-3 pr-4 tabular-nums text-ink">{c.reviewed}</td>
                    <td className="py-3 pr-4">
                      <span
                        className={cn(
                          'rounded-sm px-2 py-0.5 text-xs font-bold tabular-nums',
                          c.pending > 5 ? 'bg-rose/25 text-espresso' : 'bg-sage/15 text-espresso',
                        )}
                      >
                        {c.pending}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-sepia">{c.avgTurnaround}</td>
                    <td className="py-3 text-sepia">{c.lastActive}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="integrity-heading" className="flex flex-col gap-4 rounded-xl border border-espresso/15 bg-parchment p-5 md:p-6">
        <h2 id="integrity-heading" className="font-serif text-xl font-semibold text-espresso">
          Integrity Flags
        </h2>
        <ul className="flex flex-col gap-3">
          {flagged.map((w) => {
            const st = STUDENTS.find((s) => s.id === w.studentId)!
            return (
              <li key={w.id} className="flex flex-wrap items-center gap-4 rounded-md border border-rose/50 bg-rose/10 px-4 py-3">
                <span className="font-serif text-2xl font-bold tabular-nums text-espresso">{w.aiScore}%</span>
                <div className="flex flex-col">
                  <p className="text-sm font-semibold text-ink">
                    {st.name} · {w.title}
                  </p>
                  <p className="text-xs text-sepia">
                    {w.subject === 'english' ? 'English' : 'Arabic'} writing · submitted {w.submitted}
                  </p>
                </div>
                <span className="ml-auto rounded-sm bg-espresso px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-cream">
                  Awaiting coordinator
                </span>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}
