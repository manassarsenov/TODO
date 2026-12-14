'use client'

import { useEffect, useState } from 'react'
import { CalendarDays, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useLanguage } from '@/components/language'

export default function Integrations() {
  const { tr } = useLanguage()
  const [calendar, setCalendar] = useState<string | null>(null)
  const [telegram, setTelegram] = useState<{ enabled: boolean; linked: boolean } | null>(null)
  const [link, setLink] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)

  useEffect(() => {
    setCalendar(new URLSearchParams(location.search).get('calendar'))
    fetch('/api/integrations/telegram').then(async response => {
      if (!response.ok) throw Error()
      setTelegram(await response.json())
    }).catch(() => setError(true))
  }, [])

  async function updateTelegram(action: 'link' | 'unlink') {
    setBusy(true)
    setError(false)
    setLink('')
    try {
      const response = await fetch('/api/integrations/telegram', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action }),
      })
      if (!response.ok) throw Error()
      if (action === 'unlink') setTelegram({ enabled: true, linked: false })
      else setLink((await response.json()).url)
    } catch {
      setError(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card>
      <CardHeader><CardTitle>{tr('Ulanishlar', 'Integrations', 'Интеграции')}</CardTitle></CardHeader>
      <CardContent className="grid gap-6 sm:grid-cols-2">
        <section className="space-y-3">
          <h2 className="flex items-center gap-2 font-semibold"><CalendarDays size={17} /> Google Calendar</h2>
          <p className="text-sm text-gray-600">{tr('Sanasi bor vazifalarni Google Calendar’ga yuboring.', 'Sync dated tasks to Google Calendar.', 'Перенесите задачи с датами в Google Calendar.')}</p>
          <Button asChild variant="outline"><a href="/api/integrations/google">{tr('Sinxronlash', 'Sync tasks', 'Синхронизировать')}</a></Button>
          {calendar === 'synced' && <p role="status" className="text-sm">{tr('Taqvim yangilandi.', 'Calendar updated.', 'Календарь обновлён.')}</p>}
          {calendar === 'unavailable' && <p role="status" className="text-sm">{tr('Google ulanishi hali sozlanmagan.', 'Google connection is not configured yet.', 'Подключение к Google ещё не настроено.')}</p>}
          {calendar === 'failed' && <p role="alert" className="text-sm">{tr('Sinxronlash yakunlanmadi. Qayta urinib ko‘ring.', 'Sync incomplete. Please try again.', 'Синхронизация не завершена. Повторите попытку.')}</p>}
        </section>
        <section className="space-y-3">
          <h2 className="flex items-center gap-2 font-semibold"><Send size={17} /> Telegram</h2>
          <p className="text-sm text-gray-600">{tr('Botda /add orqali vazifa qo‘shing.', 'Add tasks in the bot with /add.', 'Добавляйте задачи командой /add в боте.')}</p>
          {telegram?.enabled ? (
            <>
              <Button variant="outline" disabled={busy} onClick={() => updateTelegram(telegram.linked ? 'unlink' : 'link')}>
                {telegram.linked ? tr('Uzish', 'Disconnect', 'Отключить') : tr('Telegram’ni bog‘lash', 'Connect Telegram', 'Подключить Telegram')}
              </Button>
              {link && <p><a href={link} className="text-sm font-medium text-teal-900 underline" target="_blank" rel="noopener noreferrer">{tr('Botni ochib Start bosing', 'Open the bot and press Start', 'Откройте бота и нажмите Start')}</a></p>}
            </>
          ) : telegram && <p className="text-sm">{tr('Bot hali sozlanmagan.', 'Bot is not configured yet.', 'Бот ещё не настроен.')}</p>}
          {error && <p role="alert" className="text-sm">{tr('Ulanishni tekshirib bo‘lmadi.', 'Could not check Telegram connection.', 'Не удалось проверить подключение к Telegram.')}</p>}
        </section>
      </CardContent>
    </Card>
  )
}
