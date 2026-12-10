'use client'

import { useActionState } from 'react'
import { useLanguage } from '@/components/language'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { setNewPassword } from './actions'

export default function PasswordEditor() {
  const { tr } = useLanguage()
  const [error, submit, busy] = useActionState(setNewPassword, null)
  const errors = {
    invalid: tr('Tiklash havolasini qayta so‘rang.', 'Request a new reset link.', 'Запросите новую ссылку.'),
    mismatch: tr('Parollar mos kelishi va 8–72 bayt oralig‘ida bo‘lishi kerak.', 'Passwords must match and be 8–72 bytes long.', 'Пароли должны совпадать и иметь длину 8–72 байта.'),
    failed: tr('Parol yangilanmadi. Qayta urinib ko‘ring.', 'Could not update password. Try again.', 'Не удалось изменить пароль. Попробуйте ещё раз.'),
  }
  return (
    <form action={submit} className="grid gap-3">
      <label htmlFor="reset-password">{tr('Yangi parol', 'New password', 'Новый пароль')}</label>
      <Input id="reset-password" name="password" type="password" autoComplete="new-password" required minLength={8} />
      <label htmlFor="reset-confirm">{tr('Parolni takrorlang', 'Confirm password', 'Повторите пароль')}</label>
      <Input id="reset-confirm" name="confirm" type="password" autoComplete="new-password" required minLength={8} />
      {error && <p role="alert">{errors[error]}</p>}
      <Button disabled={busy}>{tr('Parolni saqlash', 'Save password', 'Сохранить пароль')}</Button>
    </form>
  )
}
