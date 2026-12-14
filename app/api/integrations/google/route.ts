import { createHash, randomBytes } from 'node:crypto'
import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { origin } from '@/lib/locale'
import { googleCallback, googleCookie, googleCredentials } from '@/lib/integrations/google'

export async function GET() {
  const credentials = googleCredentials()
  if (!credentials) return NextResponse.redirect(origin + '/profile?calendar=unavailable')

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.redirect(origin)

  const state = randomBytes(32).toString('base64url')
  const verifier = randomBytes(32).toString('base64url')
  const challenge = createHash('sha256').update(verifier).digest('base64url')
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth')
  url.search = new URLSearchParams({
    client_id: credentials.clientId, response_type: 'code', state,
    redirect_uri: origin + googleCallback, access_type: 'online',
    scope: 'https://www.googleapis.com/auth/calendar.events.owned',
    code_challenge: challenge, code_challenge_method: 'S256',
  }).toString()
  const response = NextResponse.redirect(url)
  response.cookies.set(googleCookie, JSON.stringify({ state, verifier, userId: user.id }), {
    path: googleCallback, maxAge: 600, httpOnly: true, secure: origin.startsWith('https:'), sameSite: 'lax',
  })
  return response
}
