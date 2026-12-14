'use client'
import { useLanguage } from '@/components/language'

import { useState, useEffect } from 'react'
import { User } from '@supabase/supabase-js'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import Integrations from '@/components/integrations'

export default function ProfilePage() {
  const { lang, tr } = useLanguage()
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [isChangingPassword, setIsChangingPassword] = useState(false)

  useEffect(() => {
    const getUser = async () => {
      try {
        const supabase = createClient()
        const { data: { user } } = await supabase.auth.getUser()
        if (user) {
          setUser(user)
        } else {
          router.push('/')
        }
      } catch (err) {
        console.error('Error fetching user:', err)
        router.push('/')
      }
    }

    getUser()
  }, [router])

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError(tr("Barcha maydonlarni to‘ldiring", "All fields are required", "Заполните все поля"))
      return
    }

    if (newPassword !== confirmPassword) {
      setError(tr("Yangi parollar mos kelmadi", "New passwords do not match", "Новые пароли не совпадают"))
      return
    }

    if (newPassword.length < 6) {
      setError(tr("Parol kamida 6 belgidan iborat bo‘lsin", "Password must be at least 6 characters", "Пароль должен содержать не менее 6 символов"))
      return
    }

    if (new TextEncoder().encode(newPassword).length > 72) {
      setError(tr('Parol 72 baytdan oshmasligi kerak.', 'Password must be at most 72 bytes.', 'Пароль должен занимать не более 72 байт.'))
      return
    }

    if (currentPassword === newPassword) {
      setError(tr("Boshqa parol tanlang", "New password must be different from current password", "Новый пароль должен отличаться от текущего"))
      return
    }

    setLoading(true)

    try {
      const supabase = createClient()
      
      const { error: updateError } = await supabase.auth.updateUser({
        current_password: currentPassword,
        password: newPassword,
      })

      if (updateError) {
        setError(updateError.code === 'reauthentication_not_valid' || updateError.code === 'invalid_credentials' || /current password/i.test(updateError.message)
          ? tr('Joriy parol noto‘g‘ri.', 'Incorrect current password.', 'Неверный текущий пароль.')
          : updateError.message)
      } else {
        setSuccess(tr("Parol yangilandi", "Password changed successfully!", "Пароль изменён"))
        setCurrentPassword('')
        setNewPassword('')
        setConfirmPassword('')
        setIsChangingPassword(false)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : tr("Xatolik yuz berdi", "An error occurred", "Произошла ошибка"))
    } finally {
      setLoading(false)
    }
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-500">{tr("Yuklanmoqda…", "Loading…", "Загрузка…")}</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-teal-800 to-emerald-800 border-b border-teal-900 shadow-lg">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4 md:py-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm" className="text-white hover:bg-teal-900">
                <ArrowLeft className="w-4 h-4 mr-2" />
                {tr("Ortga", "Back", "Назад")}
              </Button>
            </Link>
            <h1 className="text-2xl md:text-3xl font-bold text-white">{tr("Profil", "Profile", "Профиль")}</h1>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid gap-6">
          {/* Account Information */}
          <Card className="shadow-lg border border-gray-100">
            <CardHeader>
              <CardTitle className="text-xl md:text-2xl">{tr("Hisob ma’lumotlari", "Account Information", "Данные аккаунта")}</CardTitle>
              <CardDescription>{tr("Hisobingiz haqida", "Your account details", "Сведения о вашем аккаунте")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-sm font-medium">{tr("Email", "Email", "Электронная почта")}</Label>
                <div className="mt-1 p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <p className="text-gray-900">{user.email}</p>
                </div>
              </div>
              <div>
                <Label className="text-sm font-medium">{tr("Hisob ochilgan sana", "Account Created", "Дата регистрации")}</Label>
                <div className="mt-1 p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <p className="text-gray-900">
                    {new Date(user.created_at).toLocaleDateString(lang, {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Integrations />

          {/* Change Password */}
          <Card className="shadow-lg border border-gray-100">
            <CardHeader>
              <CardTitle className="text-xl md:text-2xl">{tr("Xavfsizlik", "Security", "Безопасность")}</CardTitle>
              <CardDescription>{tr("Parol sozlamalari", "Manage your password", "Управление паролем")}</CardDescription>
            </CardHeader>
            <CardContent>
              {success && (
                <p role="status" className="mb-4 rounded bg-green-50 px-4 py-3 text-green-800">{success}</p>
              )}
              {!isChangingPassword ? (
                <Button
                  onClick={() => { setSuccess(null); setIsChangingPassword(true) }}
                  className="w-full bg-teal-800 hover:bg-teal-900 text-white font-semibold py-2"
                >
                  {tr("Parolni almashtirish", "Change Password", "Сменить пароль")}
                </Button>
              ) : (
                <form onSubmit={handleChangePassword} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="current-password" className="text-sm font-medium">
                      {tr("Joriy parol", "Current Password", "Текущий пароль")}
                    </Label>
                    <Input
                      id="current-password"
                      type="password"
                      autoComplete="current-password"
                      placeholder={tr("Joriy parolni kiriting", "Enter current password", "Введите текущий пароль")}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      disabled={loading}
                      className="border-gray-300"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="new-password" className="text-sm font-medium">
                      {tr("Yangi parol", "New Password", "Новый пароль")}
                    </Label>
                    <Input
                      id="new-password"
                      type="password"
                      autoComplete="new-password"
                      placeholder={tr("Yangi parol (kamida 6 belgi)", "Enter new password (min. 6 characters)", "Новый пароль (от 6 символов)")}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      disabled={loading}
                      className="border-gray-300"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirm-password" className="text-sm font-medium">
                      {tr("Yangi parolni takrorlang", "Confirm New Password", "Подтвердите новый пароль")}
                    </Label>
                    <Input
                      id="confirm-password"
                      type="password"
                      autoComplete="new-password"
                      placeholder={tr("Yangi parolni qayta kiriting", "Confirm new password", "Повторите новый пароль")}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      disabled={loading}
                      className="border-gray-300"
                    />
                  </div>

                  {error && (
                    <div role="alert" className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                      {error}
                    </div>
                  )}

                  <div className="flex gap-2 pt-2">
                    <Button
                      type="submit"
                      disabled={loading}
                      className="flex-1 bg-teal-800 hover:bg-teal-900 text-white font-semibold"
                    >
                      {loading ? tr("Yangilanmoqda…", "Updating...", "Обновление…") : tr("Parolni yangilash", "Update Password", "Обновить пароль")}
                    </Button>
                    <Button
                      type="button"
                      onClick={() => {
                        setIsChangingPassword(false)
                        setCurrentPassword('')
                        setNewPassword('')
                        setConfirmPassword('')
                        setError(null)
                        setSuccess(null)
                      }}
                      variant="outline"
                      className="flex-1"
                      disabled={loading}
                    >
                      {tr("Bekor qilish", "Cancel", "Отмена")}
                    </Button>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
