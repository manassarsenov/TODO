'use client'
import { descriptions } from '@/lib/locale'
import { useLanguage } from '@/components/language'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Eye, EyeOff } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'

export default function LoginPage() {
  const { lang, tr } = useLanguage()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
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

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setShowPassword(false)
    setIsLoading(true)
    setError(null)

    try {
      if (!supabaseReady) {
        setError(tr("Xizmat vaqtincha sozlanmagan", "Supabase is not configured. Please check environment variables.", "Сервис временно не настроен"))
        setIsLoading(false)
        return
      }

      // Dynamic import to avoid issues during build
      const { createClient } = await import('@/lib/supabase/client')
      const supabase = createClient()

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      
      if (signInError) {
        setError(signInError.code === 'invalid_credentials'
          ? tr('Email yoki parol noto‘g‘ri.', 'Incorrect email or password.', 'Неверная почта или пароль.')
          : signInError.code === 'email_not_confirmed'
          ? tr('Email manzilingizni tasdiqlang.', 'Please confirm your email.', 'Подтвердите адрес почты.')
          : tr('Kirish amalga oshmadi. Qayta urinib ko‘ring.', 'Could not sign in. Please try again.', 'Не удалось войти. Попробуйте ещё раз.'))
        setIsLoading(false)
        return
      }

      router.push('/dashboard')
    } catch (err) {
      const message = err instanceof Error ? err.message : tr("Xatolik yuz berdi", "An error occurred", "Произошла ошибка")
      setError(message)
      setIsLoading(false)
    }
  }

  return (
    <div className="entry">
      <section className="intro"><img src="/todo-calendar.png" width="52" height="52" alt=""/><h1>{tr("Haftalik reja","Weekly planner","План на неделю")}</h1><p>{descriptions[lang]}</p></section>
      <Card className="w-full max-w-md rounded-3xl border-0 bg-[#fffdf8] p-2 shadow-sm">
        <CardHeader className="space-y-2">
          <CardTitle className="text-3xl font-bold text-center">{tr("Kirish","Sign in","Вход")}</CardTitle>
          <CardDescription className="text-center">{tr("Rejangizni ochish uchun tizimga kiring", "Sign in to open your planner", "Войдите, чтобы открыть план")}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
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
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={isLoading}
                  className="h-11 w-full pe-12"
                />
                <button
                  type="button"
                  aria-controls="password"
                  aria-label={showPassword
                    ? tr('Parolni yashirish', 'Hide password', 'Скрыть пароль')
                    : tr('Parolni ko‘rsatish', 'Show password', 'Показать пароль')}
                  onClick={() => setShowPassword(visible => !visible)}
                  className="absolute inset-y-0 end-0 grid w-11 cursor-pointer place-items-center rounded-md text-teal-800 hover:bg-teal-50 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teal-700"
                >
                  {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                </button>
              </div>
            </div>

            <Link href="/auth/forgot-password" className="block text-right text-sm text-teal-800 underline">
              {tr('Parolni unutdingizmi?', 'Forgot your password?', 'Забыли пароль?')}
            </Link>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                {error}
              </div>
            )}

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-amber-300 hover:bg-amber-400 text-teal-950 font-semibold py-2 rounded-lg transition"
            >
              {isLoading ? tr("Kirilmoqda…", "Signing in…", "Вход…") : tr("Kirish", "Sign in", "Войти")}
            </Button>

            <div className="text-center text-sm text-gray-600">
              {tr("Hisobingiz yo‘qmi?", "New here?", "Нет аккаунта?")}{' '}
              <Link href="/auth/sign-up" className="font-semibold text-teal-800 hover:text-teal-950">
                {tr("Ro‘yxatdan o‘tish", "Sign up", "Зарегистрироваться")}
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
