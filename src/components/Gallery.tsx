import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { desktopMotion, gsap, ScrollTrigger } from '../animations/motion'
import { frames, pad } from '../exhibition'
import type { Copy } from '../i18n'
import { Display, gutter, Icon, iconButton, label, Label, Modal, Photo } from './Primitives'

type RailDriver = { go: (index: number) => void; isPinned: boolean }
const cardWidths = {
  wide: 'w-[82vw] md:w-[53vw] lg:w-[54vw]',
  tall: 'w-[64vw] md:w-[35vw] lg:w-[29vw] pt-6 md:pt-8',
  square: 'w-[74vw] md:w-[43vw] lg:w-[38vw] pt-3',
}

function useRail(dir: 'rtl' | 'ltr', filter: number) {
  const root = useRef<HTMLElement>(null)
  const rail = useRef<HTMLDivElement>(null)
  const driver = useRef<RailDriver | null>(null)
  const [position, setPosition] = useState(0)
  const sign = dir === 'rtl' ? -1 : 1

  useLayoutEffect(() => {
    const scene = root.current
    const lane = rail.current
    if (!scene || !lane) return
    const cards = Array.from(lane.querySelectorAll<HTMLElement>('[data-card]'))
    const travel = () => Math.max(0, lane.scrollWidth - lane.clientWidth)
    let offsets: number[] = []
    const measure = () => {
      const first = cards[0]?.getBoundingClientRect()
      if (!first) return
      const max = travel()
      offsets = cards.map(card => {
        const target = card.getBoundingClientRect()
        return Math.min(max, Math.abs(dir === 'rtl' ? first.right - target.right : first.left - target.left))
      })
    }
    measure()
    const geometry = new ResizeObserver(measure)
    geometry.observe(lane)
    cards.forEach(card => geometry.observe(card))
    const offset = (index: number) => offsets[index] ?? 0
    const update = () => {
      const x = Math.abs(lane.scrollLeft)
      let closest = 0
      for (let i = 1; i < cards.length; i++) {
        if (Math.abs(offset(i) - x) <= Math.abs(offset(closest) - x)) closest = i
      }
      setPosition(old => old === closest ? old : closest)
    }
    const fallback = () => {
      driver.current = { go: index => lane.scrollTo({ left: offset(index) * sign, behavior: 'instant' }), isPinned: false }
    }
    lane.scrollLeft = 0
    setPosition(0)
    lane.addEventListener('scroll', update, { passive: true })
    fallback()
    const mm = gsap.matchMedia(scene)
    if (filter < 0) mm.add(desktopMotion, () => {
      const setTravel = () => scene.style.setProperty('--gallery-travel', `${Math.max(innerHeight * .84, travel() * .62)}px`)
      setTravel()
      const updateRail = (self: ScrollTrigger) => {
        lane.scrollLeft = sign * travel() * self.progress
        lane.style.setProperty('--rail-progress', String(self.progress))
      }
      const trigger = ScrollTrigger.create({
        trigger: scene, start: 'top 68px', end: 'bottom bottom',
        onUpdate: updateRail, onRefresh: updateRail,
      })
      driver.current = {
        isPinned: true,
        go: index => {
          const target = trigger.start + (trigger.end - trigger.start) * offset(index) / Math.max(1, travel())
          window.scrollTo({ top: target, behavior: 'instant' })
          ScrollTrigger.update()
        },
      }
      const resize = new ResizeObserver(setTravel)
      resize.observe(lane)
      return () => {
        resize.disconnect()
        scene.style.removeProperty('--gallery-travel')
        lane.style.removeProperty('--rail-progress')
        trigger.kill()
        fallback()
      }
    })
    return () => {
      lane.removeEventListener('scroll', update)
      geometry.disconnect()
      mm.revert()
      driver.current = null
    }
  }, [filter, sign, dir])
  return { root, rail, driver, position }
}

function Lightbox({ frame, change, close, available, copy, dir }: {
  frame: number; change: (frame: number) => void; close: () => void; available: number[]; copy: Copy; dir: 'rtl' | 'ltr'
}) {
  const move = (step: number) => change(available[(available.indexOf(frame) + step + available.length) % available.length])
  function keys(e: KeyboardEvent) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    move((e.key === 'ArrowRight' ? 1 : -1) * (dir === 'rtl' ? -1 : 1))
  }
  return <Modal id="exhibit-title" close={close} className="w-[min(94vw,70rem)]"><div onKeyDown={keys}>
    <div className="mb-3 flex items-center justify-between gap-4"><h2 id="exhibit-title" className="font-display text-3xl">{copy.titles[frame]}</h2><button data-dialog-focus className={iconButton} aria-label={copy.close} onClick={close}><Icon name="close"/></button></div>
    <Photo key={frame} src={frames[frame].src} alt={copy.titles[frame]} eager className="h-[min(63dvh,40rem)] w-full bg-ink !object-contain motion-safe:animate-[title-in_.28s_ease-out_both]"/>
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-muted">{copy.categories[frame]} · {copy.placeholder}</p>{available.length > 1 && <div className="flex gap-2"><button className={iconButton} aria-label={copy.prev} onClick={() => move(-1)}><Icon name="arrow" className="rotate-180 rtl:rotate-0"/></button><button className={iconButton} aria-label={copy.next} onClick={() => move(1)}><Icon name="arrow" className="rtl:rotate-180"/></button></div>}</div>
  </div></Modal>
}

