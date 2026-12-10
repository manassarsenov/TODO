export const locales = ['uz','en','ru'] as const
export type Locale = typeof locales[number]
export function localeOf(value?: string | null): Locale {
  return value === 'en' || value === 'ru' ? value : 'uz'
}
export const origin = process.env.NEXT_PUBLIC_SITE_URL || 'https://mycalendartodo.vercel.app'
export const homeUrl = (lang: Locale) => origin + '/?lang=' + lang
export const titles = {uz:'Haftalik reja', en:'Weekly planner', ru:'План на неделю'}
export const descriptions = {
  uz:'Haftalik ishlaringizni rejalashtiring. Kun tanlang, vazifa qo‘shing va bajarilgan ishlarni telefon yoki kompyuterda belgilang.',
  en:'Plan your week. Choose a day, add tasks and track what you have completed on your phone or desktop.',
  ru:'Планируйте неделю. Выбирайте день, добавляйте задачи и отмечайте выполненное с телефона или компьютера.'
}
