'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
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
    setIsLoading(true)
    setError(null)

    try {
      if (!supabaseReady) {
        setError('Supabase is not configured. Please check environment variables.')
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
        setError(signInError.message)
        setIsLoading(false)
        return
      }

      router.push('/dashboard')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An error occurred'
      setError(message)
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#cbf3e7] p-4">
      <Card className="w-full max-w-md rounded-3xl border-0 bg-[#fffdf8] p-2 shadow-sm">
        <CardHeader className="space-y-2">
          <CardTitle className="text-3xl font-bold text-center">Haftalik reja</CardTitle>
          <CardDescription className="text-center">Rejangizni ochish uchun tizimga kiring</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium">Email</Label>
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
              <Label htmlFor="password" className="text-sm font-medium">Parol</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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
              className="w-full bg-amber-300 hover:bg-amber-400 text-teal-950 font-semibold py-2 rounded-lg transition"
            >
              {isLoading ? 'Kirilmoqda�' : 'Kirish'}
            </Button>

            <div className="text-center text-sm text-gray-600">
              Hisobingiz yo�qmi?{' '}
              <Link href="/auth/sign-up" className="font-semibold text-teal-800 hover:text-teal-950">
                Ro�yxatdan o�tish
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
