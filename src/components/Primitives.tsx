import { useEffect, useRef, useState, type ReactNode } from 'react'

const paths = {
  logo: <><path d="M8 3H3v5m13-5h5v5m0 8v5h-5M3 16v5h5"/><path d="M8 16V8h8m-8 4h5"/></>,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
  diagonal: <path d="M6 18 18 6M7 6h11v11"/>,
  down: <path d="M12 4v15m-5-5 5 5 5-5"/>,
  globe: <><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></>,
  chevron: <path d="m7 10 5 5 5-5"/>,
  plane: <path d="m21 4-4 16-5-5-4 3 1-6L21 4 3 10l5 2m4 3 9-11"/>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  menu: <path d="M4 8h16M4 16h16"/>,
  plus: <path d="M12 4v16M4 12h16"/>,
} satisfies Record<string, ReactNode>

export function Icon({ name, className = '' }: { name: keyof typeof paths; className?: string }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`size-5 shrink-0 ${className}`}>{paths[name]}</svg>
}

export const gutter = 'mx-auto w-full max-w-[1800px] px-[5vw]'
export const iconButton = 'inline-grid size-11 shrink-0 place-items-center border border-current/40 transition-colors hover:border-accent hover:text-accent'
export const label = 'font-mono text-sm tracking-[.12em] uppercase'
export const action = 'inline-flex min-h-12 max-w-full items-center justify-center gap-3 border px-4 py-2.5 text-center text-sm font-semibold transition-colors sm:px-5'

export function CTA({ href, children, filled = false, icon = 'diagonal' }: { href: string; children: ReactNode; filled?: boolean; icon?: keyof typeof paths }) {
  const external = href.startsWith('https:')
  return <a href={href} target={external ? '_blank' : undefined} rel={external ? 'noreferrer' : undefined} className={`${action} ${filled ? 'border-accent bg-accent text-ink hover:border-paper hover:bg-paper' : 'border-paper/60 bg-ink/50 text-paper hover:border-accent hover:text-accent'}`}>{children}<Icon name={icon} className={icon === 'arrow' ? 'rtl:rotate-180' : ''}/></a>
}

export function Brand() {
  return <a href="#top" aria-label="FolkFrame" className="inline-flex min-h-11 shrink-0 items-center gap-2.5" dir="ltr"><Icon name="logo" className="!size-7 text-accent"/><span className="text-[23px] leading-none font-bold tracking-[-.07em]">FolkFrame<span className="text-accent">.</span></span></a>
}

export function Photo({ src, alt, className = '', eager = false, cover = false }: { src: string; alt: string; className?: string; eager?: boolean; cover?: boolean }) {
  const [failed, setFailed] = useState(false)
  const base = `${import.meta.env.BASE_URL}images/${src}`
  if (failed) return <div role={alt ? 'img' : undefined} aria-label={alt || undefined} className={`grid place-items-center bg-[#26221d] text-accent ${className}`}><Icon name="logo" className="!size-10"/></div>
  return <picture className="contents">
    {cover && <source media="(max-width: 700px)" srcSet={`${base}-compact.webp`}/>}
    <img src={`${base}.webp`} alt={alt} loading={eager ? 'eager' : 'lazy'} fetchPriority={src === 'opening' ? 'high' : undefined} decoding={eager ? 'auto' : 'async'} onError={() => setFailed(true)} className={`object-cover ${className}`}/>
  </picture>
}

export function Label({ n, children, className = '' }: { n: string; children: ReactNode; className?: string }) {
  return <p className={`${label} flex flex-wrap items-center gap-2.5 ${className}`}><span aria-hidden="true" className="size-1.5 bg-current"/><bdi>{n}</bdi><span aria-hidden="true">/</span>{children}</p>
}

export function Display({ value, hero = false, className = '' }: { value: string; hero?: boolean; className?: string }) {
  const [first, second] = value.split('~')
  const Tag = hero ? 'h1' : 'h2'
  return <Tag className={`display-title break-words ${className}`}><span className="block" data-line>{first}</span>{second && <em className="block" data-line>{second}</em>}</Tag>
}

export function Modal({ id, children, close, className = '' }: { id: string; children: ReactNode; close: () => void; className?: string }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = dialog.current
    const trigger = document.activeElement as HTMLElement | null
    const previous = document.body.style.overflow
    el?.showModal()
    el?.querySelector<HTMLElement>('[data-dialog-focus]')?.focus({ preventScroll: true })
    document.body.style.overflow = 'hidden'
    return () => { el?.close(); document.body.style.overflow = previous; trigger?.focus({ preventScroll: true }) }
  }, [])
  return <dialog ref={dialog} aria-labelledby={id} onCancel={e => { e.preventDefault(); close() }} onClick={e => { if (e.target === e.currentTarget) close() }} className={`fixed inset-0 m-auto max-h-[95dvh] overflow-y-auto border border-line bg-panel text-paper backdrop:bg-black/85 ${className}`}><div className="p-4 sm:p-6">{children}</div></dialog>
}
