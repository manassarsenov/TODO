import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { recoveryCookie, resetPath } from '../reset-password/recovery-session'

export async function GET(request: NextRequest) {
  const failure = () => NextResponse.redirect(new URL(resetPath + '?invalid=1', request.url))
  const code = request.nextUrl.searchParams.get('code')
  if (!code) return failure()

  const supabase = await createClient()
  const { data, error } = await supabase.auth.exchangeCodeForSession(code)
  if (error || !data.session) return failure()
  const { data: verified } = await supabase.auth.getClaims(data.session.access_token)
  const id = verified?.claims.session_id
  if (!id) return failure()

  const response = NextResponse.redirect(new URL(resetPath, request.url))
  response.cookies.set(recoveryCookie, id, {
    path: resetPath, httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 900,
  })
  return response
}
