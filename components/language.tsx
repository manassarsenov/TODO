'use client'

import { createContext, useContext } from 'react'
import { Globe2 } from 'lucide-react'
import { usePathname } from 'next/navigation'
import { locales, type Locale } from '@/lib/locale'

const Language = createContext<Locale>('uz')
const languageNames = { uz: 'O‘zbekcha', en: 'English', ru: 'Русский' }

export function useLanguage() {
  const lang = useContext(Language)
  return { lang, tr: (uz: string, en: string, ru: string) => ({ uz, en, ru })[lang] }
}

export function LanguagePicker() {
  const { lang, tr } = useLanguage()
  return (
    <nav className="language-picker" aria-label={tr('Til', 'Language', 'Язык')}>
      <Globe2 size={16} aria-hidden="true" />
      {locales.map(locale => (
        <a
          key={locale}
          lang={locale}
          href={'?lang=' + locale}
          aria-label={languageNames[locale]}
          aria-current={locale === lang ? 'true' : undefined}
        >
          <span className="language-name" aria-hidden="true">{languageNames[locale]}</span>
          <span className="language-code" aria-hidden="true">{locale.toUpperCase()}</span>
        </a>
      ))}
    </nav>
  )
}

export function LanguageProvider({ lang, children }: { lang: Locale; children: React.ReactNode }) {
  const pathname = usePathname()
  return (
    <Language.Provider value={lang}>
      {pathname !== '/dashboard' && (
        <div className="language-bar"><LanguagePicker /></div>
      )}
      {children}
    </Language.Provider>
  )
}
