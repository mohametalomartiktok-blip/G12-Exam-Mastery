'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import { STUDENTS, SUBJECTS, CURRENT_STUDENT_ID, letterGrade, type Student } from '@/lib/data'
import { StudentPortrait } from './student-portrait'
import { PageHeader } from './page-header'
import { Modal } from './modal'
import { GradePill } from './dashboard'

export function Leaderboard() {
  const ranked = [...STUDENTS].sort((a, b) => b.score - a.score)
  const [open, setOpen] = useState<Student | null>(null)
  const top = ranked[0]

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Leaderboard"
        title="The Class Register"
        lede="Points are earned from accuracy, curriculum completion and streaks. Open any ID card to see the highest marks per subject and part."
      />

      <section
        aria-label="First place"
        className="relative grid gap-6 overflow-hidden rounded-xl border border-espresso/20 bg-parchment p-6 shadow-[4px_6px_0_#E5D9C3,6px_8px_24px_rgba(35,24,18,0.14)] md:grid-cols-[auto_1fr_auto] md:items-center md:p-8"
      >
        <div className="relative mx-auto size-36 overflow-hidden rounded-full border-4 border-espresso bg-latte md:mx-0">
          <StudentPortrait spec={top.portrait} className="size-full translate-y-3 scale-125" title={top.name} />
        </div>
        <div className="flex flex-col gap-2 text-center md:text-left">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sage">Rank 1 · This Term</p>
          <h2 className="font-serif text-4xl font-bold text-espresso">{top.name}</h2>
          <p className="text-sm text-sepia">
            Section {top.section} · {top.streak}-day study streak · {top.studentNo}
          </p>
        </div>
        <div className="flex flex-col items-center gap-2">
          <p className="font-serif text-5xl font-bold tabular-nums text-ink">{top.score.toLocaleString()}</p>
          <p className="text-xs uppercase tracking-widest text-sepia">points</p>
          <button
            type="button"
            onClick={() => setOpen(top)}
            className="mt-2 rounded-sm bg-espresso px-4 py-2 text-xs font-semibold text-cream shadow-[0_2px_0_#231812] active:translate-y-0.5"
          >
            View marks
          </button>
        </div>
      </section>

      <section aria-labelledby="ids-heading" className="flex flex-col gap-5">
        <h2 id="ids-heading" className="border-b border-espresso/15 pb-3 font-serif text-2xl font-semibold text-espresso">
          Student Identification Cards
        </h2>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {ranked.map((s, i) => (
            <li key={s.id}>
              <IdCard student={s} rank={i + 1} onOpen={() => setOpen(s)} />
            </li>
          ))}
        </ul>
      </section>

      {open && <MarksModal student={open} rank={ranked.indexOf(open) + 1} onClose={() => setOpen(null)} />}
    </div>
  )
}

function IdCard({ student, rank, onOpen }: { student: Student; rank: number; onOpen: () => void }) {
  const isMe = student.id === CURRENT_STUDENT_ID
  return (
    <button
      type="button"
      onClick={onOpen}
      className={cn(
        'group flex w-full flex-col overflow-hidden rounded-lg border bg-parchment text-left shadow-[3px_4px_0_#E5D9C3,4px_6px_16px_rgba(35,24,18,0.12)] transition-transform hover:-translate-y-1',
        isMe ? 'border-sage ring-2 ring-sage/40' : 'border-espresso/20',
      )}
    >
      <div className="flex items-center justify-between bg-espresso px-4 py-2">
        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-cream/80">Student ID · G12++</span>
        <span className="font-serif text-sm font-bold tabular-nums text-cream">No. {rank}</span>
      </div>
      <div className="flex gap-4 p-4">
        <div className="h-28 w-24 shrink-0 overflow-hidden rounded-sm border border-espresso/25 bg-latte">
          <StudentPortrait spec={student.portrait} className="size-full translate-y-2" />
        </div>
        <div className="flex min-w-0 flex-col gap-1.5">
          <p className="font-serif text-lg font-bold leading-tight text-ink">{student.name}</p>
          <p className="text-xs tabular-nums text-sepia">{student.studentNo}</p>
          <p className="text-xs text-sepia">Section {student.section}</p>
          <p className="mt-auto text-sm font-semibold tabular-nums text-espresso">
            {student.score.toLocaleString()} pts
          </p>
          {isMe && (
            <span className="w-fit rounded-sm bg-sage px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cream">
              You
            </span>
          )}
        </div>
      </div>
      <div className="h-3 border-t border-dashed border-espresso/25 bg-latte" aria-hidden="true" />
    </button>
  )
}

function MarksModal({ student, rank, onClose }: { student: Student; rank: number; onClose: () => void }) {
  return (
    <Modal title={`${student.name} — Highest Marks`} onClose={onClose}>
      <div className="flex items-center gap-4 border-b border-espresso/15 pb-4">
        <div className="size-16 overflow-hidden rounded-full border-2 border-espresso bg-latte">
          <StudentPortrait spec={student.portrait} className="size-full translate-y-1 scale-125" />
        </div>
        <div className="flex flex-col">
          <p className="text-sm text-sepia">
            Rank {rank} · {student.studentNo} · Section {student.section}
          </p>
          <p className="font-serif text-xl font-bold tabular-nums text-espresso">{student.score.toLocaleString()} pts</p>
        </div>
      </div>
      <div className="flex flex-col gap-4 pt-4">
        {SUBJECTS.map((sub) => {
          const marks = student.marks[sub.id]
          const best = Math.max(...Object.values(marks))
          return (
            <div key={sub.id} className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <span className="size-3 rounded-sm" style={{ backgroundColor: sub.cover }} aria-hidden="true" />
                  <span className={sub.rtl ? 'font-arabic text-base' : ''}>{sub.name}</span>
                </p>
                <GradePill grade={letterGrade(best)} />
              </div>
              <ul className="grid gap-2 sm:grid-cols-3">
                {sub.parts.map((p) => (
                  <li
                    key={p.id}
                    className={cn(
                      'flex items-center justify-between gap-2 rounded-sm border px-3 py-2',
                      marks[p.id] === best ? 'border-sage bg-sage/10' : 'border-espresso/15 bg-latte',
                    )}
                    dir={sub.rtl ? 'rtl' : undefined}
                  >
                    <span className={cn('truncate text-xs text-sepia', sub.rtl && 'font-arabic text-sm')}>
                      {p.title.split('—')[1]?.trim() ?? p.title}
                    </span>
                    <span className="font-serif text-sm font-bold tabular-nums text-espresso">{marks[p.id]}%</span>
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </div>
    </Modal>
  )
}
