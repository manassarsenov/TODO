import { randomBytes } from 'node:crypto'
import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { digest, telegramBot, telegramDatabase } from '@/lib/integrations/telegram'

export async function GET() {
  const db = telegramDatabase()
  if (!db) return NextResponse.json({ enabled: false, linked: false })
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({}, { status: 401 })
  const { data, error } = await db.from('telegram_connections').select('user_id').eq('user_id', user.id).maybeSingle()
  if (error) return NextResponse.json({}, { status: 503 })
  return NextResponse.json({ enabled: true, linked: !!data })
}

export async function POST(request: Request) {
  const db = telegramDatabase()
  if (!db) return NextResponse.json({}, { status: 503 })
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({}, { status: 401 })

  const body = await request.json().catch(() => null)
  if (body?.action === 'unlink') {
    const codes = await db.from('telegram_link_codes').delete().eq('user_id', user.id)
    if (codes.error) return NextResponse.json({}, { status: 503 })
    const links = await db.from('telegram_connections').delete().eq('user_id', user.id)
    return NextResponse.json({}, { status: links.error ? 503 : 200 })
  }
  if (body?.action !== 'link') return NextResponse.json({}, { status: 400 })

  const code = randomBytes(24).toString('base64url')
  const { error } = await db.from('telegram_link_codes').upsert({
    user_id: user.id,
    digest: digest(code),
    expires_at: new Date(Date.now() + 10 * 60_000).toISOString(),
  })
  if (error) return NextResponse.json({}, { status: 503 })
  return NextResponse.json({ url: 'https://t.me/' + telegramBot + '?start=' + code })
}
