'use client'
import Link from 'next/link'
import { useLanguage } from '@/components/language'
export default function AuthError() {
  const {tr} = useLanguage()
  return <main className="mx-auto max-w-md p-8"><h1 className="mb-4 text-2xl font-bold">{tr('Kirish amalga oshmadi','Sign-in failed','Не удалось войти')}</h1><p>{tr('Havola eskirgan bo‘lishi mumkin. Qayta urinib ko‘ring.','Your link may have expired. Please try again.','Возможно, срок действия ссылки истёк. Попробуйте ещё раз.')}</p><Link className="mt-5 inline-block underline" href="/">{tr('Kirishga qaytish','Return to login','Вернуться ко входу')}</Link></main>
}
