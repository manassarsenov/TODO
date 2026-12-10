'use client'

import { createContext, useContext } from 'react'
import { ChevronDown, Globe2 } from 'lucide-react'
import { usePathname } from 'next/navigation'
import { locales, type Locale } from '@/lib/locale'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

const Language = createContext<Locale>('uz')
const languageNames = { uz: 'O‘zbekcha', en: 'English', ru: 'Русский' }

export function useLanguage() {
  const lang = useContext(Language)
  return { lang, tr: (uz: string, en: string, ru: string) => ({ uz, en, ru })[lang] }
}

export function LanguagePicker() {
  const { lang, tr } = useLanguage()
  const label = tr('Til', 'Language', 'Язык')

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" className="language-picker" aria-label={label + ', ' + languageNames[lang]}>
          <Globe2 size={16} aria-hidden="true" />
          <span className="language-name" lang={lang}>{languageNames[lang]}</span>
          <span className="language-code" aria-hidden="true">{lang.toUpperCase()}</span>
          <ChevronDown size={14} aria-hidden="true" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="language-options" align="end" sideOffset={8} collisionPadding={12}>
        <DropdownMenuRadioGroup
          aria-label={label}
          value={lang}
          onValueChange={locale => {
            const search = new URLSearchParams(window.location.search)
            search.set('lang', locale)
            window.location.search = search.toString()
          }}
        >
          {locales.map(locale => (
            <DropdownMenuRadioItem key={locale} lang={locale} value={locale}>
              {languageNames[locale]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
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
