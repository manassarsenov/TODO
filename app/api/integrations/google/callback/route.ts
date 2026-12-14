import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { origin } from '@/lib/locale'
import { googleCallback, googleCookie, googleCredentials, syncCalendar } from '@/lib/integrations/google'

export const maxDuration = 60
const flowSchema = z.object({ state: z.string(), verifier: z.string(), userId: z.string() })
type Task = { id: string; title: string; description: string | null; due_date: string }

export async function GET(request: NextRequest) {
  const finish = (status: string) => {
    const response = NextResponse.redirect(origin + '/profile?calendar=' + status)
    response.cookies.set(googleCookie, '', { path: googleCallback, maxAge: 0 })
    return response
  }
  try {
    const credentials = googleCredentials()
    const flow = flowSchema.parse(JSON.parse(request.cookies.get(googleCookie)?.value ?? 'null'))
    const code = request.nextUrl.searchParams.get('code')
    if (!credentials || !code || flow.state !== request.nextUrl.searchParams.get('state')) return finish('failed')
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (user?.id !== flow.userId) return finish('failed')

    const response = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      body: new URLSearchParams({
        code, client_id: credentials.clientId, client_secret: credentials.secret,
        grant_type: 'authorization_code', redirect_uri: origin + googleCallback, code_verifier: flow.verifier,
      }),
      cache: 'no-store', signal: AbortSignal.timeout(9000),
    })
    if (!response.ok) return finish('failed')
    const token = z.object({ access_token: z.string() }).parse(await response.json()).access_token
    const tasks: Task[] = []
    for (let offset = 0; ; offset += 500) {
      const { data, error } = await supabase.from('todos').select('id,title,description,due_date')
        .eq('user_id', user.id).not('due_date', 'is', null).order('id').range(offset, offset + 499)
      if (error) return finish('failed')
      tasks.push(...data as Task[])
      if (data.length < 500) break
    }
    await syncCalendar(token, user.id, tasks)
    return finish('synced')
  } catch {
    return finish('failed')
  }
}
