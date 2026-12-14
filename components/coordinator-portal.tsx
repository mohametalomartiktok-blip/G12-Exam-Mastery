'use client'

import { useMemo, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { RUBRIC, STUDENTS, WRITING_SUBMISSIONS, type WritingSubmission } from '@/lib/data'
import { PageHeader } from './page-header'
import { StudentPortrait } from './student-portrait'

type Comment = { id: string; start: number; end: number; text: string; author: string }

const AI_PHRASES = [
  'it is important to note',
  'in today’s',
  "in today's",
  'rapidly evolving',
  'pivotal',
  'moreover',
  'furthermore',
  'in conclusion',
  'not merely',
  'plays a crucial role',
  'numerous benefits',
  'interconnected world',
  'delve',
  'landscape',
]

function estimateAi(text: string) {
  const t = text.toLowerCase()
  const hits = AI_PHRASES.filter((p) => t.includes(p)).length
  return Math.min(95, Math.round(hits * 9 + (t.length > 0 ? 3 : 0)))
}

export function CoordinatorPortal() {
  const [subs, setSubs] = useState<WritingSubmission[]>(WRITING_SUBMISSIONS)
  const [lang, setLang] = useState<'english' | 'arabic'>('english')
  const [tab, setTab] = useState<'review' | 'compose'>('review')
  const filtered = subs.filter((s) => s.subject === lang)
  const [selectedId, setSelectedId] = useState<string | undefined>(filtered[0]?.id)
  const selected = subs.find((s) => s.id === selectedId && s.subject === lang) ?? filtered[0]
  const [comments, setComments] = useState<Record<string, Comment[]>>(() => {
    const quote = 'In my view, homework should not be abolished but reimagined.'
    const start = WRITING_SUBMISSIONS[0].text.indexOf(quote)
    return {
      w1: [
        {
          id: 'k1',
          start,
          end: start + quote.length,
          text: 'Strong thesis — consider previewing your two reasons here.',
          author: 'Mr. Daniel Price',
        },
      ],
    }
  })
  const [scores, setScores] = useState<Record<string, Record<string, number>>>({})

  const switchLang = (l: 'english' | 'arabic') => {
    setLang(l)
    setSelectedId(subs.find((s) => s.subject === l)?.id)
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Coordinator Portal · Preview"
        title="Writing Portal & Review"
        lede="Mark Arabic and English writing against a 20-mark, five-criterion rubric. Select any passage to leave a margin comment."
      >
        <div className="flex flex-col gap-2 sm:items-end">
          <Segmented
            value={lang}
            onChange={(v) => switchLang(v as 'english' | 'arabic')}
            options={[
              { value: 'english', label: 'English' },
              { value: 'arabic', label: 'العربية', arabic: true },
            ]}
          />
          <Segmented
            value={tab}
            onChange={(v) => setTab(v as 'review' | 'compose')}
            options={[
              { value: 'review', label: 'Coordinator Review' },
              { value: 'compose', label: 'Student Workspace' },
            ]}
          />
        </div>
      </PageHeader>

      {tab === 'compose' ? (
        <ComposeWorkspace
          lang={lang}
          onSubmit={(sub) => {
            setSubs((s) => [sub, ...s])
            setSelectedId(sub.id)
            setTab('review')
          }}
        />
      ) : (
        <div className="grid gap-6 xl:grid-cols-[260px_minmax(0,1fr)]">
          <section aria-label="Submission queue" className="flex flex-col gap-2">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sepia">Queue · {filtered.length}</p>
            {filtered.map((s) => {
              const st = STUDENTS.find((x) => x.id === s.studentId)!
              const active = s.id === selected?.id
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedId(s.id)}
                  aria-current={active ? 'true' : undefined}
                  className={cn(
                    'flex items-center gap-3 rounded-md border p-3 text-left transition-colors',
                    active ? 'border-espresso bg-espresso text-cream' : 'border-espresso/15 bg-parchment hover:bg-latte',
                  )}
                >
                  <span className="size-10 shrink-0 overflow-hidden rounded-full border border-espresso/30 bg-latte">
                    <StudentPortrait spec={st.portrait} className="size-full translate-y-1 scale-125" />
                  </span>
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-sm font-semibold">{st.name}</span>
                    <span className={cn('truncate text-xs', active ? 'text-cream/70' : 'text-sepia', s.subject === 'arabic' && 'font-arabic')}>
                      {s.title}
                    </span>
                  </span>
                  {s.aiScore > 10 && (
                    <span className="ml-auto shrink-0 rounded-sm bg-rose px-1.5 py-0.5 text-[10px] font-bold text-cream">AI</span>
                  )}
                </button>
              )
            })}
          </section>

          {selected ? (
            <ReviewPane
              key={selected.id}
              sub={selected}
              comments={comments[selected.id] ?? []}
              onComments={(c) => setComments((m) => ({ ...m, [selected.id]: c }))}
              scores={scores[selected.id] ?? {}}
              onScores={(sc) => setScores((m) => ({ ...m, [selected.id]: sc }))}
            />
          ) : (
            <p className="text-sm text-sepia">No submissions yet.</p>
          )}
        </div>
      )}
    </div>
  )
}

