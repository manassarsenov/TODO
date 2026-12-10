import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { localeOf, titles, descriptions, homeUrl, locales, origin } from '@/lib/locale'
async function language() { return localeOf((await cookies()).get('language')?.value) }
export async function generateMetadata(): Promise<Metadata> {
  const lang = await language()
  return { robots: {index:true, follow:true}, title: titles[lang] + ' | TODO', description: descriptions[lang], alternates: {canonical:homeUrl(lang), languages:{...Object.fromEntries(locales.map(l=>[l,homeUrl(l)])), 'x-default':origin+'/'}} }
}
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
