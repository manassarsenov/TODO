import { timingSafeEqual } from 'node:crypto'
import { NextResponse } from 'next/server'
import { z } from 'zod'
import { digest, telegramDatabase } from '@/lib/integrations/telegram'
import { origin } from '@/lib/locale'

const update = z.object({
  update_id: z.number().int().nonnegative(),
  message: z.object({
    from: z.object({ id: z.number().int().positive(), is_bot: z.literal(false) }),
    chat: z.object({ id: z.number().int().positive(), type: z.literal('private') }),
    text: z.string().max(4096),
  }),
})
const today = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tashkent', dateStyle: 'short' }).format(new Date())

export async function POST(request: Request) {
  const db = telegramDatabase()
  const secret = Buffer.from(process.env.TELEGRAM_WEBHOOK_SECRET ?? '')
  const provided = Buffer.from(request.headers.get('x-telegram-bot-api-secret-token') ?? '')
  if (!db || !secret.length || secret.length !== provided.length || !timingSafeEqual(secret, provided)) {
    return NextResponse.json({}, { status: 403 })
  }

  const parsed = update.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({})
  const { update_id, message } = parsed.data
  if (message.from.id !== message.chat.id) return NextResponse.json({})
  const say = (text: string) => NextResponse.json({ method: 'sendMessage', chat_id: message.chat.id, text })
  const text = message.text.trim()
  const [command, ...words] = text.split(/\s+/)
  const content = words.join(' ')
  const guide = 'Profil orqali Telegram’ni bog‘lang: ' + origin + '/profile\nVazifa: /add Kitob o‘qish\nSana bilan: /add 2026-12-25 Kitob o‘qish'
  if (command === '/start' && /^[A-Za-z0-9_-]{32}$/.test(content)) {
    const { data, error } = await db.rpc('consume_telegram_link', { p_digest: digest(content), p_telegram_id: message.from.id })
    if (error) return NextResponse.json({}, { status: 503 })
    return say(data ? 'Hisobingiz bog‘landi. /add orqali vazifa qo‘shing.' : 'Havola yaroqsiz yoki hisob band. Saytdagi profilni tekshiring.')
  }
  if (command !== '/add') return say(guide)
  const optionalDate = /^\d{4}-\d{2}-\d{2}$/.test(words[0] ?? '') ? words.shift() : undefined
  const title = words.join(' ').trim()
  const date = z.iso.date().safeParse(optionalDate ?? today())
  if (!title || title.length > 300 || !date.success) return say(guide)

  const { data, error } = await db.rpc('create_telegram_task', {
    p_telegram_id: message.from.id, p_update_id: update_id, p_title: title, p_due_date: date.data,
  })
  if (error) return NextResponse.json({}, { status: 503 })
  return say(data ? 'Vazifa qo‘shildi: ' + title : guide)
}
