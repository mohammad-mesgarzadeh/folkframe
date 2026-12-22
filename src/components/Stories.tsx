import { useLayoutEffect, useRef, useState } from 'react'
import { desktopMotion, gsap, ScrollTrigger } from '../animations/motion'
import { frames, pad, storyFrames } from '../exhibition'
import type { Copy } from '../i18n'
import { Display, gutter, Label, Photo } from './Primitives'

const imagePositions = ['object-center', 'object-[58%_55%]', 'object-[50%_33%]']
const imageMasks = ['inset(0)', 'inset(0 0 5% 0)', 'inset(3% 6% 0 6%)']

export default function Stories({ copy }: { copy: Copy }) {
  const scene = useRef<HTMLElement>(null)
  const manual = useRef(false)
  const [current, setCurrent] = useState(0)
  useLayoutEffect(() => {
    const el = scene.current
    if (!el) return
    const mm = gsap.matchMedia(el)
    mm.add(desktopMotion, () => {
      const paint = (trigger: ScrollTrigger) => {
        const p = trigger.progress
        const index = Math.min(2, Math.floor(p * 3))
        if (!manual.current) setCurrent(n => n === index ? n : index)
        el.style.setProperty('--story-scale', `${1.03 + .14 * (p * 3 - index)}`)
      }
      const tracker = ScrollTrigger.create({
        trigger: el, start: 'top 68px', end: 'bottom bottom',
        onUpdate: paint, onRefresh: paint,
      })
      const reset = ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'bottom top', onToggle: t => { if (!t.isActive) manual.current = false } })
      return () => { tracker.kill(); reset.kill(); el.style.removeProperty('--story-scale') }
    })
    return () => mm.revert()
  }, [])
  return <section id="stories" ref={scene} tabIndex={-1} data-story-scene className="relative border-y border-line bg-[#14120f]">
    <div data-stage data-story-stage className={`${gutter} grid content-center gap-6 py-12 md:py-14 lg:grid-cols-[1.42fr_1fr] lg:items-center lg:gap-[5vw]`}>
      <div className="relative isolate aspect-[1.22] overflow-hidden bg-ink md:aspect-[1.6] lg:aspect-[1.13] lg:max-h-[68vh]">
        {storyFrames.map((frame, i) => <div key={frame} aria-hidden={i !== current} style={{ clipPath: i === current ? imageMasks[i] : 'inset(7%)' }} className={`absolute inset-0 overflow-hidden transition-[opacity,clip-path] duration-700 ${i === current ? 'z-10 opacity-100' : 'opacity-0'}`}>
          <Photo src={frames[frame].src} alt={copy.titles[frame]} className={`size-full ${imagePositions[i]} motion-safe:[transform:scale(var(--story-scale,1))]`}/>
        </div>)}
        <span className="absolute bottom-3 start-3 z-20 bg-ink/90 px-3 py-2 text-sm text-paper">{copy.placeholder}</span>
      </div>
      <div className="min-w-0">
        <Label n="03" className="text-accent">{copy.stories}</Label>
        <Display value={copy.storyTitle} className="mt-4 [--title-size:clamp(2.7rem,5vw,6.5rem)] [&>em]:text-accent"/>
        <p className="mt-4 max-w-md text-base leading-relaxed text-muted">{copy.storyBody}</p>
        <div className="mt-5 grid border-t border-line pt-4 sm:mt-7">
          {storyFrames.map((frame, i) => <div key={frame} aria-hidden={current !== i} className={`col-start-1 row-start-1 transition-opacity duration-500 ${current === i ? 'opacity-100 motion-safe:animate-[title-in_.55s_ease-out_both]' : 'invisible opacity-0'}`}>
            <h3 className="font-display text-[clamp(1.8rem,3vw,3.5rem)] leading-tight">{copy.titles[frame]}</h3>
            <p className="mt-2 max-w-md text-base leading-relaxed text-muted">{copy.storyTexts[i]}</p>
          </div>)}
        </div>
        <div className="mt-4 flex gap-2">{storyFrames.map((frame, i) => <button key={frame} aria-pressed={current === i} aria-label={`${copy.stories}: ${copy.titles[frame]}`} onClick={() => { manual.current = true; setCurrent(i) }} className="size-11 shrink-0 border border-line font-mono text-sm hover:border-accent aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-ink">{pad(i + 1)}</button>)}</div>
      </div>
    </div>
  </section>
}
