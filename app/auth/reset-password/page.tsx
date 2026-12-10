import { cookies } from 'next/headers'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { localeOf } from '@/lib/locale'
import { hasRecoverySession, openRecovery } from './actions'
import PasswordEditor from './password-editor'

export default async function ResetPassword({ searchParams }: { searchParams: Promise<{ token_hash?: string; invalid?: string }> }) {
  const { token_hash, invalid } = await searchParams
  const lang = localeOf((await cookies()).get('language')?.value)
  const tr = (uz: string, en: string, ru: string) => ({ uz, en, ru })[lang]

  return (
    <main className="mx-auto max-w-md space-y-5 p-6 pt-14 text-teal-950">
      <h1 className="text-2xl font-bold">{tr('Yangi parol', 'New password', 'Новый пароль')}</h1>
      {token_hash && typeof token_hash === 'string' ? (
        <form action={openRecovery}>
          <input type="hidden" name="token_hash" value={token_hash} />
          <Button>{tr('Tiklashni davom ettirish', 'Continue password reset', 'Продолжить восстановление')}</Button>
        </form>
      ) : !invalid && await hasRecoverySession() ? (
        <PasswordEditor />
      ) : (
        <p>{tr('Havola eskirgan yoki yaroqsiz.', 'This reset link is invalid or expired.', 'Ссылка недействительна или устарела.')}</p>
      )}
      <Link href="/auth/forgot-password" className="underline">{tr('Yangi havola olish', 'Request another link', 'Запросить новую ссылку')}</Link>
    </main>
  )
}
