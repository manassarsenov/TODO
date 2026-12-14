import { createClient } from '@supabase/supabase-js'
import { createHash } from 'node:crypto'

export const telegramBot = 'mycalendartodobot'
export const digest = (code: string) => createHash('sha256').update(code).digest('hex')

export function telegramDatabase() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  if (!url || !key || !process.env.TELEGRAM_WEBHOOK_SECRET) return null
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
}
