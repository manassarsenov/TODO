'use client'

import { useEffect, useState } from 'react'
import Script from 'next/script'
import { useLanguage } from '@/components/language'

type TelegramWindow = Window & {
  Telegram?: { WebApp?: { ready(): void; expand(): void; platform?: string } }
}

export function TelegramApp() {
  const [launch, setLaunch] = useState(false)
  const [embedded, setEmbedded] = useState(false)
  const { tr } = useLanguage()

  useEffect(() => {
    if (new URLSearchParams(location.search).get('telegram') !== '1') return
    setLaunch(true)
    setEmbedded(window.self !== window.top)
  }, [])

  if (!launch) return null

  return (
    <>
      <Script
        src="https://telegram.org/js/telegram-web-app.js"
        strategy="afterInteractive"
        onReady={() => {
          const app = (window as TelegramWindow).Telegram?.WebApp
          if (!app?.platform || app.platform === 'unknown') return
          app.ready()
          app.expand()
        }}
      />
      {embedded && (
        <div className="bg-teal-50 px-4 py-2 text-center text-sm text-teal-950">
          <a className="underline" href="/" target="_blank" rel="noopener noreferrer">
            {tr('Kirishda muammo bormi? Brauzerda ochish', 'Trouble signing in? Open in browser', 'Проблемы со входом? Открыть в браузере')}
          </a>
        </div>
      )}
    </>
  )
}
