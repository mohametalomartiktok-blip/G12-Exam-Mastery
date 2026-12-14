'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import {
  CURRICULUM_TOTAL,
  SUBJECTS,
  WEEKLY_ACCURACY,
  WEEK_LABELS,
  letterGrade,
  type SubjectId,
  type SubjectStats,
} from '@/lib/data'
import { PageHeader } from './page-header'

const W = 640
const H = 280
const PAD = { l: 40, r: 16, t: 16, b: 32 }
const MIN = 50
const MAX = 100

function smoothPath(pts: [number, number][]) {
  if (pts.length < 2) return ''
  let d = `M ${pts[0][0]} ${pts[0][1]}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[i + 2] ?? p2
    const c1x = p1[0] + (p2[0] - p0[0]) / 6
    const c1y = p1[1] + (p2[1] - p0[1]) / 6
    const c2x = p2[0] - (p3[0] - p1[0]) / 6
    const c2y = p2[1] - (p3[1] - p1[1]) / 6
    d += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2[0]} ${p2[1]}`
  }
  return d
}

const x = (i: number) => PAD.l + (i / (WEEK_LABELS.length - 1)) * (W - PAD.l - PAD.r)
const y = (v: number) => PAD.t + (1 - (v - MIN) / (MAX - MIN)) * (H - PAD.t - PAD.b)

