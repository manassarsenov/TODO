import { cookies } from 'next/headers'
import { createClient } from '@/lib/supabase/server'

export const recoveryCookie = 'todo-password-recovery'
export const resetPath = '/auth/reset-password'

export async function hasRecoverySession() {
  const id = (await cookies()).get(recoveryCookie)?.value
  if (!id) return false
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  return data?.claims.session_id === id
}
