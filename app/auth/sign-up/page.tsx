'use client'
import { useLanguage } from '@/components/language'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'

export default function SignUpPage() {
  const { lang, tr } = useLanguage()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [supabaseReady, setSupabaseReady] = useState(false)
  const router = useRouter()

  useEffect(() => {
    // Check if Supabase is configured
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    setSupabaseReady(!!url && !!key)
  }, [])

  const handleSignUp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)

    if (password !== confirmPassword) {
      setError(tr("Parollar mos kelmadi", "Passwords do not match", "Пароли не совпадают"))
      return
    }

    if (password.length < 6) {
      setError(tr("Parol kamida 6 belgidan iborat bo‘lsin", "Password must be at least 6 characters", "Пароль должен содержать не менее 6 символов"))
      return
    }

    if (new TextEncoder().encode(password).length > 72) {
      setError(tr('Parol 72 baytdan oshmasligi kerak.', 'Password must be at most 72 bytes.', 'Пароль должен занимать не более 72 байт.'))
      return
    }

    if (!supabaseReady) {
      setError(tr("Xizmat vaqtincha sozlanmagan", "Supabase is not configured. Please check environment variables.", "Сервис временно не настроен"))
      return
    }

    setIsLoading(true)

    try {
      // Dynamic import to avoid issues during build
      const { createClient } = await import('@/lib/supabase/client')
      const supabase = createClient()

      const { error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo:
            `${window.location.origin}/auth/callback`,
        },
      })

      if (signUpError) {
        setError(signUpError.status === 429
          ? tr('Tasdiqlash xatlari limiti tugadi. Keyinroq urinib ko‘ring.', 'Email sending limit reached. Try again later.', 'Достигнут лимит отправки писем. Попробуйте позже.')
          : signUpError.message)
        setIsLoading(false)
        return
      }

      router.push('/auth/sign-up-success')
    } catch (err) {
      const message = err instanceof Error ? err.message : tr("Xatolik yuz berdi", "An error occurred", "Произошла ошибка")
      setError(message)
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 to-stone-100 p-4">
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="space-y-2">
          <CardTitle className="text-3xl font-bold text-center">{tr("Hisob yaratish", "Create Account", "Создать аккаунт")}</CardTitle>
          <CardDescription className="text-center">{tr("Rejalashtirishni boshlang", "Join our todo app today", "Начните планировать неделю")}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSignUp} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium">{tr("Email", "Email", "Электронная почта")}</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={isLoading}
                className="w-full"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-medium">{tr("Parol", "Password", "Пароль")}</Label>
              <Input
                id="password"
                type="password"
                autoComplete="new-password"
                placeholder={tr("Kamida 6 ta belgi", "At least 6 characters", "Не менее 6 символов")}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={isLoading}
                className="w-full"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirm-password" className="text-sm font-medium">{tr("Parolni takrorlang", "Confirm Password", "Подтвердите пароль")}</Label>
              <Input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                placeholder={tr("Parolni qayta kiriting", "Confirm your password", "Введите пароль ещё раз")}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                disabled={isLoading}
                className="w-full"
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                {error}
              </div>
            )}

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-teal-800 hover:bg-teal-900 text-white font-semibold py-2 rounded-lg transition"
            >
              {isLoading ? tr("Hisob yaratilmoqda…", "Creating account...", "Создаём аккаунт…") : tr("Ro‘yxatdan o‘tish", "Sign up", "Зарегистрироваться")}
            </Button>

            <div className="text-center text-sm text-gray-600">
              {tr("Hisobingiz bormi?", "Already have an account?", "Уже есть аккаунт?")}{' '}
              <Link href="/" className="font-semibold text-teal-800 hover:text-teal-900">
                {tr("Kirish", "Sign in", "Войти")}
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
