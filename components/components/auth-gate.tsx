'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'

export interface UserProfile {
  id: string
  full_name: string
  role: 'student' | 'coordinator' | 'director'
  assigned_subject: string | null
  birth_date?: string | null
  avatar_url?: string | null
}

export function AuthGate({ onAuthenticated }: { onAuthenticated: (profile: UserProfile) => void }) {
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [inviteCode, setInviteCode] = useState('')
  const [birthDate, setBirthDate] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      if (mode === 'login') {
        const { data, error: signInErr } = await supabase.auth.signInWithPassword({ email, password })
        if (signInErr) throw signInErr
        if (data.user) {
          const { data: prof, error: profErr } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .single()
          if (profErr || !prof) throw new Error('Profile not found. Contact the Director.')
          onAuthenticated(prof as UserProfile)
        }
      } else {
        const cleanCode = inviteCode.trim().toUpperCase()
        const { data: invite, error: invErr } = await supabase
          .from('allowed_invites')
          .select('*')
          .eq('code', cleanCode)
          .eq('is_used', false)
          .single()

        if (invErr || !invite) {
          throw new Error('Invalid or already-used secret invite code.')
        }

        const { data: signUpData, error: signUpErr } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              invite_code: cleanCode,
              full_name: invite.preset_name,
              role: invite.role,
              assigned_subject: invite.assigned_subject,
              birth_date: birthDate || null,
            },
          },
        })
        if (signUpErr) throw signUpErr

        if (signUpData.user) {
          await supabase.from('allowed_invites').update({ is_used: true }).eq('code', cleanCode)
          const profilePayload: UserProfile = {
            id: signUpData.user.id,
            full_name: invite.preset_name,
            role: invite.role,
            assigned_subject: invite.assigned_subject,
            birth_date: birthDate || null,
          }
          await supabase.from('profiles').upsert(profilePayload)
          onAuthenticated(profilePayload)
        }
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="desk-surface flex min-h-dvh items-center justify-center p-4">
      <div className="w-full max-w-md rounded-xl border border-[#3B281E]/25 bg-[#F8F2E4] p-8 shadow-2xl">
        <div className="mb-6 border-b border-[#3B281E]/15 pb-4 text-center">
          <p className="text-xs font-semibold tracking-widest text-[#6B5744] uppercase">Official Academic Portal</p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-[#231812]">G12++ EXAM MASTERY</h1>
          <p className="mt-1 text-xs text-[#6B5744]">Restricted Access — Invite Code Required for Registration</p>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-2 rounded-lg bg-[#EFE5D1] p-1">
          <button
            type="button"
            onClick={() => { setMode('login'); setError('') }}
            className={`rounded-md py-2 text-xs font-semibold transition ${mode === 'login' ? 'bg-[#3B281E] text-[#F7F1E3]' : 'text-[#231812]'}`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setMode('signup'); setError('') }}
            className={`rounded-md py-2 text-xs font-semibold transition ${mode === 'signup' ? 'bg-[#3B281E] text-[#F7F1E3]' : 'text-[#231812]'}`}
          >
            Invite Sign Up
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-800/30 bg-red-950/10 p-3 text-xs font-medium text-red-900">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#231812]">Secret Invite Code</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. G12-XXXX-XXXX"
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value)}
                  className="w-full rounded-lg border border-[#3B281E]/25 bg-[#FFFDF9] px-3 py-2.5 text-sm uppercase outline-none focus:border-[#3B281E]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#231812]">Full Birthdate</label>
                <input
                  type="date"
                  required
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full rounded-lg border border-[#3B281E]/25 bg-[#FFFDF9] px-3 py-2.5 text-sm outline-none focus:border-[#3B281E]"
                />
              </div>
            </>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#231812]">Email Address</label>
            <input
              type="email"
              required
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-[#3B281E]/25 bg-[#FFFDF9] px-3 py-2.5 text-sm outline-none focus:border-[#3B281E]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#231812]">Password</label>
            <input
              type="password"
              required
              minLength={6}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-[#3B281E]/25 bg-[#FFFDF9] px-3 py-2.5 text-sm outline-none focus:border-[#3B281E]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#3B281E] py-3 text-sm font-semibold text-[#F7F1E3] shadow-md transition hover:bg-[#261710] disabled:opacity-50"
          >
            {loading ? 'Verifying...' : mode === 'login' ? 'Enter Portal' : 'Activate Invite & Register'}
          </button>
        </form>
      </div>
    </div>
  )
}
