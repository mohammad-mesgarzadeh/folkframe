import { useLayoutEffect, type RefObject } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { chapters } from '../exhibition'

gsap.registerPlugin(ScrollTrigger)

export const desktopMotion = '(min-width: 1024px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)'
export const motionAllowed = '(prefers-reduced-motion: no-preference)'
export { gsap, ScrollTrigger }

export function useExhibitionMotion(root: RefObject<HTMLDivElement | null>, locale: string, onChapter: (id: string) => void) {
  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    const bar = el.querySelector('[data-progress]')
    const header = el.querySelector('[data-header]')
    const update = (progress: number) => {
      bar?.setAttribute('style', `transform:scaleX(${progress})`)
      header?.toggleAttribute('data-solid', window.scrollY > 26)
    }
    const context = gsap.context(() => {
      ScrollTrigger.create({ start: 0, end: 'max', onUpdate: self => update(self.progress), onRefresh: self => update(self.progress) })
      let entries: ScrollTrigger[] = []
      let active = ''
      const syncChapter = () => {
        const id = entries.filter(entry => entry.start <= scrollY + 1).at(-1)?.trigger?.id ?? 'top'
        if (id !== active) { active = id; onChapter(id) }
      }
      entries = chapters.flatMap(id => {
        const scene = el.querySelector(`#${id}`)
        return scene ? [ScrollTrigger.create({ trigger: scene, start: 'top 38%', end: 'bottom 38%', onToggle: syncChapter })] : []
      })
      ScrollTrigger.addEventListener('refresh', syncChapter)
      return () => ScrollTrigger.removeEventListener('refresh', syncChapter)
    }, el)

    const media = gsap.matchMedia(el)
    media.add(motionAllowed, () => {
      for (const scene of el.querySelectorAll<HTMLElement>('[data-scene]')) {
        const opening = scene.id === 'top'
        const timeline = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: {
          trigger: scene, start: opening ? 'top top' : 'top bottom', end: 'bottom top', scrub: true,
        } })
        const picture = scene.querySelector('[data-cinema]')
        const veil = scene.querySelector('[data-veil]')
        if (picture) timeline.fromTo(picture, { scale: opening ? 1 : 1.13, yPercent: opening ? 0 : -3 }, { scale: opening ? 1.18 : 1.02, yPercent: opening ? 9 : 2 }, 0)
        if (veil) timeline.fromTo(veil, { opacity: .05 }, { opacity: .65 }, 0)
        const movers = Array.from(scene.querySelectorAll<HTMLElement>('[data-depth]'))
        for (const mover of movers) {
          const distance = Number(mover.dataset.depth)
          timeline.fromTo(mover, { y: distance * (opening ? 0 : .5) }, { y: -distance * .6 }, 0)
        }
        for (const mask of scene.querySelectorAll('[data-mask]')) {
          gsap.fromTo(mask, { clipPath: 'inset(5% 6% 5% 6%)' }, { clipPath: 'inset(0%)', ease: 'none', scrollTrigger: { trigger: scene, start: 'top 95%', end: 'top 28%', scrub: true } })
        }
      }
    })
    const resize = new ResizeObserver(() => schedule())
    let frame = 0
    function schedule() {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => ScrollTrigger.refresh())
    }
    resize.observe(el)
    schedule()
    return () => {
      resize.disconnect()
      cancelAnimationFrame(frame)
      media.revert()
      context.revert()
      bar?.removeAttribute('style')
      header?.removeAttribute('data-solid')
    }
  }, [root, locale, onChapter])
}
