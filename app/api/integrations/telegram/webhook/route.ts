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
  const say = (text: string) => NextResponse.json({
    method: 'sendMessage',
    chat_id: message.chat.id,
    text,
    reply_markup: {
      keyboard: [[{ text: '📅 Rejalashtirgichni ochish', web_app: { url: origin + '/?telegram=1' } }], [{ text: 'Yordam' }]],
      resize_keyboard: true,
      input_field_placeholder: '/add Vazifa nomi',
    },
  })
  const text = message.text.trim()
  const [command, ...words] = text.split(/\s+/)
  const content = words.join(' ')
  const guide = [
    '📅 Rejalashtirgichni ochish tugmasi orqali TODO hisobingizga kiring.',
    'Chatdan tez qo‘shish uchun Profil → Telegram’ni bog‘lash tugmasidan foydalaning.',
    '',
    '/add Kitob o‘qish — bugungi vazifa',
    '/add 2026-12-25 Kitob o‘qish — sana bilan',
  ].join('\n')
  try {
    if (command === '/start' && /^[A-Za-z0-9_-]{32}$/.test(content)) {
      const [result] = await db`select public.consume_telegram_link(${digest(content)}, ${message.from.id}) as linked`
      return say(result.linked ? 'Hisobingiz bog‘landi. Kalendarni oching yoki /add orqali vazifa qo‘shing.' : 'Havola yaroqsiz yoki hisob band. Saytdagi profilni tekshiring.')
    }
    if (command !== '/add') return say(guide)
    const optionalDate = /^\d{4}-\d{2}-\d{2}$/.test(words[0] ?? '') ? words.shift() : undefined
    const title = words.join(' ').trim()
    const date = z.iso.date().safeParse(optionalDate ?? today())
    if (!title || title.length > 300 || !date.success) return say(guide)

    const [result] = await db`select public.create_telegram_task(${message.from.id}, ${update_id}, ${title}, ${date.data}) as saved`
    return say(result.saved ? 'Vazifa qo‘shildi: ' + title : guide)
  } catch {
    return NextResponse.json({}, { status: 503 })
  }
}
