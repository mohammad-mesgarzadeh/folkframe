import { channel, contact, frames, pad } from '../exhibition'
import type { Copy } from '../i18n'
import { CTA, Display, gutter, Icon, Label, label, Photo } from '../components/Primitives'

export function Community({ copy }: { copy: Copy }) {
  return <section id="community" tabIndex={-1} data-scene className="relative isolate overflow-hidden border-b border-line bg-ink pt-14 md:pt-20">
    <div aria-hidden="true" className="absolute inset-x-0 top-1/3 -z-10 h-2/3 bg-[radial-gradient(ellipse_at_center,#51321b60,transparent_72%)]"/>
    <div className={`${gutter} relative`}>
      <div data-depth="34" className="relative z-10 mx-auto text-center"><Label n="04" className="justify-center text-accent">{copy.community}</Label><Display value={copy.communityTitle} className="mt-5 [--title-size:clamp(2.75rem,8.3vw,9.1rem)] [&>em]:text-accent"/></div>
      <div className="mx-auto mt-8 grid max-w-6xl grid-cols-[.9fr_1.14fr_.9fr] items-center gap-2 sm:gap-4 md:mt-2">
        <figure data-depth="24" className="self-end"><div data-mask className="overflow-hidden"><Photo src="street" alt={copy.titles[1]} className="aspect-[.85] w-full sm:aspect-[1.1]"/></div></figure>
        <figure data-depth="-48" className="relative z-[1]"><div data-mask className="overflow-hidden"><Photo src="portrait" alt={copy.titles[2]} className="aspect-[.76] w-full object-[58%_center]"/></div></figure>
        <figure data-depth="50" className="self-start"><div data-mask className="overflow-hidden"><Photo src="documentary" alt={copy.titles[5]} className="aspect-[.82] w-full sm:aspect-[1.05]"/></div></figure>
      </div>
      <div className="mt-8 grid items-center gap-6 border-t border-line py-9 md:grid-cols-[1fr_auto_1fr]">
        <p className="max-w-md text-base leading-relaxed text-muted">{copy.communityBody}</p>
        <CTA href={channel} filled icon="plane">{copy.joinShort}</CTA>
        <div className="text-sm text-muted md:text-end"><p>— &nbsp;{copy.stats}</p><p className="mt-2">{copy.placeholder}</p></div>
      </div>
    </div>
  </section>
}

export function About({ copy }: { copy: Copy }) {
  return <section id="about" tabIndex={-1} data-scene className="relative isolate overflow-hidden bg-paper text-[#171510]">
    <div className={`${gutter} py-14 md:py-20`}>
      <div className="flex flex-wrap justify-between gap-3 border-b border-[#a8a093] pb-4"><Label n="05">{copy.about}</Label><p className={`${label} text-[#5c5143]`}>{copy.edition}</p></div>
      <div className="mt-8 grid items-center gap-8 md:mt-11 md:grid-cols-[1.12fr_.88fr] lg:gap-16">
        <div data-depth="30" className="min-w-0"><Display value={copy.aboutTitle} className="[--title-size:clamp(2.6rem,6.4vw,7.4rem)] [&>em]:text-[#6a4c32]"/><p className="mt-6 max-w-xl border-s border-[#8d735a] ps-4 text-base leading-relaxed text-[#4f4539] md:text-lg">{copy.aboutBody}</p></div>
        <figure className="relative isolate pb-8 pe-7 md:pb-10 md:pe-12">
          <div data-depth="-29" data-mask className="overflow-hidden bg-[#26221d]"><Photo src="fine-art" alt={copy.titles[6]} className="aspect-[1.15] w-full md:aspect-[.96]"/></div>
          <div data-depth="40" className="absolute bottom-0 end-0 z-10 w-[38%] border-[5px] border-paper bg-paper"><Photo src="architecture" alt={copy.titles[3]} className="aspect-square w-full"/></div>
          <figcaption className="mt-2 max-w-[65%] text-sm text-[#5c5143]">{copy.placeholder}</figcaption>
        </figure>
      </div>
    </div>
  </section>
}

export function Collaborations({ copy }: { copy: Copy }) {
  return <section id="collaborations" tabIndex={-1} data-scene className="relative isolate overflow-hidden bg-ink">
    <div className={`${gutter} grid gap-8 py-14 md:py-20 lg:grid-cols-[1.09fr_.91fr] lg:gap-[6vw]`}>
      <div className="relative isolate flex min-h-[25rem] flex-col justify-end overflow-hidden border border-line p-5 sm:p-8 lg:min-h-[34rem]">
        <div data-cinema className="absolute inset-0 -z-20"><Photo src="architecture" alt="" className="size-full object-[57%_center]"/></div>
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,#080808_0%,#080808b3_48%,#08080830_100%)]"/>
        <div data-depth="24"><Label n="06" className="text-accent">{copy.collaborations}</Label><Display value={copy.businessTitle} className="mt-4 [--title-size:clamp(2.3rem,4.1vw,5.1rem)] [&>em]:text-accent"/><div className="mt-6"><CTA href={contact} filled>{copy.start}</CTA></div></div>
      </div>
      <div className="grid content-center">
        <ol className="border-t border-line">{copy.services.map((service, i) => <li key={i} className="flex min-h-12 items-center justify-between gap-4 border-b border-line py-3 md:min-h-[60px]"><span className="flex items-baseline gap-3 text-base md:gap-5 md:text-lg"><bdi className={`${label} text-accent`}>{pad(i + 1)}</bdi>{service}</span><Icon name="plus" className="!size-4 text-muted"/></li>)}</ol>
        <p className="mt-3 text-sm text-muted">{copy.placeholder}</p>
      </div>
    </div>
  </section>
}
