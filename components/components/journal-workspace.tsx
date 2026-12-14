'use client'

import { useEffect, useMemo, useState } from 'react'
import { cn } from '@/lib/utils'
import { QUESTIONS, questionsFor, type Mistake, type Question, type Subject } from '@/lib/data'
import type { WorkspaceMode } from './subject-book'
import { ListeningLog, type ListeningEntry } from './listening-log'

const LETTERS = ['A', 'B', 'C', 'D']
const MOCK_SECONDS = 30 * 60

export function JournalWorkspace({
  subject,
  mode,
  savedPositions,
  mistakes,
  listeningLogs,
  onAnswer,
  onSavePosition,
  onFlag,
  onLogListening,
  onExit,
}: {
  subject: Subject
  mode: WorkspaceMode
  savedPositions: Record<string, number>
  mistakes: Mistake[]
  listeningLogs: ListeningEntry[]
  onAnswer: (q: Question, chosen: number) => void
  onSavePosition: (partKey: string, index: number) => void
  onFlag: (q: Question) => void
  onLogListening: (entry: ListeningEntry) => void
  onExit: () => void
}) {
  const firstPart = subject.parts.find((p) => p.kind !== 'listening') ?? subject.parts[0]
  const [partId, setPartId] = useState(mode === 'practice' ? firstPart.id : 'all')
  const [graphOpen, setGraphOpen] = useState(false)
  const part = subject.parts.find((p) => p.id === partId)

  const pool = useMemo(() => {
    if (mode === 'weak') {
      const ids = new Set(mistakes.map((m) => m.questionId))
      const weak = QUESTIONS.filter((q) => q.subject === subject.id && ids.has(q.id))
      return weak.length ? weak : questionsFor(subject.id)
    }
    if (mode === 'mock') return questionsFor(subject.id)
    return questionsFor(subject.id, partId)
  }, [mode, mistakes, subject.id, partId])

  const partKey = `${mode}:${partId}`
  const modeLabel = mode === 'mock' ? 'Hard Mock' : mode === 'weak' ? 'Fix Weak Points' : 'Practice'
  const isListening = part?.kind === 'listening'
  const isMath = subject.id === 'math'

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onExit}
          className="rounded-sm border border-espresso/25 bg-parchment px-3 py-1.5 text-xs font-semibold text-espresso shadow-[0_2px_0_rgba(59,40,30,0.15)] active:translate-y-0.5"
        >
          Close journal
        </button>
        <div className="flex flex-wrap items-center gap-2">
          {mode === 'practice' &&
            subject.parts.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPartId(p.id)}
                aria-pressed={p.id === partId}
                dir={subject.rtl ? 'rtl' : undefined}
                className={cn(
                  'rounded-t-md border border-b-0 px-3 py-1.5 text-xs font-semibold transition-colors',
                  subject.rtl && 'font-arabic text-sm',
                  p.id === partId
                    ? 'border-espresso bg-espresso text-cream'
                    : 'border-espresso/20 bg-latte text-sepia hover:text-ink',
                )}
              >
                {p.title}
                {savedPositions[`practice:${p.id}`] !== undefined && p.id !== partId && (
                  <span className="ml-2 text-[10px] uppercase tracking-wider text-sage">saved</span>
                )}
              </button>
            ))}
          {isMath && (
            <button
              type="button"
              onClick={() => setGraphOpen((v) => !v)}
              aria-pressed={graphOpen}
              className={cn(
                'rounded-sm px-3 py-1.5 text-xs font-semibold shadow-[0_2px_0_#231812] active:translate-y-0.5',
                graphOpen ? 'bg-sage text-cream' : 'bg-espresso text-cream',
              )}
            >
              {graphOpen ? 'Hide Graphing Workspace' : 'Open Graphing Workspace'}
            </button>
          )}
        </div>
      </div>

      <div className={cn('grid gap-6', graphOpen && 'xl:grid-cols-[minmax(0,1fr)_480px]')}>
        <div className="book-edges rounded-2xl bg-espresso p-3 md:p-4">
          <div className="relative grid overflow-hidden rounded-lg md:grid-cols-2">
            {isListening ? (
              <ListeningLog
                subject={subject}
                logs={listeningLogs}
                onLog={onLogListening}
                title={part!.title}
              />
            ) : (
              <QuestionSpread
                key={partKey}
                subject={subject}
                pool={pool}
                startIndex={Math.min(savedPositions[partKey] ?? 0, Math.max(pool.length - 1, 0))}
                ribbon={`${subject.rtl ? subject.shortName : subject.name} · ${
                  mode === 'practice' ? part?.title : modeLabel
                }`}
                isMock={mode === 'mock'}
                onAnswer={onAnswer}
                onFlag={onFlag}
                onPause={(i) => {
                  onSavePosition(partKey, i)
                  onExit()
                }}
              />
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-16 -translate-x-1/2 bg-gradient-to-r from-transparent via-ink/25 to-transparent md:block"
            />
          </div>
        </div>

        {graphOpen && (
          <section
            aria-label="Desmos graphing calculator"
            className="flex min-h-[560px] flex-col overflow-hidden rounded-xl border border-espresso/20 bg-parchment shadow-[0_12px_30px_rgba(35,24,18,0.18)]"
          >
            <div className="flex items-center justify-between border-b border-espresso/15 px-4 py-2">
              <p className="font-serif text-sm font-semibold text-espresso">Graphing Workspace</p>
              <a
                href="https://www.desmos.com/calculator"
                target="_blank"
                rel="noreferrer"
                className="text-xs font-medium text-sage underline underline-offset-2"
              >
                Open in new tab
              </a>
            </div>
            <iframe
              title="Desmos Graphing Calculator"
              src="https://www.desmos.com/calculator"
              className="w-full flex-1 bg-notepad"
            />
          </section>
        )}
      </div>
    </div>
  )
}

