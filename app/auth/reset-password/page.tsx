import { cookies } from 'next/headers'
import Link from 'next/link'
import { localeOf } from '@/lib/locale'
import { hasRecoverySession } from './recovery-session'
import PasswordEditor from './password-editor'

export default async function ResetPassword({ searchParams }: { searchParams: Promise<{ invalid?: string }> }) {
  const { invalid } = await searchParams
  const lang = localeOf((await cookies()).get('language')?.value)
  const tr = (uz: string, en: string, ru: string) => ({ uz, en, ru })[lang]

  return (
    <main className="mx-auto max-w-md space-y-5 p-6 pt-14 text-teal-950">
      <h1 className="text-2xl font-bold">{tr('Yangi parol', 'New password', 'Новый пароль')}</h1>
      {!invalid && await hasRecoverySession() ? (
        <PasswordEditor />
      ) : (
        <p>{tr('Havola eskirgan yoki yaroqsiz. Uni so‘rov yuborgan brauzerda oching.', 'This link is invalid or expired. Open it in the browser where you requested it.', 'Ссылка недействительна или устарела. Откройте её в браузере, где запросили.')}</p>
      )}
      <Link href="/auth/forgot-password" className="underline">{tr('Yangi havola olish', 'Request another link', 'Запросить новую ссылку')}</Link>
    </main>
  )
}
