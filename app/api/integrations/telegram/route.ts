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
  try {
    const [result] = await db`select public.telegram_is_linked(${user.id}) as linked`
    return NextResponse.json({ enabled: true, linked: result.linked }, { headers: { 'Cache-Control': 'no-store' } })
  } catch {
    return NextResponse.json({}, { status: 503 })
  }
}

export async function POST(request: Request) {
  const db = telegramDatabase()
  if (!db) return NextResponse.json({}, { status: 503 })
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({}, { status: 401 })

  const body = await request.json().catch(() => null)
  try {
    if (body?.action === 'unlink') {
      await db`select public.unlink_telegram(${user.id})`
      return NextResponse.json({})
    }
    if (body?.action !== 'link') return NextResponse.json({}, { status: 400 })
    const code = randomBytes(24).toString('base64url')
    await db`select public.issue_telegram_link(${user.id}, ${digest(code)})`
    return NextResponse.json({ url: 'https://t.me/' + telegramBot + '?start=' + code }, {
      headers: { 'Cache-Control': 'no-store' },
    })
  } catch {
    return NextResponse.json({}, { status: 503 })
  }
}
