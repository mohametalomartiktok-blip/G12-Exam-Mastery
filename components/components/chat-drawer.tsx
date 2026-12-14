'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { CHAT_SEED, SUBJECTS, type ChatMessage, type SubjectId } from '@/lib/data'

const now = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })

export function ChatDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [room, setRoom] = useState<SubjectId>('science')
  const [rooms, setRooms] = useState<Record<SubjectId, ChatMessage[]>>(CHAT_SEED)
  const [draft, setDraft] = useState('')
  const [recording, setRecording] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const listRef = useRef<HTMLDivElement>(null)
  const subject = SUBJECTS.find((s) => s.id === room)!

  useEffect(() => {
    if (!recording) return
    const t = setInterval(() => setElapsed((e) => e + 1), 1000)
    return () => clearInterval(t)
  }, [recording])

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight })
  }, [rooms, room, open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const post = (msg: Partial<ChatMessage>) =>
    setRooms((r) => ({
      ...r,
      [room]: [
        ...r[room],
        { id: crypto.randomUUID(), author: 'Shaimaa Al Salama', role: 'Student', body: '', time: now(), ...msg },
      ],
    }))

  const send = () => {
    const body = draft.trim().slice(0, 1000)
    if (!body) return
    post({ body })
    setDraft('')
  }

  const toggleRecord = () => {
    if (recording) {
      setRecording(false)
      if (elapsed > 0) post({ voice: elapsed, body: 'Voice note' })
      setElapsed(0)
    } else {
      setElapsed(0)
      setRecording(true)
    }
  }

  return (
    <>
      <div
        aria-hidden="true"
        onClick={onClose}
        className={cn(
          'fixed inset-0 z-40 bg-ink/40 backdrop-blur-[2px] transition-opacity',
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Subject chat"
        aria-hidden={!open}
        inert={!open}
        className={cn(
          'fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-espresso/25 bg-parchment shadow-[-20px_0_60px_rgba(35,24,18,0.3)] transition-transform duration-300',
          open ? 'translate-x-0' : 'translate-x-full',
        )}
      >
        <div className="flex items-center justify-between gap-3 border-b border-espresso/15 bg-latte px-5 py-4">
          <div className="flex flex-col">
            <p className="font-serif text-xl font-bold text-espresso">Subject Chat</p>
            <p className="text-xs text-sepia">Private room · visible to your class and staff</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-sm border border-espresso/25 px-3 py-1 text-xs font-semibold text-espresso hover:bg-parchment"
          >
            Close
          </button>
        </div>

        <div role="tablist" aria-label="Subject rooms" className="flex gap-1 overflow-x-auto border-b border-espresso/15 px-3 pt-3">
          {SUBJECTS.map((s) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={room === s.id}
              onClick={() => setRoom(s.id)}
              className={cn(
                'shrink-0 rounded-t-md border border-b-0 px-3 py-1.5 text-xs font-semibold transition-colors',
                room === s.id ? 'text-cream' : 'border-espresso/15 bg-latte text-sepia hover:text-ink',
              )}
              style={room === s.id ? { backgroundColor: s.cover, borderColor: s.cover } : undefined}
            >
              {s.shortName}
            </button>
          ))}
        </div>

        <div ref={listRef} className="paper-grain flex flex-1 flex-col gap-3 overflow-y-auto bg-page p-4" aria-live="polite">
          {rooms[room].map((m) => (
            <Message key={m.id} m={m} rtl={subject.rtl} />
          ))}
        </div>

        <div className="flex flex-col gap-2 border-t border-espresso/15 bg-latte p-3">
          {recording && (
            <div className="flex items-center gap-3 rounded-sm border border-rose bg-rose/15 px-3 py-2">
              <span className="pulse-dot size-2.5 rounded-full bg-rose" aria-hidden="true" />
              <span className="text-xs font-semibold text-espresso">Recording</span>
              <Waveform seed={elapsed} active />
              <span className="ml-auto font-mono text-xs tabular-nums text-espresso">
                0:{String(elapsed).padStart(2, '0')}
              </span>
            </div>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              send()
            }}
            className="flex items-end gap-2"
          >
            <label htmlFor="chat-input" className="sr-only">
              Message
            </label>
            <textarea
              id="chat-input"
              rows={1}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                  e.preventDefault()
                  send()
                }
              }}
              placeholder={`Message the ${subject.shortName} room...`}
              className="max-h-32 min-h-10 flex-1 resize-none rounded-sm border border-espresso/25 bg-notepad px-3 py-2 text-sm text-ink placeholder:text-sepia/60"
            />
            <button
              type="button"
              onClick={toggleRecord}
              aria-pressed={recording}
              className={cn(
                'h-10 rounded-sm border px-3 text-xs font-semibold transition-colors',
                recording ? 'border-rose bg-rose text-cream' : 'border-espresso/25 bg-parchment text-espresso',
              )}
            >
              {recording ? 'Stop' : 'Voice'}
            </button>
            <button
              type="submit"
              disabled={!draft.trim()}
              className="h-10 rounded-sm bg-espresso px-4 text-xs font-semibold text-cream shadow-[0_2px_0_#231812] active:translate-y-0.5 disabled:opacity-50"
            >
              Send
            </button>
          </form>
        </div>
      </aside>
    </>
  )
}

