'use client'

import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import { cn } from '@/lib/utils'
import { supabase } from '@/lib/supabase'
import { AuthGate, type UserProfile } from './auth-gate'
import {
  CURRICULUM_TOTAL,
  INITIAL_MISTAKES,
  INITIAL_STATS,
  subjectById,
  type Mistake,
  type Question,
  type SubjectId,
} from '@/lib/data'
import { Sidebar, type View } from './sidebar'
import { Dashboard } from './dashboard'
import { JournalWorkspace } from './journal-workspace'
import type { WorkspaceMode } from './subject-book'
import type { ListeningEntry } from './listening-log'
import { ProgressView } from './progress-view'
import { MistakesBank } from './mistakes-bank'
import { Leaderboard } from './leaderboard'
import { Announcements } from './announcements'
import { CoordinatorPortal } from './coordinator-portal'
import { DirectorAudit } from './director-audit'
import { ChatDrawer } from './chat-drawer'

const subscribeHash = (cb: () => void) => {
  window.addEventListener('hashchange', cb)
  return () => window.removeEventListener('hashchange', cb)
}

export function ExamApp() {
  const demo = useSyncExternalStore(
    subscribeHash,
    () => window.location.hash === '#demo',
    () => false,
  )
  const mockThreshold = demo ? 5 : CURRICULUM_TOTAL

  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [authChecking, setAuthChecking] = useState(true)

  const [view, setView] = useState<View>('dashboard')
  const [navOpen, setNavOpen] = useState(false)
  const [chatOpen, setChatOpen] = useState(false)
  const [stats, setStats] = useState(INITIAL_STATS)
  const [mistakes, setMistakes] = useState<Mistake[]>(INITIAL_MISTAKES)
  const [flagged, setFlagged] = useState<string[]>([])
  const [positions, setPositions] = useState<Record<SubjectId, Record<string, number>>>({
    science: {},
    arabic: {},
    english: {},
    lss: {},
    math: {},
  })
  const [listening, setListening] = useState<ListeningEntry[]>([])
  const [workspace, setWorkspace] = useState<{ subject: SubjectId; mode: WorkspaceMode } | null>(null)

  const loadStudentData = async (userId: string) => {
    const { data: rows } = await supabase
      .from('student_attempts')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true })

    if (!rows) return

    const freshStats: typeof INITIAL_STATS = {
      science: { completed: 0, correct: 0 },
      arabic: { completed: 0, correct: 0 },
      english: { completed: 0, correct: 0 },
      lss: { completed: 0, correct: 0 },
      math: { completed: 0, correct: 0 },
    }
    const freshMistakes: Mistake[] = []
    const freshListening: ListeningEntry[] = []

    rows.forEach((r: any) => {
      const sid = (
        r.subject === 'sci'
          ? 'science'
          : r.subject === 'ar'
            ? 'arabic'
            : r.subject === 'en'
              ? 'english'
              : r.subject
      ) as SubjectId
      if (r.kind === 'practice' && freshStats[sid]) {
        freshStats[sid].completed += 1
        if (r.correct) freshStats[sid].correct += 1
        if (!r.correct && !freshMistakes.some((m) => m.questionId === r.question_id)) {
          freshMistakes.push({
            id: String(r.id),
            questionId: r.question_id,
            chosen: 0,
            date: new Date(r.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          })
        }
      } else if (r.kind === 'listening') {
        freshListening.push({
          id: String(r.id),
          test: r.submitted_text || 'Cambridge C1 Listening',
          correct: r.exam_score || 0,
          total: r.exam_total || 30,
          screenshot: 'uploaded',
          date: new Date(r.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        })
      }
    })

    setStats(freshStats)
    setMistakes(freshMistakes)
    setListening(freshListening)
  }

  useEffect(() => {
    let mounted = true
    const initSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession()
      if (session?.user && mounted) {
        const { data: prof } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single()
        if (prof && mounted) {
          setProfile(prof as UserProfile)
          await loadStudentData(prof.id)
        }
      }
      if (mounted) setAuthChecking(false)
    }
    initSession()
    return () => {
      mounted = false
    }
  }, [])
  const navigate = (v: View) => {
    if (profile?.role === 'student' && (v === 'coordinator' || v === 'director')) {
      setView('dashboard')
      return
    }
    if (profile?.role === 'coordinator' && v === 'director') {
      setView('coordinator')
      return
    }
    setView(v)
    setWorkspace(null)
    setNavOpen(false)
  }

  const openWorkspace = (subject: SubjectId, mode: WorkspaceMode) => {
    setView('dashboard')
    setWorkspace({ subject, mode })
  }

  const handleAnswer = useCallback(
    async (q: Question, chosen: number) => {
      const right = chosen === q.answer
      setStats((s) => {
        const cur = s[q.subject]
        if (cur.completed >= CURRICULUM_TOTAL) {
          return { ...s, [q.subject]: { ...cur, correct: Math.min(cur.completed, cur.correct + (right ? 1 : 0)) } }
        }
        return {
          ...s,
          [q.subject]: { completed: cur.completed + 1, correct: cur.correct + (right ? 1 : 0) },
        }
      })

      setMistakes((m) => {
        if (right) return workspace?.mode === 'weak' ? m.filter((x) => x.questionId !== q.id) : m
        if (m.some((x) => x.questionId === q.id)) return m
        return [
          {
            id: crypto.randomUUID(),
            questionId: q.id,
            chosen,
            date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          },
          ...m,
        ]
      })

      if (profile) {
        await supabase.from('student_attempts').insert({
          user_id: profile.id,
          subject: q.subject,
          part: 0,
          question_id: q.id,
          kind: workspace?.mode === 'exam' ? 'exam' : workspace?.mode === 'weak' ? 'review' : 'practice',
          correct: right,
        })
      }
    },
    [workspace?.mode, profile],
  )

  const handleFlagQuestion = async (q: Question) => {
    setFlagged((f) => (f.includes(q.id) ? f : [...f, q.id]))
    if (profile) {
      await supabase.from('question_flags').insert({
        user_id: profile.id,
        student_name: profile.full_name,
        subject: q.subject,
        part: q.part,
        question_id: q.id,
        question_text: q.prompt,
      })
    }
  }

  const handleLogListening = async (e: ListeningEntry) => {
    setListening((l) => [e, ...l])
    if (profile) {
      await supabase.from('student_attempts').insert({
        user_id: profile.id,
        subject: 'english',
        part: 0,
        kind: 'listening',
        exam_score: e.correct,
        exam_total: e.total,
        submitted_text: e.test,
      })
    }
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    setProfile(null)
    setView('dashboard')
    setWorkspace(null)
  }

  if (authChecking) {
    return (
      <div className="desk-surface flex min-h-dvh items-center justify-center">
        <p className="font-serif text-lg font-semibold text-[#231812]">Loading G12++ Exam Mastery...</p>
      </div>
    )
  }

  if (!profile) {
    return (
      <AuthGate
        onAuthenticated={async (prof) => {
          setProfile(prof)
          await loadStudentData(prof.id)
          if (prof.role === 'director') setView('director')
          else if (prof.role === 'coordinator') setView('coordinator')
          else setView('dashboard')
        }}
      />
    )
  }

  const subject = workspace ? subjectById(workspace.subject) : null

  return (
    <div className="desk-surface flex min-h-dvh">
      <Sidebar
        view={view}
        profile={profile}
        onNavigate={navigate}
        onOpenChat={() => setChatOpen(true)}
        className="sticky top-0 hidden h-dvh lg:flex"
      />

      <div
        className={cn(
          'fixed inset-0 z-30 bg-ink/40 transition-opacity lg:hidden',
          navOpen ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
        onClick={() => setNavOpen(false)}
        aria-hidden="true"
      />
      <Sidebar
        view={view}
        profile={profile}
        onNavigate={navigate}
        onOpenChat={() => {
          setNavOpen(false)
          setChatOpen(true)
        }}
        className={cn(
          'fixed inset-y-0 left-0 z-40 h-dvh transition-transform lg:hidden',
          navOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-between border-b border-espresso/15 bg-rail/90 px-4 py-2.5 backdrop-blur md:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setNavOpen(true)}
              className="rounded-sm border border-espresso/25 px-3 py-1.5 text-xs font-semibold text-espresso lg:hidden"
            >
              Menu
            </button>
            <span className="text-xs font-semibold text-espresso">{profile.full_name}</span>
            <span className="rounded-full bg-espresso/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-espresso">
              {profile.role}
              {profile.assigned_subject ? ` • ${profile.assigned_subject}` : ''}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setChatOpen(true)}
              className="rounded-sm bg-espresso px-3 py-1.5 text-xs font-semibold text-cream lg:hidden"
            >
              Chat
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="rounded-sm border border-espresso/30 px-3 py-1 text-xs font-semibold text-espresso hover:bg-espresso hover:text-cream"
            >
              Sign Out
            </button>
          </div>
        </div>

        {demo && (
          <p className="bg-sage px-4 py-1.5 text-center text-xs font-semibold tracking-wide text-cream">
            Demo mode — Hard Mock unlocks after 5 questions
          </p>
        )}

        <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-8 md:px-8 lg:px-10">
          {workspace && subject ? (
            <JournalWorkspace
              key={`${workspace.subject}-${workspace.mode}`}
              subject={subject}
              mode={workspace.mode}
              savedPositions={positions[workspace.subject]}
              mistakes={mistakes}
              listeningLogs={listening}
              onAnswer={handleAnswer}
              onSavePosition={(k, i) =>
                setPositions((p) => ({ ...p, [workspace.subject]: { ...p[workspace.subject], [k]: i } }))
              }
              onFlag={handleFlagQuestion}
              onLogListening={handleLogListening}
              onExit={() => setWorkspace(null)}
            />
          ) : view === 'dashboard' ? (
            <Dashboard stats={stats} mockThreshold={mockThreshold} onOpen={openWorkspace} />
          ) : view === 'progress' ? (
            <ProgressView stats={stats} />
          ) : view === 'mistakes' ? (
            <MistakesBank
              mistakes={mistakes}
              flagged={flagged}
              onFix={(s) => openWorkspace(s, 'weak')}
              onResolve={(id) => setMistakes((m) => m.filter((x) => x.id !== id))}
            />
          ) : view === 'leaderboard' ? (
            <Leaderboard />
          ) : view === 'announcements' ? (
            <Announcements />
          ) : view === 'coordinator' && (profile.role === 'coordinator' || profile.role === 'director') ? (
            <CoordinatorPortal />
          ) : view === 'director' && profile.role === 'director' ? (
            <DirectorAudit />
          ) : (
            <Dashboard stats={stats} mockThreshold={mockThreshold} onOpen={openWorkspace} />
          )}
        </main>
      </div>

      <ChatDrawer open={chatOpen} onClose={() => setChatOpen(false)} />
    </div>
  )
}
