import type { MetadataRoute } from 'next'
import { origin, locales, homeUrl } from '@/lib/locale'
export default function sitemap():MetadataRoute.Sitemap {
  const languages = Object.fromEntries(locales.map(l=>[l,homeUrl(l)]))
  return locales.map(l=>({url:homeUrl(l),alternates:{languages:{...languages,'x-default':origin+'/'}}}))
}