export function ProgressView({ stats }: { stats: Record<SubjectId, SubjectStats> }) {
  const [hidden, setHidden] = useState<Set<SubjectId>>(new Set())
  const completed = Object.values(stats).reduce((a, s) => a + s.completed, 0)
  const total = CURRICULUM_TOTAL * SUBJECTS.length
  const pct = completed / total

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Progress & Analytics"
        title="The Expedition Log"
        lede="Eight weeks of accuracy across every subject, measured against the 85% readiness line."
      />

      <section
        aria-labelledby="curve-heading"
        className="flex flex-col gap-4 rounded-xl border border-espresso/15 bg-parchment p-5 shadow-[0_3px_0_#E5D9C3,0_10px_24px_rgba(35,24,18,0.08)] md:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="curve-heading" className="font-serif text-xl font-semibold text-espresso">
            Accuracy Progression
          </h2>
          <div className="flex flex-wrap gap-2">
            {SUBJECTS.map((s) => {
              const off = hidden.has(s.id)
              return (
                <button
                  key={s.id}
                  type="button"
                  aria-pressed={!off}
                  onClick={() =>
                    setHidden((h) => {
                      const n = new Set(h)
                      if (n.has(s.id)) n.delete(s.id)
                      else n.add(s.id)
                      return n
                    })
                  }
                  className={cn(
                    'flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium transition-opacity',
                    off ? 'border-espresso/15 text-sepia opacity-50' : 'border-espresso/25 text-ink',
                  )}
                >
                  <span className="h-0.5 w-4 rounded-full" style={{ backgroundColor: s.cover }} aria-hidden="true" />
                  {s.shortName}
                </button>
              )
            })}
          </div>
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Line chart of weekly accuracy by subject">
          {[50, 60, 70, 80, 90, 100].map((v) => (
            <g key={v}>
              <line x1={PAD.l} x2={W - PAD.r} y1={y(v)} y2={y(v)} stroke="#3B281E" strokeOpacity="0.08" />
              <text x={PAD.l - 8} y={y(v) + 4} textAnchor="end" fontSize="10" fill="#6B5744" className="tabular-nums">
                {v}
              </text>
            </g>
          ))}
          {WEEK_LABELS.map((w, i) => (
            <text key={w} x={x(i)} y={H - 10} textAnchor="middle" fontSize="10" fill="#6B5744">
              {w}
            </text>
          ))}
          <line
            x1={PAD.l}
            x2={W - PAD.r}
            y1={y(85)}
            y2={y(85)}
            stroke="#B5827A"
            strokeWidth="1.5"
            strokeDasharray="6 5"
          />
          <text x={W - PAD.r} y={y(85) - 6} textAnchor="end" fontSize="10" fontWeight="600" fill="#B5827A">
            Target 85%
          </text>
          {SUBJECTS.filter((s) => !hidden.has(s.id)).map((s) => {
            const pts = WEEKLY_ACCURACY[s.id].map((v, i) => [x(i), y(v)] as [number, number])
            const last = pts[pts.length - 1]
            return (
              <g key={s.id}>
                <path d={smoothPath(pts)} fill="none" stroke={s.cover} strokeWidth="2.5" strokeLinecap="round" />
                {pts.map(([px, py], i) => (
                  <circle key={i} cx={px} cy={py} r="2.5" fill="#F6EFE0" stroke={s.cover} strokeWidth="1.5" />
                ))}
                <circle cx={last[0]} cy={last[1]} r="4.5" fill={s.cover} />
              </g>
            )
          })}
        </svg>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section
          aria-labelledby="bars-heading"
          className="flex flex-col gap-4 rounded-xl border border-espresso/15 bg-parchment p-5 shadow-[0_3px_0_#E5D9C3,0_10px_24px_rgba(35,24,18,0.08)] md:p-6"
        >
          <h2 id="bars-heading" className="font-serif text-xl font-semibold text-espresso">
            Subject Accuracy
          </h2>
          <div className="flex h-64 items-end justify-around gap-3 border-b border-espresso/20 pb-0">
            {SUBJECTS.map((s) => {
              const st = stats[s.id]
              const acc = st.completed ? Math.round((st.correct / st.completed) * 100) : 0
              return (
                <div key={s.id} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                  <span className="font-serif text-sm font-bold text-espresso">{letterGrade(acc)}</span>
                  <span className="text-xs tabular-nums text-sepia">{acc}%</span>
                  <div
                    className="w-full max-w-14 rounded-t-sm shadow-[inset_3px_0_6px_rgba(255,255,255,0.25)] transition-all"
                    style={{ height: `${acc * 0.7}%`, backgroundColor: s.cover }}
                    role="img"
                    aria-label={`${s.shortName} ${acc}%`}
                  />
                </div>
              )
            })}
          </div>
          <div className="flex justify-around gap-3">
            {SUBJECTS.map((s) => (
              <span key={s.id} className="flex-1 text-center text-xs font-semibold tracking-wider text-sepia">
                {s.shortName}
              </span>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="ring-heading"
          className="flex flex-col gap-4 rounded-xl border border-espresso/15 bg-parchment p-5 shadow-[0_3px_0_#E5D9C3,0_10px_24px_rgba(35,24,18,0.08)] md:p-6"
        >
          <h2 id="ring-heading" className="font-serif text-xl font-semibold text-espresso">
            Curriculum Completion
          </h2>
          <div className="flex flex-col items-center gap-5 sm:flex-row lg:flex-col xl:flex-row">
            <Donut pct={pct} label={`${Math.round(pct * 100)}%`} sub={`${completed} / ${total}`} />
            <ul className="flex w-full flex-col gap-2">
              {SUBJECTS.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-2 text-sm">
                  <span className="flex items-center gap-2 text-ink">
                    <span className="size-2.5 rounded-sm" style={{ backgroundColor: s.cover }} aria-hidden="true" />
                    {s.shortName}
                  </span>
                  <span className="tabular-nums text-sepia">
                    {stats[s.id].completed} / {CURRICULUM_TOTAL}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </div>
  )
}

function Donut({ pct, label, sub }: { pct: number; label: string; sub: string }) {
  const r = 58
  const c = 2 * Math.PI * r
  return (
    <svg viewBox="0 0 160 160" className="size-44 shrink-0" role="img" aria-label={`Completion ${label}`}>
      <circle cx="80" cy="80" r={r} fill="none" stroke="#3B281E" strokeOpacity="0.1" strokeWidth="16" />
      <circle
        cx="80"
        cy="80"
        r={r}
        fill="none"
        stroke="#6E7F68"
        strokeWidth="16"
        strokeDasharray={`${c * pct} ${c}`}
        transform="rotate(-90 80 80)"
        strokeLinecap="butt"
      />
      <circle cx="80" cy="80" r="46" fill="none" stroke="#3B281E" strokeOpacity="0.15" strokeDasharray="2 4" />
      <text x="80" y="80" textAnchor="middle" fontSize="26" fontWeight="700" fill="#3B281E" fontFamily="var(--font-playfair)">
        {label}
      </text>
      <text x="80" y="100" textAnchor="middle" fontSize="11" fill="#6B5744">
        {sub}
      </text>
    </svg>
  )
}
