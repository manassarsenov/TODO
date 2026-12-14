import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { localeOf, titles, descriptions, homeUrl, locales, origin } from '@/lib/locale'
async function language() { return localeOf((await cookies()).get('language')?.value) }
export async function generateMetadata(): Promise<Metadata> {
  const lang = await language()
  const title = titles[lang] + ' | TODO'
  const description = descriptions[lang]
  const image = origin + '/todo-preview.png'
  return {
    robots: { index: true, follow: true },
    title,
    description,
    alternates: { canonical: homeUrl(lang), languages: { ...Object.fromEntries(locales.map(l => [l, homeUrl(l)])), 'x-default': origin + '/' } },
    openGraph: {
      type: 'website', url: homeUrl(lang), siteName: 'TODO', title, description,
      images: [{ url: image, width: 1200, height: 630, alt: 'TODO calendar' }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  }
}
import { redirect } from 'next/navigation'
import LoginForm from '@/components/login-form'
import { createClient } from '@/lib/supabase/server'

export default async function Home({ searchParams }: { searchParams: Promise<{ telegram?: string }> }) {
  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (user) redirect((await searchParams).telegram === '1' ? '/dashboard?telegram=1' : '/dashboard')
  }
  return <LoginForm />
}
