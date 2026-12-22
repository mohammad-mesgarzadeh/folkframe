import { useRef, useState } from 'react'
import { channel, contact, nav } from '../exhibition'
import { direction, type Copy } from '../i18n'
import { languages, type Locale } from '../locales'
import { action, Brand, gutter, Icon, iconButton, label, Modal } from './Primitives'

type LocaleProps = { copy: Copy; locale: Locale; change: (l: Locale) => void }

function Language({ locale, copy, change, up = false }: LocaleProps & { up?: boolean }) {
  const ref = useRef<HTMLDetailsElement>(null)
  const dismiss = () => {
    if (!ref.current) return
    ref.current.open = false
    ref.current.querySelector('summary')?.focus({ preventScroll: true })
  }
  return <details ref={ref} className="group relative" onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open = false }} onKeyDown={e => { if (e.key === 'Escape' && ref.current?.open) { e.stopPropagation(); dismiss() } }}>
    <summary aria-label={`${copy.language}: ${languages[locale]}`} className="flex min-h-11 cursor-pointer list-none items-center gap-2 px-2 hover:text-accent [&::-webkit-details-marker]:hidden"><Icon name="globe" className="!size-4"/><bdi className={label}>{locale}</bdi><Icon name="chevron" className="!size-3.5 group-open:rotate-180"/></summary>
    <div className={`absolute z-50 grid w-[min(17rem,75vw)] grid-cols-2 border border-line bg-panel p-2 text-paper shadow-xl ${up ? 'bottom-full start-0' : 'top-full end-0'}`}>
      {(Object.keys(languages) as Locale[]).map(l => <button key={l} lang={l} dir={direction(l)} aria-pressed={l === locale} onClick={() => { dismiss(); change(l) }} className={`min-h-11 px-2 text-start font-sans text-sm hover:bg-white/10 ${l === locale ? 'bg-white/10 text-accent' : ''}`}>{languages[l]}</button>)}
    </div>
  </details>
}

export function Header({ active, ...locale }: LocaleProps & { active: string }) {
  const [open, setOpen] = useState(false)
  const menu = useRef<HTMLButtonElement>(null)
  return <header data-header className="fixed inset-x-0 top-0 z-50 border-b border-paper/20 bg-ink/35 transition-colors data-[solid]:border-line data-[solid]:bg-ink">
    <div className={`${gutter} flex min-h-[68px] items-center justify-between gap-2`}>
      <Brand/>
      <nav aria-label={locale.copy.navigation} className="hidden min-w-0 items-center justify-center gap-[1.7vw] lg:flex">
        {nav.map(id => <a key={id} href={`#${id}`} aria-current={active === id ? 'location' : undefined} className="inline-flex min-h-11 items-center gap-1.5 text-center text-sm font-semibold hover:text-accent aria-[current=location]:text-accent">{active === id && <span aria-hidden="true" className="size-1.5 shrink-0 bg-accent"/>}{locale.copy[id]}</a>)}
      </nav>
      <div className="flex shrink-0 items-center gap-2">
        <Language {...locale}/>
        <a href={channel} target="_blank" rel="noreferrer" className="hidden min-h-11 items-center gap-2 border border-paper/40 px-3 text-sm hover:border-accent hover:text-accent sm:inline-flex"><Icon name="plane" className="!size-4"/>Telegram</a>
        <button ref={menu} aria-label={locale.copy.navigation} aria-controls="mobile-navigation" aria-expanded={open} onClick={() => setOpen(!open)} className={`${iconButton} lg:hidden`}><Icon name={open ? 'close' : 'menu'}/></button>
      </div>
    </div>
    <nav hidden={!open} id="mobile-navigation" aria-label={locale.copy.navigation} onKeyDown={e => { if (e.key === 'Escape') { setOpen(false); menu.current?.focus() } }} className={`${gutter} max-h-[calc(100dvh-68px)] overflow-auto border-t border-line bg-ink py-3 lg:hidden`}>
      {nav.map(id => <a key={id} href={`#${id}`} aria-current={active === id ? 'location' : undefined} onClick={() => { setOpen(false); requestAnimationFrame(() => document.getElementById(id)?.focus({ preventScroll: true })) }} className="flex min-h-12 items-center justify-between gap-3 border-b border-line py-2 hover:text-accent">{locale.copy[id]}<Icon name="arrow" className="rtl:rotate-180"/></a>)}
      <a href={channel} target="_blank" rel="noreferrer" className="flex min-h-12 items-center gap-2 text-accent"><Icon name="plane"/>Telegram</a>
    </nav>
  </header>
}

export function Footer(locale: LocaleProps) {
  const { copy } = locale
  const [policy, setPolicy] = useState<'privacy' | 'terms' | null>(null)
  const close = () => setPolicy(null)
  return <footer className="border-t border-line bg-ink">
    <div className={`${gutter} py-9 md:py-12`}>
      <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_auto]">
        <div><Brand/><p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">{copy.tagline} {copy.edition}.</p></div>
        <nav aria-label={copy.navigation} className="flex flex-wrap content-start gap-x-5">{nav.map(id => <a key={id} href={`#${id}`} className="inline-flex min-h-11 items-center text-sm hover:text-accent">{copy[id]}</a>)}</nav>
        <div className="flex flex-wrap items-start gap-x-4"><Language {...locale} up/><a href={channel} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 text-sm hover:text-accent"><Icon name="plane"/>Telegram</a><a href={contact} target="_blank" rel="noreferrer" dir="ltr" className="inline-flex min-h-11 items-center text-sm text-accent hover:text-paper">@Peyman404</a></div>
      </div>
      <p aria-hidden="true" dir="ltr" className="mt-10 border-b border-line pb-3 text-center font-sans text-[clamp(2.8rem,15vw,17rem)] leading-[.75] font-bold tracking-[-.09em] text-[#383430] sm:mt-14">FolkFrame.</p>
      <div className="flex flex-wrap items-center justify-between gap-x-6 pt-3 text-sm text-muted"><p>© {new Date().getFullYear()} FolkFrame Photography</p><div className="flex flex-wrap gap-x-5">{(['privacy', 'terms'] as const).map(key => <button key={key} onClick={() => setPolicy(key)} className="min-h-11 hover:text-accent">{copy[key]}</button>)}</div></div>
    </div>
    {policy && <Modal id="policy-title" close={close} className="w-[min(92vw,30rem)]"><h2 id="policy-title" className="font-display text-4xl">{copy[policy]}</h2><p className="my-5 text-muted">{copy.policyNote}</p><button data-dialog-focus onClick={close} className={`${action} border-accent text-accent`}>{copy.close}</button></Modal>}
  </footer>
}