function QuestionSpread({
  subject,
  pool,
  startIndex,
  ribbon,
  isMock,
  onAnswer,
  onFlag,
  onPause,
}: {
  subject: Subject
  pool: Question[]
  startIndex: number
  ribbon: string
  isMock: boolean
  onAnswer: (q: Question, chosen: number) => void
  onFlag: (q: Question) => void
  onPause: (index: number) => void
}) {
  const [index, setIndex] = useState(startIndex)
  const [selected, setSelected] = useState<number | null>(null)
  const [checked, setChecked] = useState(false)
  const [flagged, setFlagged] = useState<Set<string>>(new Set())
  const [notes, setNotes] = useState('')
  const [seconds, setSeconds] = useState(isMock ? MOCK_SECONDS : 0)
  const [finished, setFinished] = useState(false)
  const [sessionCorrect, setSessionCorrect] = useState(0)

  useEffect(() => {
    if (finished) return
    const t = setInterval(() => setSeconds((s) => (isMock ? Math.max(0, s - 1) : s + 1)), 1000)
    return () => clearInterval(t)
  }, [isMock, finished])

  const q = pool[index]
  const rtl = subject.rtl
  const textFont = rtl ? 'font-arabic' : ''
  const time = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`

  if (!q) {
    return <p className="col-span-2 bg-page p-10 text-center text-sepia">No questions in this part yet.</p>
  }

  const check = () => {
    if (selected === null) return
    setChecked(true)
    if (selected === q.answer) setSessionCorrect((c) => c + 1)
    onAnswer(q, selected)
  }

  const next = () => {
    if (index + 1 >= pool.length) {
      setFinished(true)
      return
    }
    setIndex((i) => i + 1)
    setSelected(null)
    setChecked(false)
  }

  return (
    <>
      <section
        aria-label="Scenario and field notes"
        className="paper-grain flex flex-col gap-5 bg-page p-5 md:p-8 md:pr-12"
      >
        <div className="flex">
          <p
            dir={rtl ? 'rtl' : undefined}
            className={cn(
              'ribbon-banner bg-rose px-7 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-cream',
              rtl && 'font-arabic text-sm normal-case tracking-normal',
            )}
          >
            {ribbon}
          </p>
        </div>

        <h2 className="font-serif text-2xl font-bold text-espresso">Field Scenario</h2>

        <div
          dir={rtl ? 'rtl' : undefined}
          className="flex flex-col gap-4 border border-espresso/20 bg-latte/80 p-5 shadow-[inset_0_0_0_4px_rgba(248,242,228,0.6)]"
        >
          <p className={cn('text-sm leading-relaxed text-ink', textFont, rtl && 'text-base')}>{q.scenario}</p>
          <p className={cn('font-bold leading-relaxed text-ink', textFont, rtl ? 'text-lg' : 'text-base')}>
            {q.stem}
          </p>
        </div>

        <div className="flex flex-1 flex-col gap-2">
          <label htmlFor="study-notes" className="font-serif text-sm font-semibold text-espresso">
            Study Notes
          </label>
          <textarea
            id="study-notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Jot down formulas, keywords, or your reasoning..."
            className="min-h-32 flex-1 resize-none border border-dashed border-espresso/40 bg-notepad p-3 text-sm leading-7 text-ink placeholder:text-sepia/60 focus:border-solid focus:outline-none"
            style={{
              backgroundImage: 'repeating-linear-gradient(0deg, transparent 0 27px, rgba(59,40,30,0.08) 27px 28px)',
            }}
          />
        </div>
      </section>

      <section aria-label="Answer choices" className="paper-grain flex flex-col gap-5 bg-page p-5 md:p-8 md:pl-12">
        <div className="flex flex-col gap-3 border-b border-espresso/15 pb-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sepia">
              Question <span className="tabular-nums text-ink">{index + 1}</span> of{' '}
              <span className="tabular-nums text-ink">{pool.length}</span>
            </p>
            <p
              className={cn(
                'rounded-sm border px-2 py-0.5 font-mono text-sm tabular-nums',
                isMock && seconds < 300 ? 'border-rose bg-rose/10 text-espresso' : 'border-espresso/20 text-ink',
              )}
              aria-label={isMock ? 'Time remaining' : 'Time elapsed'}
            >
              {time}
            </p>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-espresso/10">
            <div
              className="h-full rounded-full bg-sage transition-all"
              style={{ width: `${((index + (checked ? 1 : 0)) / pool.length) * 100}%` }}
            />
          </div>
          <button
            type="button"
            onClick={() => onPause(checked ? Math.min(index + 1, pool.length - 1) : index)}
            className="self-start rounded-sm border border-espresso/25 bg-latte px-3 py-1.5 text-xs font-semibold text-espresso shadow-[0_2px_0_rgba(59,40,30,0.15)] active:translate-y-0.5"
          >
            Pause & Save Progress
          </button>
        </div>

        {finished ? (
          <div className="flex flex-1 flex-col items-start justify-center gap-4">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sage">Chapter complete</p>
            <p className="font-serif text-3xl font-bold text-espresso">
              {sessionCorrect} of {pool.length} correct
            </p>
            <p className="text-sm leading-relaxed text-sepia">
              Every answer has been recorded to your progress. Mistakes are waiting in the Mistakes Bank.
            </p>
            <button
              type="button"
              onClick={() => onPause(0)}
              className="rounded-sm bg-espresso px-5 py-2.5 text-sm font-semibold text-cream shadow-[0_3px_0_#231812] active:translate-y-0.5"
            >
              Close the journal
            </button>
          </div>
        ) : (
          <>
            <div role="radiogroup" aria-label="Options" className="flex flex-col gap-3" dir={rtl ? 'rtl' : undefined}>
              {q.options.map((opt, i) => {
                const isSel = selected === i
                const isRight = checked && i === q.answer
                const isWrong = checked && isSel && i !== q.answer
                return (
                  <button
                    key={i}
                    type="button"
                    role="radio"
                    aria-checked={isSel}
                    disabled={checked}
                    onClick={() => setSelected(i)}
                    className={cn(
                      'flex items-center gap-4 rounded-sm border border-espresso/20 bg-latte px-4 py-3 text-start shadow-[0_2px_0_rgba(59,40,30,0.12)] transition-all',
                      rtl ? 'border-r-[6px] border-r-sage' : 'border-l-[6px] border-l-sage',
                      'hover:-translate-y-0.5 hover:shadow-[0_4px_0_rgba(59,40,30,0.12)]',
                      isSel && !checked && 'bg-parchment ring-1 ring-espresso',
                      isSel && !checked && (rtl ? 'border-r-espresso' : 'border-l-espresso'),
                      isRight && 'bg-sage/15 ring-1 ring-sage',
                      isWrong && 'bg-rose/15 ring-1 ring-rose',
                      isWrong && (rtl ? 'border-r-rose' : 'border-l-rose'),
                      checked && 'hover:translate-y-0',
                    )}
                  >
                    <span
                      className={cn(
                        'flex size-8 shrink-0 items-center justify-center rounded-sm border font-serif text-sm font-bold',
                        isSel || isRight ? 'border-espresso bg-espresso text-cream' : 'border-espresso/40 text-espresso',
                        isRight && 'border-sage bg-sage',
                        isWrong && 'border-rose bg-rose',
                      )}
                    >
                      {LETTERS[i]}
                    </span>
                    <span className={cn('text-sm leading-relaxed text-ink', textFont, rtl && 'text-base')}>{opt}</span>
                  </button>
                )
              })}
            </div>

            <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-espresso/15 pt-4">
              <button
                type="button"
                onClick={() => {
                  setFlagged((f) => new Set(f).add(q.id))
                  onFlag(q)
                }}
                disabled={flagged.has(q.id)}
                className="rounded-sm border border-rose/50 px-3 py-2 text-xs font-semibold text-espresso hover:bg-rose/10 disabled:opacity-60"
              >
                {flagged.has(q.id) ? 'Flagged for review' : 'Report / Flag as Difficult'}
              </button>
              {checked ? (
                <button
                  type="button"
                  onClick={next}
                  className="rounded-sm bg-espresso px-5 py-2.5 text-sm font-semibold text-cream shadow-[0_3px_0_#231812] active:translate-y-0.5 active:shadow-[0_1px_0_#231812]"
                >
                  {index + 1 >= pool.length ? 'Finish chapter' : 'Next question'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={check}
                  disabled={selected === null}
                  className="rounded-sm bg-espresso px-5 py-2.5 text-sm font-semibold text-cream shadow-[0_3px_0_#231812] active:translate-y-0.5 active:shadow-[0_1px_0_#231812] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Check Answer
                </button>
              )}
            </div>

            {checked && selected !== null && (
              <TutorBreakdown q={q} selected={selected} rtl={rtl} />
            )}
          </>
        )}
      </section>
    </>
  )
}

function TutorBreakdown({ q, selected, rtl }: { q: Question; selected: number; rtl?: boolean }) {
  const right = selected === q.answer
  return (
    <div className="rise-in flex flex-col gap-3 border border-espresso/20 bg-notepad p-4" aria-live="polite">
      <div className="flex items-center justify-between gap-3">
        <p className="font-serif text-base font-bold text-espresso">AI Tutor — Option Breakdown</p>
        <span
          className={cn(
            'rounded-sm px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-cream',
            right ? 'bg-sage' : 'bg-rose',
          )}
        >
          {right ? 'Correct' : `Answer: ${LETTERS[q.answer]}`}
        </span>
      </div>
      <ol className="flex flex-col gap-2" dir={rtl ? 'rtl' : undefined}>
        {q.breakdown.map((b, i) => (
          <li key={i} className="flex gap-3">
            <span
              className={cn(
                'mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-sm font-serif text-[11px] font-bold',
                i === q.answer ? 'bg-sage text-cream' : 'bg-espresso/10 text-espresso',
              )}
            >
              {LETTERS[i]}
            </span>
            <p className={cn('text-xs leading-relaxed text-sepia', rtl && 'font-arabic text-sm')}>{b}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}
