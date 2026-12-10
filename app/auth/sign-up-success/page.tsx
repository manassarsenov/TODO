'use client'
import { useLanguage } from '@/components/language'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import Link from 'next/link'
import { CheckCircle2 } from 'lucide-react'

export default function SignUpSuccess() {
  const { lang, tr } = useLanguage()
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10 bg-gradient-to-br from-emerald-50 to-stone-50">
      <div className="w-full max-w-sm">
        <Card className="border-0 shadow-lg">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <CheckCircle2 className="w-12 h-12 text-green-600" />
            </div>
            <CardTitle className="text-2xl">{tr("Hisob yaratildi!", "Account Created!", "Аккаунт создан!")}</CardTitle>
            <CardDescription className="text-base mt-2">
              {tr("Kirishdan avval elektron pochtangizni tekshiring.", "Please check your email to confirm your account before logging in.", "Перед входом проверьте почту и подтвердите аккаунт.")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600 text-center mb-6">
              {tr("Xatdagi havolani bosib hisobingizni tasdiqlang.", "We've sent you a confirmation email. Click the link in the email to verify your account.", "Перейдите по ссылке в письме, чтобы подтвердить аккаунт.")}
            </p>
            <Link href="/" className="block">
              <Button className="w-full bg-teal-800 hover:bg-teal-900">
                {tr("Kirishga qaytish", "Return to Login", "Вернуться ко входу")}
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
