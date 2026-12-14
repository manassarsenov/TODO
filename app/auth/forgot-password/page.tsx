'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useLanguage } from '@/components/language'
import { isAuthError } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

export default function ForgotPassword() {
  const { tr } = useLanguage()
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'limited' | 'error'>('idle')

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const email = String(new FormData(event.currentTarget).get('email')).trim()
    setStatus('sending')
    try {
      const { error } = await createClient().auth.resetPasswordForEmail(email, {
        redirectTo: new URL('/auth/recover', location.origin).href,
      })
      if (error) throw error
      setStatus('sent')
    } catch (error) {
      setStatus(isAuthError(error) && error.status === 429 ? 'limited' : 'error')
    }
  }

  return (
    <main className="mx-auto max-w-md space-y-5 p-6 pt-14 text-teal-950">
      <h1 className="text-2xl font-bold">{tr('Parolni tiklash', 'Reset password', 'Восстановить пароль')}</h1>
      <form className="grid gap-3" onSubmit={send}>
        <label htmlFor="reset-email">{tr('Email manzili', 'Email address', 'Адрес электронной почты')}</label>
        <Input id="reset-email" name="email" type="email" autoComplete="email" required />
        <Button disabled={status === 'sending'}>{tr('Tiklash havolasini yuborish', 'Send reset link', 'Отправить ссылку')}</Button>
      </form>
      {status === 'sent' && <p role="status">{tr('Agar bu email ro‘yxatdan o‘tgan bo‘lsa, tiklash havolasi yuboriladi.', 'If an account uses this address, a reset link will be sent.', 'Если аккаунт с этой почтой существует, мы отправим ссылку.')}</p>}
      {status === 'limited' && <p role="alert">{tr('Tiklash xatlari limiti tugadi. Keyinroq urinib ko‘ring.', 'Email sending limit reached. Try again later.', 'Достигнут лимит отправки писем. Попробуйте позже.')}</p>}
      {status === 'error' && <p role="alert">{tr('Xat yuborilmadi. Keyinroq qayta urinib ko‘ring.', 'Could not send the email. Try again later.', 'Не удалось отправить письмо. Попробуйте позже.')}</p>}
      <Link className="underline" href="/">{tr('Kirishga qaytish', 'Back to sign in', 'Вернуться ко входу')}</Link>
    </main>
  )
}
