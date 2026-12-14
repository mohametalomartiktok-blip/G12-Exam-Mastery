'use client'

import { useState } from 'react'
import type { Subject } from '@/lib/data'

export type ListeningEntry = {
  id: string
  test: string
  correct: number
  total: number
  screenshot?: string
  date: string
}

const C1_TESTS = [
  {
    name: 'Cambridge C1 Advanced — Listening sample papers',
    href: 'https://www.cambridgeenglish.org/exams-and-tests/qualifications/advanced/format/',
  },
  {
    name: 'British Council LearnEnglish — C1 Listening',
    href: 'https://learnenglish.britishcouncil.org/skills/listening/c1-listening',
  },
  {
    name: 'Exam English — CAE Listening practice tests',
    href: 'https://www.examenglish.com/CAE/cae_listening.htm',
  },
]

export function ListeningLog({
  subject,
  logs,
  onLog,
  title,
}: {
  subject: Subject
  logs: ListeningEntry[]
  onLog: (entry: ListeningEntry) => void
  title: string
}) {
  const [test, setTest] = useState(C1_TESTS[0].name)
  const [correct, setCorrect] = useState('')
  const [total, setTotal] = useState('30')
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState('')

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const c = Number(correct)
    const t = Number(total)
    if (!Number.isInteger(c) || !Number.isInteger(t) || t <= 0 || c < 0 || c > t) {
      setError('Enter whole numbers, with correct answers no greater than the total.')
      return
    }
    setError('')
    onLog({
      id: crypto.randomUUID(),
      test,
      correct: c,
      total: t,
      screenshot: file?.name,
      date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
    })
    setCorrect('')
    setFile(null)
  }

  return (
    <>
      <section aria-label="Listening instructions" className="paper-grain flex flex-col gap-5 bg-page p-5 md:p-8 md:pr-12">
        <div className="flex">
          <p className="ribbon-banner bg-rose px-7 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-cream">
            {subject.name} · {title}
          </p>
        </div>
        <h2 className="font-serif text-2xl font-bold text-espresso">C1 Listening Expedition</h2>
        <div className="flex flex-col gap-3 border border-espresso/20 bg-latte/80 p-5">
          <p className="text-sm leading-relaxed text-ink">
            Listening is practised on official C1 materials rather than inside the journal. Complete a full test in
            one sitting, without pausing the audio, then return here to log your score with a screenshot of the
            result page.
          </p>
          <p className="text-sm font-bold leading-relaxed text-ink">
            Your coordinator reviews every log on Thursdays.
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <p className="font-serif text-sm font-semibold text-espresso">Direct C1 test links</p>
          <ul className="flex flex-col gap-2">
            {C1_TESTS.map((t, i) => (
              <li key={t.href}>
                <a
                  href={t.href}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 rounded-sm border border-l-[6px] border-espresso/20 border-l-cover-english bg-latte px-4 py-3 text-sm font-medium text-ink shadow-[0_2px_0_rgba(59,40,30,0.12)] transition-transform hover:-translate-y-0.5"
                >
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-sm border border-espresso/40 font-serif text-xs font-bold text-espresso">
                    {String.fromCharCode(65 + i)}
                  </span>
                  {t.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-label="Log a listening score" className="paper-grain flex flex-col gap-5 bg-page p-5 md:p-8 md:pl-12">
        <h2 className="font-serif text-xl font-bold text-espresso">Log C1 Listening Test Score</h2>
        <form onSubmit={submit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="ll-test" className="text-xs font-semibold uppercase tracking-wider text-sepia">
              Test source
            </label>
            <select
              id="ll-test"
              value={test}
              onChange={(e) => setTest(e.target.value)}
              className="rounded-sm border border-espresso/25 bg-notepad px-3 py-2 text-sm text-ink"
            >
              {C1_TESTS.map((t) => (
                <option key={t.name}>{t.name}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="ll-correct" className="text-xs font-semibold uppercase tracking-wider text-sepia">
                Correct
              </label>
              <input
                id="ll-correct"
                inputMode="numeric"
                value={correct}
                onChange={(e) => setCorrect(e.target.value)}
                required
                className="rounded-sm border border-espresso/25 bg-notepad px-3 py-2 text-sm tabular-nums text-ink"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="ll-total" className="text-xs font-semibold uppercase tracking-wider text-sepia">
                Total
              </label>
              <input
                id="ll-total"
                inputMode="numeric"
                value={total}
                onChange={(e) => setTotal(e.target.value)}
                required
                className="rounded-sm border border-espresso/25 bg-notepad px-3 py-2 text-sm tabular-nums text-ink"
              />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="ll-shot" className="text-xs font-semibold uppercase tracking-wider text-sepia">
              Result screenshot
            </label>
            <input
              id="ll-shot"
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="rounded-sm border border-dashed border-espresso/40 bg-notepad px-3 py-3 text-xs text-sepia file:mr-3 file:rounded-sm file:border-0 file:bg-espresso file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-cream"
            />
          </div>
          {error && (
            <p role="alert" className="text-xs font-medium text-destructive">
              {error}
            </p>
          )}
          <button
            type="submit"
            className="self-start rounded-sm bg-espresso px-5 py-2.5 text-sm font-semibold text-cream shadow-[0_3px_0_#231812] active:translate-y-0.5"
          >
            Log score
          </button>
        </form>

        <div className="flex flex-col gap-2 border-t border-espresso/15 pt-4">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sepia">Logged attempts</p>
          {logs.length === 0 ? (
            <p className="text-sm text-sepia">No attempts logged yet.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {logs.map((l) => {
                const pct = Math.round((l.correct / l.total) * 100)
                return (
                  <li
                    key={l.id}
                    className="flex items-center justify-between gap-3 rounded-sm border border-espresso/15 bg-latte px-3 py-2"
                  >
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate text-xs font-medium text-ink">{l.test}</span>
                      <span className="text-[11px] text-sepia">
                        {l.date}
                        {l.screenshot ? ` · ${l.screenshot}` : ' · no screenshot'}
                      </span>
                    </div>
                    <span className="shrink-0 font-serif text-sm font-bold tabular-nums text-espresso">
                      {l.correct}/{l.total} · {pct}%
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </section>
    </>
  )
}