function ReviewPane({
  sub,
  comments,
  onComments,
  scores,
  onScores,
}: {
  sub: WritingSubmission
  comments: Comment[]
  onComments: (c: Comment[]) => void
  scores: Record<string, number>
  onScores: (s: Record<string, number>) => void
}) {
  const rtl = sub.subject === 'arabic'
  const student = STUDENTS.find((s) => s.id === sub.studentId)!
  const textRef = useRef<HTMLDivElement>(null)
  const [pending, setPending] = useState<{ start: number; end: number } | null>(null)
  const [draft, setDraft] = useState('')
  const [active, setActive] = useState<string | null>(null)
  const [returned, setReturned] = useState(false)
  const total = RUBRIC.reduce((a, r) => a + (scores[r.id] ?? 0), 0)

  const segments = useMemo(() => {
    const sorted = [...comments].sort((a, b) => a.start - b.start)
    const out: { start: number; end: number; comment?: Comment }[] = []
    let cursor = 0
    for (const c of sorted) {
      if (c.start > cursor) out.push({ start: cursor, end: c.start })
      out.push({ start: c.start, end: c.end, comment: c })
      cursor = c.end
    }
    if (cursor < sub.text.length) out.push({ start: cursor, end: sub.text.length })
    return out
  }, [comments, sub.text])

  const offsetOf = (node: Node, offset: number) => {
    const el = (node.nodeType === Node.TEXT_NODE ? node.parentElement : (node as Element))?.closest('[data-start]')
    if (!el || !textRef.current?.contains(el)) return null
    return Number(el.getAttribute('data-start')) + offset
  }

  const onMouseUp = () => {
    const sel = window.getSelection()
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) return
    const r = sel.getRangeAt(0)
    const a = offsetOf(r.startContainer, r.startOffset)
    const b = offsetOf(r.endContainer, r.endOffset)
    if (a === null || b === null || b <= a) return
    const overlaps = comments.some((c) => a < c.end && b > c.start)
    if (overlaps) return
    setPending({ start: a, end: b })
    setDraft('')
  }

  const addComment = () => {
    if (!pending || !draft.trim()) return
    onComments([
      ...comments,
      { id: crypto.randomUUID(), ...pending, text: draft.trim().slice(0, 500), author: 'Mr. Daniel Price' },
    ])
    setPending(null)
    setDraft('')
    window.getSelection()?.removeAllRanges()
  }

  return (
    <div className="flex flex-col gap-5">
      {sub.aiScore > 10 && (
        <div role="alert" className="flex flex-wrap items-center gap-4 rounded-md border border-rose bg-rose/15 px-5 py-4">
          <span className="font-serif text-3xl font-bold tabular-nums text-espresso">{sub.aiScore}%</span>
          <div className="flex flex-col">
            <p className="text-sm font-bold text-espresso">AI Detector Alert — above the 10% threshold</p>
            <p className="text-xs leading-relaxed text-sepia">
              Formulaic phrasing patterns detected. Discuss authorship with the student before finalising the mark.
            </p>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        <article className="flex flex-col gap-4 rounded-xl border border-espresso/15 bg-page p-6 shadow-[4px_6px_0_#E5D9C3,6px_8px_20px_rgba(35,24,18,0.12)] md:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-espresso/15 pb-3 text-xs text-sepia">
            <span>
              {student.name} · {student.studentNo}
            </span>
            <span className="tabular-nums">
              {sub.submitted} · {sub.text.split(/\s+/).length} words · AI {sub.aiScore}%
            </span>
          </div>
          <h2 dir={rtl ? 'rtl' : undefined} className={cn('text-2xl font-bold text-espresso', rtl ? 'font-arabic' : 'font-serif')}>
            {sub.title}
          </h2>
          <div
            ref={textRef}
            onMouseUp={onMouseUp}
            dir={rtl ? 'rtl' : undefined}
            className={cn('select-text leading-8 text-ink', rtl ? 'font-arabic text-lg' : 'text-[15px]')}
          >
            {segments.map((seg) =>
              seg.comment ? (
                <mark
                  key={seg.start}
                  data-start={seg.start}
                  onClick={() => setActive(seg.comment!.id)}
                  className={cn(
                    'cursor-pointer rounded-sm px-0.5 text-ink transition-colors',
                    active === seg.comment.id ? 'bg-rose/50' : 'bg-rose/25',
                  )}
                >
                  {sub.text.slice(seg.start, seg.end)}
                </mark>
              ) : (
                <span key={seg.start} data-start={seg.start}>
                  {sub.text.slice(seg.start, seg.end)}
                </span>
              ),
            )}
          </div>
          <p className="text-xs text-sepia">Select a passage to add a comment in the margin.</p>
        </article>

        <aside aria-label="Margin comments" className="flex flex-col gap-3">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sepia">Margin · {comments.length}</p>
          {pending && (
            <div className="flex flex-col gap-2 rounded-md border border-espresso bg-parchment p-3 shadow-md">
              <p className={cn('line-clamp-2 border-l-2 border-rose pl-2 text-xs italic text-sepia', rtl && 'font-arabic')}>
                {sub.text.slice(pending.start, pending.end)}
              </p>
              <label htmlFor="new-comment" className="sr-only">
                Comment
              </label>
              <textarea
                id="new-comment"
                autoFocus
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                rows={3}
                placeholder="Add a comment..."
                className="resize-none rounded-sm border border-espresso/25 bg-notepad p-2 text-sm text-ink"
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setPending(null)} className="px-2 py-1 text-xs font-semibold text-sepia">
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={addComment}
                  disabled={!draft.trim()}
                  className="rounded-sm bg-espresso px-3 py-1 text-xs font-semibold text-cream disabled:opacity-50"
                >
                  Comment
                </button>
              </div>
            </div>
          )}
          {comments.map((c) => (
            <div
              key={c.id}
              onClick={() => setActive(c.id)}
              className={cn(
                'flex cursor-pointer flex-col gap-1.5 rounded-md border bg-parchment p-3 transition-shadow',
                active === c.id ? 'border-rose shadow-md' : 'border-espresso/15',
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-ink">{c.author}</p>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    onComments(comments.filter((x) => x.id !== c.id))
                  }}
                  className="text-[11px] font-semibold text-sepia hover:text-ink"
                >
                  Resolve
                </button>
              </div>
              <p className={cn('line-clamp-2 border-l-2 border-rose/60 pl-2 text-[11px] italic text-sepia', rtl && 'font-arabic text-xs')}>
                {sub.text.slice(c.start, c.end)}
              </p>
              <p className="text-sm leading-relaxed text-ink">{c.text}</p>
            </div>
          ))}
          {!pending && comments.length === 0 && <p className="text-xs text-sepia">No comments yet.</p>}
        </aside>
      </div>

      <section
        aria-labelledby="rubric-heading"
        className="flex flex-col gap-4 rounded-xl border border-espresso/15 bg-parchment p-5 md:p-6"
      >
        <div className="flex items-center justify-between gap-3">
          <h3 id="rubric-heading" className="font-serif text-xl font-semibold text-espresso">
            Rubric
          </h3>
          <p className="font-serif text-2xl font-bold tabular-nums text-espresso">
            {total} <span className="text-base text-sepia">/ 20</span>
          </p>
        </div>
        <ul className="flex flex-col gap-3">
          {RUBRIC.map((r) => (
            <li key={r.id} className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-sm font-medium text-ink">{r.label}</span>
              <div role="radiogroup" aria-label={r.label} className="flex gap-1">
                {[0, 1, 2, 3, 4].map((n) => (
                  <button
                    key={n}
                    type="button"
                    role="radio"
                    aria-checked={scores[r.id] === n}
                    onClick={() => onScores({ ...scores, [r.id]: n })}
                    className={cn(
                      'size-9 rounded-sm border font-serif text-sm font-bold tabular-nums transition-colors',
                      scores[r.id] === n
                        ? 'border-espresso bg-espresso text-cream'
                        : 'border-espresso/25 bg-latte text-espresso hover:bg-notepad',
                    )}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </li>
          ))}
        </ul>
        <div className="flex items-center justify-end gap-3 border-t border-espresso/15 pt-4">
          {returned && <p className="text-xs font-medium text-sage">Returned to {student.name} with {comments.length} comments.</p>}
          <button
            type="button"
            onClick={() => setReturned(true)}
            disabled={RUBRIC.some((r) => scores[r.id] === undefined)}
            className="rounded-sm bg-espresso px-5 py-2.5 text-sm font-semibold text-cream shadow-[0_3px_0_#231812] active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Return to student
          </button>
        </div>
      </section>
    </div>
  )
}

function ComposeWorkspace({
  lang,
  onSubmit,
}: {
  lang: 'english' | 'arabic'
  onSubmit: (s: WritingSubmission) => void
}) {
  const rtl = lang === 'arabic'
  const [title, setTitle] = useState('')
  const [text, setText] = useState('')
  const words = text.trim() ? text.trim().split(/\s+/).length : 0
  const ai = estimateAi(text)

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (!title.trim() || words < 20) return
        onSubmit({
          id: crypto.randomUUID(),
          studentId: 's7',
          subject: lang,
          title: title.trim().slice(0, 120),
          text: text.trim().slice(0, 6000),
          aiScore: ai,
          submitted: 'Just now',
        })
      }}
      className="flex flex-col gap-4 rounded-xl border border-espresso/15 bg-page p-6 shadow-[4px_6px_0_#E5D9C3,6px_8px_20px_rgba(35,24,18,0.12)] md:p-8"
      dir={rtl ? 'rtl' : undefined}
    >
      <label htmlFor="w-title" className="sr-only">
        Title
      </label>
      <input
        id="w-title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder={rtl ? 'عنوان المقال' : 'Essay title'}
        className={cn(
          'border-b border-espresso/25 bg-transparent pb-2 text-2xl font-bold text-espresso placeholder:text-sepia/50 focus:outline-none',
          rtl ? 'font-arabic' : 'font-serif',
        )}
      />
      <label htmlFor="w-text" className="sr-only">
        Essay
      </label>
      <textarea
        id="w-text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={12}
        placeholder={rtl ? 'ابدأ الكتابة هنا...' : 'Begin writing here...'}
        className={cn(
          'resize-y border border-dashed border-espresso/40 bg-notepad p-4 leading-8 text-ink placeholder:text-sepia/50 focus:outline-none',
          rtl ? 'font-arabic text-lg' : 'text-[15px]',
        )}
      />
      <div className="flex flex-wrap items-center justify-between gap-3" dir="ltr">
        <p className="text-xs tabular-nums text-sepia">
          {words} words · minimum 20 · estimated AI likelihood{' '}
          <span className={cn('font-semibold', ai > 10 ? 'text-destructive' : 'text-sage')}>{ai}%</span>
        </p>
        <button
          type="submit"
          disabled={!title.trim() || words < 20}
          className="rounded-sm bg-espresso px-5 py-2.5 text-sm font-semibold text-cream shadow-[0_3px_0_#231812] active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Submit for review
        </button>
      </div>
    </form>
  )
}

function Segmented({
  value,
  onChange,
  options,
}: {
  value: string
  onChange: (v: string) => void
  options: { value: string; label: string; arabic?: boolean }[]
}) {
  return (
    <div className="flex rounded-md border border-espresso/20 bg-latte p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            'rounded-sm px-3 py-1.5 text-xs font-semibold transition-colors',
            o.arabic && 'font-arabic text-sm',
            value === o.value ? 'bg-espresso text-cream' : 'text-sepia hover:text-ink',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
