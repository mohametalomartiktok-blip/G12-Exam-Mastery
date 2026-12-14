'use client'

import { cn } from '@/lib/utils'
import { STUDENTS } from '@/lib/data'
import { StudentPortrait } from './student-portrait'
import type { UserProfile } from './auth-gate'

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

export function Sidebar({
  view,
  profile,
  onNavigate,
  onOpenChat,
  className,
}: {
  view: View
  profile: UserProfile
  onNavigate: (v: View) => void
  onOpenChat: () => void
  className?: string
}) {
  const matchedStudent =
    profile.role === 'student'
      ? STUDENTS.find(
          (s) =>
            profile.full_name.toLowerCase().includes(s.name.split(' ')[0].toLowerCase()) &&
            profile.full_name.toLowerCase().includes(s.name.split(' ').slice(-1)[0].toLowerCase()),
        ) || STUDENTS.find((s) => s.name.toLowerCase() === profile.full_name.toLowerCase())
      : undefined

  const roleLabel =
    profile.role === 'director'
      ? 'Director'
      : profile.role === 'coordinator'
        ? `Coordinator · ${profile.assigned_subject || 'Subject'}`
        : 'Student · Grade 12'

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
          <span className="text-xs font-medium tabular-nums text-sepia">Live Portal Active</span>
        </div>
      </div>

      <div className="flex items-center gap-3 rounded-lg border border-espresso/15 bg-parchment p-3 shadow-[0_2px_0_rgba(59,40,30,0.08)]">
        <div className="size-12 shrink-0 overflow-hidden rounded-full border-2 border-espresso/70 bg-latte">
          {matchedStudent ? (
            <StudentPortrait spec={matchedStudent.portrait} className="size-full translate-y-1 scale-125" />
          ) : (
            <span className="flex size-full items-center justify-center font-serif text-lg font-bold text-espresso">
              {(profile.full_name || 'U').trim()[0]?.toUpperCase()}
            </span>
          )}
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <p className="truncate text-sm font-semibold text-ink">{profile.full_name}</p>
          <span className="w-fit rounded-sm bg-espresso/10 px-1.5 py-0.5 text-[11px] font-medium uppercase tracking-wider text-sepia">
            {roleLabel}
          </span>
        </div>
      </div>

      <nav aria-label="Main" className="flex flex-col gap-1">
        {STUDENT_NAV.map((item) => (
          <NavPill key={item.id} active={view === item.id} onClick={() => onNavigate(item.id)}>
            {item.label}
          </NavPill>
        ))}

        {(profile.role === 'coordinator' || profile.role === 'director') && (
          <>
            <p className="mt-4 px-3 pb-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-sepia/80">
              Staff Management
            </p>
            <NavPill active={view === 'coordinator'} onClick={() => onNavigate('coordinator')}>
              Coordinator Portal
            </NavPill>
          </>
        )}

        {profile.role === 'director' && (
          <NavPill active={view === 'director'} onClick={() => onNavigate('director')}>
            Director Audit
          </NavPill>
        )}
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
