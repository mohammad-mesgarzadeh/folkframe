import { useLayoutEffect, useState } from 'react'
import { chapters } from './exhibition'
import { getCopy, languages, type Locale } from './locales'

export type Copy = ReturnType<typeof getCopy>
export function direction(locale: Locale): 'ltr' | 'rtl' {
  return locale === 'fa' || locale === 'ar' ? 'rtl' : 'ltr'
}
export function localeFromUrl(search: string): Locale {
  const requested = new URLSearchParams(search).get('lang') ?? ''
  return Object.hasOwn(languages, requested) ? requested as Locale : 'en'
}

export function useLocale() {
  const [locale, setLocale] = useState(() => localeFromUrl(location.search))
  const [anchor, setAnchor] = useState<{ id: string; offset: number } | null>(null)
  const copy = getCopy(locale)
  const dir = direction(locale)
  useLayoutEffect(() => {
    document.documentElement.lang = locale
    document.documentElement.dir = dir
    document.title = `FolkFrame — ${copy.tagline}`
    if (anchor) {
      const scene = document.getElementById(anchor.id)
      if (scene) scrollBy({ top: scene.getBoundingClientRect().top + Math.min(anchor.offset, scene.offsetHeight - 1), behavior: 'instant' })
    }
  }, [locale, dir, copy, anchor])

  const change = (next: Locale) => {
    if (next === locale) return
    const current = chapters.map(id => document.getElementById(id)).filter(el => el && el.getBoundingClientRect().top <= 110).at(-1)
    const footer = document.querySelector('footer')
    if (!footer || footer.getBoundingClientRect().top > innerHeight / 2) {
      if (current) setAnchor({ id: current.id, offset: -current.getBoundingClientRect().top })
    } else setAnchor(null)
    const url = new URL(location.href)
    url.searchParams.set('lang', next)
    history.replaceState(null, '', url)
    setLocale(next)
  }
  return { locale, copy, dir, change }
}