export default function Gallery({ copy, dir }: { copy: Copy; dir: 'rtl' | 'ltr' }) {
  const [filter, setFilter] = useState(-1)
  const [opened, setOpened] = useState<number | null>(null)
  const { root, rail, driver, position } = useRail(dir, filter)
  const available = filter < 0 ? frames.map((_, i) => i) : [filter]
  function select(index: number) {
    if (index === filter) return
    const scene = root.current
    if (scene && scene.getBoundingClientRect().top < 68) window.scrollTo({ top: scrollY + scene.getBoundingClientRect().top - 68, behavior: 'instant' })
    setFilter(index)
  }
  function railKeys(e: KeyboardEvent<HTMLDivElement>) {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return
    e.preventDefault()
    const buttons = rail.current?.querySelectorAll<HTMLButtonElement>('[data-card]')
    const index = Array.from(buttons ?? []).indexOf(e.target as HTMLButtonElement)
    const step = (e.key === 'ArrowRight' ? 1 : -1) * (dir === 'rtl' ? -1 : 1)
    const to = e.key === 'Home' ? 0 : e.key === 'End' ? available.length - 1 : Math.max(0, Math.min(available.length - 1, (index < 0 ? position : index) + step))
    driver.current?.go(to)
    buttons?.[to]?.focus({ preventScroll: true })
  }
  return <section id="gallery" ref={root} tabIndex={-1} data-gallery-scene data-unfiltered={filter < 0 ? '' : undefined} className="relative bg-ink">
    <div data-stage={filter < 0 ? '' : undefined} className="border-t border-line bg-ink py-10 md:py-9">
      <div className={gutter}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><Label n="02" className="text-accent">{copy.gallery}</Label><Display value={copy.galleryTitle} className="mt-3 [--title-size:clamp(2.5rem,4.1vw,5rem)] lg:[&>span]:inline lg:[&>em]:inline lg:[&>em]:ms-[.22em] [&>em]:text-accent"/></div>
          <div className="flex items-center gap-2"><span className={`${label} me-2 text-muted`} dir="ltr">{pad(position + 1)} / {pad(available.length)}</span>
            <button aria-label={copy.prev} disabled={position === 0} onClick={() => driver.current?.go(position - 1)} className={`${iconButton} disabled:cursor-default disabled:opacity-40`}><Icon name="arrow" className="rotate-180 rtl:rotate-0"/></button>
            <button aria-label={copy.next} disabled={position >= available.length - 1} onClick={() => driver.current?.go(position + 1)} className={`${iconButton} disabled:cursor-default disabled:opacity-40`}><Icon name="arrow" className="rtl:rotate-180"/></button>
          </div>
        </div>
        <div aria-label={copy.gallery} role="group" className="mb-5 mt-5 flex flex-wrap gap-x-2 border-y border-line">
          {[copy.all, ...copy.categories].map((name, i) => <button key={i} aria-pressed={filter === i - 1} onClick={() => select(i - 1)} className="min-h-11 border-b-2 border-transparent px-2.5 py-1 text-sm text-muted hover:text-paper aria-pressed:border-accent aria-pressed:text-accent">{name}</button>)}
        </div>
      </div>
      <div ref={rail} onKeyDown={railKeys} className="mx-auto flex max-w-[1800px] snap-x gap-4 overflow-x-auto overscroll-x-contain px-[5vw] pb-3 [scroll-padding-inline:5vw] [scrollbar-color:#D9BB8D_#34312E] md:gap-6 [@media(min-width:1024px)_and_(min-height:700px)_and_(prefers-reduced-motion:no-preference)]:snap-none [@media(min-width:1024px)_and_(min-height:700px)_and_(prefers-reduced-motion:no-preference)]:[scrollbar-width:none]">
        {available.map(i => <button
          data-card key={i} onClick={e => { e.currentTarget.focus({ preventScroll: true }); setOpened(i) }} onFocus={e => {
            const card = e.currentTarget.getBoundingClientRect()
            if (driver.current?.isPinned && (card.left < 0 || card.right > innerWidth)) driver.current.go(i)
          }} className={`group/frame shrink-0 snap-start text-start ${filter >= 0 ? 'w-full max-w-[65rem]' : cardWidths[frames[i].shape]}`}>
          <span className="relative block overflow-hidden bg-panel">
            <span className={`block ${i % 2 ? '[--drift:-.11]' : '[--drift:.14]'} motion-safe:[transform:scale(calc(1+var(--rail-progress,0)*.065))_translateY(calc(var(--rail-progress,0)*var(--drift)*17%))]`}>
              <Photo src={frames[i].src} alt="" className={`${frames[i].shape === 'tall' ? 'h-[clamp(14rem,38vh,29rem)]' : 'h-[clamp(15.5rem,44vh,34rem)]'} w-full motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover/frame:scale-105`}/>
            </span>
            <span className="absolute start-3 top-3 bg-ink/85 px-2 py-1 font-mono text-sm text-paper" aria-hidden="true">{pad(i + 1)}</span>
            <span className="absolute bottom-3 end-3 grid size-11 place-items-center border border-paper/75 bg-ink/75 text-paper group-hover/frame:bg-accent group-hover/frame:text-ink"><Icon name="plus"/></span>
          </span>
          <span className="mt-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1"><span className="font-display text-[clamp(1.65rem,2.8vw,2.8rem)] leading-tight">{copy.titles[i]}</span><span className="text-sm text-accent">{copy.categories[i]}</span></span>
          <span className="mt-1 block text-sm text-muted">{copy.placeholder}</span>
        </button>)}
      </div>
    </div>
    {opened !== null && <Lightbox frame={opened} change={setOpened} close={() => setOpened(null)} available={available} copy={copy} dir={dir}/>}
  </section>
}
