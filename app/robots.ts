import type { MetadataRoute } from 'next'
import { origin } from '@/lib/locale'
export default function robots():MetadataRoute.Robots {
  return {rules:{userAgent:'*',allow:'/',disallow:['/api/','/dashboard','/profile','/auth/']},sitemap:origin+'/sitemap.xml'}
}
