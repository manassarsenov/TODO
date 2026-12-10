import { redirect } from 'next/navigation'
import LoginForm from '@/components/login-form'
import { createClient } from '@/lib/supabase/server'

export default async function Home() {
  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (user) redirect('/dashboard')
  }
  return <LoginForm />
}