function Message({ m, rtl }: { m: ChatMessage; rtl?: boolean }) {
  const mine = m.role === 'Student' && m.author === 'Shaimaa Al Salama'
  const staff = m.role !== 'Student'
  return (
    <div className={cn('flex max-w-[85%] flex-col gap-1', mine ? 'self-end items-end' : 'self-start')}>
      <div className="flex items-center gap-2 text-[11px] text-sepia">
        {staff && (
          <span
            className={cn(
              'rounded-sm px-1.5 py-0.5 font-bold uppercase tracking-wider text-espresso',
              m.role === 'Director' ? 'bg-rose/30' : 'bg-sage/25',
            )}
          >
            [{m.role}]
          </span>
        )}
        <span className="font-semibold text-ink">{m.author}</span>
        <span className="tabular-nums">{m.time}</span>
      </div>
      <div
        dir={rtl ? 'auto' : undefined}
        className={cn(
          'rounded-md border px-3 py-2 text-sm leading-relaxed',
          mine && 'border-espresso bg-espresso text-cream',
          !mine && !staff && 'border-espresso/15 bg-parchment text-ink',
          staff && 'border-cream/60 bg-cream/60 text-ink shadow-[0_4px_16px_rgba(35,24,18,0.08)] backdrop-blur-md',
          m.role === 'Director' && 'ring-1 ring-rose/50',
          m.role === 'Subject Coordinator' && 'ring-1 ring-sage/50',
          rtl && 'font-arabic text-base',
        )}
      >
        {m.voice ? (
          <span className="flex items-center gap-3">
            <span className="text-xs font-semibold">Voice note</span>
            <Waveform seed={m.voice} />
            <span className="font-mono text-xs tabular-nums">0:{String(m.voice).padStart(2, '0')}</span>
          </span>
        ) : (
          m.body
        )}
      </div>
    </div>
  )
}

function Waveform({ seed, active }: { seed: number; active?: boolean }) {
  return (
    <span className="flex h-5 items-center gap-0.5" aria-hidden="true">
      {Array.from({ length: 18 }).map((_, i) => {
        const h = 25 + ((Math.sin(i * 1.7 + seed * 0.9) + 1) / 2) * 75
        return (
          <span
            key={i}
            className={cn('w-0.5 rounded-full bg-current transition-all', active && 'text-rose')}
            style={{ height: `${h}%`, opacity: 0.8 }}
          />
        )
      })}
    </span>
  )
}
