'use client'
import { createContext, useContext } from 'react'
import { Globe2 } from 'lucide-react'
import { locales, type Locale } from '@/lib/locale'
const Language = createContext<Locale>('uz')
export function useLanguage() {
  const lang = useContext(Language)
  return {lang, tr: (uz: string, en: string, ru: string) => ({uz,en,ru})[lang]}
}
export function LanguageProvider({lang,children}:{lang:Locale;children:React.ReactNode}) {
  return <Language.Provider value={lang}><div className="language-bar"><Globe2 size={16}/><nav aria-label="Language">{locales.map(l=><a key={l} lang={l} href={'?lang='+l} aria-current={l===lang?'true':undefined}>{({uz:'O‘zbekcha',en:'English',ru:'Русский'})[l]}</a>)}</nav></div>{children}</Language.Provider>
}
