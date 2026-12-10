'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

import { hasRecoverySession, recoveryCookie, resetPath } from './recovery-session'

type Result = 'invalid' | 'mismatch' | 'failed' | null

export async function setNewPassword(_previous: Result, form: FormData): Promise<Result> {
  if (!(await hasRecoverySession())) return 'invalid'
  const password = form.get('password')
  if (typeof password !== 'string' || password.length < 8 || new TextEncoder().encode(password).length > 72 || password !== form.get('confirm')) return 'mismatch'
  const supabase = await createClient()
  const { error } = await supabase.auth.updateUser({ password })
  if (error) return 'failed'
  ;(await cookies()).set(recoveryCookie, '', { path: resetPath, maxAge: 0 })
  await supabase.auth.signOut({ scope: 'local' })
  redirect('/')
}
