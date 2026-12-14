'use client'

import { cn } from '@/lib/utils'
import { STUDENTS, CURRENT_STUDENT_ID } from '@/lib/data'
import { StudentPortrait } from './student-portrait'

export type View =
  | 'dashboard'
  | 'progress'
  | 'mistakes'
  | 'leaderboard'
  | 'announcements'
  | 'coordinator'
  | 'director'

const STUDENT_NAV: { id: View; label: string }[] = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'progress', label: 'Progress & Analytics' },
  { id: 'mistakes', label: 'Mistakes Bank' },
  { id: 'leaderboard', label: 'Leaderboard & Student IDs' },
  { id: 'announcements', label: 'Announcements' },
]

const ROLE_NAV: { id: View; label: string; tag: string }[] = [
  { id: 'coordinator', label: 'Coordinator Portal', tag: 'Preview' },
  { id: 'director', label: 'Director Audit', tag: 'Preview' },
]

const PROFILES = {
  student: { name: 'Shaimaa Al Salama', role: 'Student · 12-A' },
  coordinator: { name: 'Mr. Daniel Price', role: 'Subject Coordinator' },
  director: { name: 'Dr. Huda Mansour', role: 'Director' },
}

export function Sidebar({
  view,
  onNavigate,
  onOpenChat,
  className,
}: {
  view: View
  onNavigate: (v: View) => void
  onOpenChat: () => void
  className?: string
}) {
  const role = view === 'coordinator' ? 'coordinator' : view === 'director' ? 'director' : 'student'
  const profile = PROFILES[role]
  const me = STUDENTS.find((s) => s.id === CURRENT_STUDENT_ID)!

  return (
    <aside
      className={cn(
        'flex w-64 shrink-0 flex-col gap-6 border-r border-espresso/15 bg-rail px-4 py-6',
        className,
      )}
    >
      <div className="flex flex-col gap-3 px-1">
        <p className="font-serif text-xl font-bold leading-tight tracking-wide text-espresso">
          G12++ EXAM
          <br />
          MASTERY
        </p>
        <div className="flex w-fit items-center gap-2 rounded-full border border-sage/30 bg-sage/10 px-3 py-1">
          <span className="pulse-dot size-2 rounded-full bg-sage" aria-hidden="true" />
          <span className="text-xs font-medium tabular-nums text-sepia">Live Online: 3 users</span>
        </div>
      </div>

      <div className="flex items-center gap-3 rounded-lg border border-espresso/15 bg-parchment p-3 shadow-[0_2px_0_rgba(59,40,30,0.08)]">
        <div className="size-12 shrink-0 overflow-hidden rounded-full border-2 border-espresso/70 bg-latte">
          {role === 'student' ? (
            <StudentPortrait spec={me.portrait} className="size-full translate-y-1 scale-125" />
          ) : (
            <span className="flex size-full items-center justify-center font-serif text-lg font-bold text-espresso">
              {profile.name.split(' ').slice(-1)[0][0]}
            </span>
          )}
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <p className="truncate text-sm font-semibold text-ink">{profile.name}</p>
          <span className="w-fit rounded-sm bg-espresso/10 px-1.5 py-0.5 text-[11px] font-medium uppercase tracking-wider text-sepia">
            {profile.role}
          </span>
        </div>
      </div>

      <nav aria-label="Main" className="flex flex-col gap-1">
        {STUDENT_NAV.map((item) => (
          <NavPill key={item.id} active={view === item.id} onClick={() => onNavigate(item.id)}>
            {item.label}
          </NavPill>
        ))}
        <p className="mt-4 px-3 pb-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-sepia/80">
          Role Preview
        </p>
        {ROLE_NAV.map((item) => (
          <NavPill key={item.id} active={view === item.id} onClick={() => onNavigate(item.id)}>
            <span className="flex w-full items-center justify-between gap-2">
              {item.label}
              <span
                className={cn(
                  'rounded-sm px-1.5 text-[10px] uppercase tracking-wider',
                  view === item.id ? 'bg-cream/15 text-cream' : 'bg-rose/20 text-espresso',
                )}
              >
                {item.tag}
              </span>
            </span>
          </NavPill>
        ))}
      </nav>

      <button
        type="button"
        onClick={onOpenChat}
        className="mt-auto rounded-md bg-espresso px-4 py-3 text-sm font-semibold tracking-wide text-cream shadow-md shadow-ink/25 transition-transform hover:bg-ink active:translate-y-0.5 active:shadow-sm"
      >
        Open Subject Chat
      </button>
    </aside>
  )
}

function NavPill({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'rounded-md px-3 py-2 text-left text-sm font-medium transition-colors',
        active ? 'bg-espresso text-cream shadow-sm' : 'text-sepia hover:bg-latte hover:text-ink',
      )}
    >
      {children}
    </button>
  )
}
