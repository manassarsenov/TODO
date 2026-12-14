import postgres from 'postgres'
import { createHash } from 'node:crypto'
import { supabaseCa } from './supabase-ca'

export const telegramBot = 'mycalendartodobot'
export const digest = (code: string) => createHash('sha256').update(code).digest('hex')

const url = process.env.TELEGRAM_DATABASE_URL
const database = url ? postgres(url, {
  max: 2, prepare: false, idle_timeout: 15, connect_timeout: 8, ssl: { ca: supabaseCa, rejectUnauthorized: true },
}) : null

export function telegramDatabase() {
  return process.env.TELEGRAM_WEBHOOK_SECRET ? database : null
}
