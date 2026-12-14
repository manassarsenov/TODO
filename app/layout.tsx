import { cookies } from 'next/headers'
import { localeOf } from '@/lib/locale'
import { LanguageProvider } from '@/components/language'
import { TelegramApp } from '@/components/telegram-app'
import type { Metadata } from 'next'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'


export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: 'TODO',
  description: 'A beautiful todo app with calendar view and notifications',
  icons: { icon: '/todo-calendar.png', apple: '/todo-calendar.png' },
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const lang = localeOf((await cookies()).get('language')?.value)
  return (
    <html lang={lang} className="scroll-smooth">
      <body className="font-sans antialiased bg-white">
        <LanguageProvider lang={lang}>
          <TelegramApp />
          {children}
        </LanguageProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
