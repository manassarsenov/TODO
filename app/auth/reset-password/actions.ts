'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

const marker = 'todo-password-recovery'
const path = '/auth/reset-password'

export async function openRecovery(form: FormData) {
  const hash = form.get('token_hash')
  if (typeof hash !== 'string' || !/^[\w-]{16,256}$/.test(hash)) redirect(path + '?invalid=1')

  const supabase = await createClient()
  const { data, error } = await supabase.auth.verifyOtp({ token_hash: hash, type: 'recovery' })
  if (error || !data.session) redirect(path + '?invalid=1')

  const { data: verified } = await supabase.auth.getClaims(data.session.access_token)
  const id = verified?.claims.session_id
  if (!id) redirect(path + '?invalid=1')
  ;(await cookies()).set(marker, id, {
    path, httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 900,
  })
  redirect(path)
}

export async function hasRecoverySession() {
  const id = (await cookies()).get(marker)?.value
  if (!id) return false
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  return data?.claims.session_id === id
}

type Result = 'invalid' | 'mismatch' | 'failed' | null

export async function setNewPassword(_previous: Result, form: FormData): Promise<Result> {
  if (!(await hasRecoverySession())) return 'invalid'
  const password = form.get('password')
  if (typeof password !== 'string' || password.length < 8 || new TextEncoder().encode(password).length > 72 || password !== form.get('confirm')) return 'mismatch'
  const supabase = await createClient()
  const { error } = await supabase.auth.updateUser({ password })
  if (error) return 'failed'
  ;(await cookies()).set(marker, '', { path, maxAge: 0 })
  await supabase.auth.signOut({ scope: 'local' })
  redirect('/')
}
