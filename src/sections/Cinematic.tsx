import { channel, contact } from '../exhibition'
import type { Copy } from '../i18n'
import { CTA, Display, gutter, Icon, Label, label, Photo } from '../components/Primitives'

export function Opening({ copy }: { copy: Copy }) {
  return <section id="top" tabIndex={-1} data-scene className="relative isolate grid min-h-[max(690px,100svh)] content-center overflow-hidden bg-ink pb-24 pt-28 text-center sm:pb-28 sm:pt-32">
    <div className="absolute inset-0 -z-20 overflow-hidden bg-[#1b201f]">
      <div data-cinema className="absolute inset-0"><div className="size-full motion-safe:animate-[settle_2.6s_cubic-bezier(.2,.75,.25,1)_both]"><Photo src="opening" alt="" cover eager className="size-full object-[56%_center]"/></div></div>
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#08080898_0%,#08080832_22%,#0808085c_51%,#080808bb_80%,#080808_100%)]"/>
      <div data-veil className="pointer-events-none absolute inset-0 bg-ink opacity-0"/>
      <div aria-hidden="true" className="absolute inset-x-[5vw] bottom-[73px] top-[96px] hidden border-x border-paper/15 sm:block"/>
    </div>
    <div data-depth="55" className={`${gutter} relative z-10 flex flex-col items-center`}>
      <Label n="00" className="max-w-full justify-center text-accent motion-safe:animate-[title-in_.8s_.05s_both]">{copy.edition}</Label>
      <Display hero value={copy.hero} className="mt-5 w-full [--title-size:clamp(3.35rem,9.05vw,10.6rem)] [&>em]:mt-1 [&>em]:text-accent motion-safe:[&>em]:animate-[title-in_1.1s_.24s_both] motion-safe:[&>span]:animate-[title-in_.95s_.1s_both]"/>
      <p className="mt-6 max-w-[30rem] text-balance text-base leading-relaxed text-paper motion-safe:animate-[title-in_.8s_.36s_both] sm:mt-7 sm:text-lg">{copy.intro}</p>
      <div className="mt-6 flex max-w-full flex-wrap justify-center gap-2.5 motion-safe:animate-[title-in_.8s_.45s_both]"><CTA href="#lens" filled icon="arrow">{copy.explore}</CTA><CTA href={channel} icon="plane">{copy.join}</CTA></div>
    </div>
    <div className={`${gutter} absolute inset-x-0 bottom-0 z-20`}>
      <div className="flex min-h-[73px] items-center justify-between gap-3 border-t border-paper/25">
        <div className="text-start"><p className={`${label} text-accent`}><bdi>001</bdi> / {copy.frame}</p><p className="mt-0.5 hidden text-sm text-muted md:block">{copy.cover} · {copy.placeholder}</p></div>
        <a href="#lens" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold hover:text-accent">{copy.scroll}<span className="grid size-10 shrink-0 place-items-center border border-paper/40"><Icon name="down" className="!size-4"/></span></a>
        <p className={`${label} hidden text-end text-muted lg:block`}>FolkFrame Photography</p>
      </div>
    </div>
  </section>
}

export function Lens({ copy }: { copy: Copy }) {
  return <section id="lens" tabIndex={-1} data-scene className="relative isolate overflow-hidden border-y border-line bg-ink py-10 md:py-14">
    <div className={`${gutter} relative`}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-4"><Label n="01" className="text-accent">{copy.perspectives}</Label><p className={`${label} text-muted`}><bdi>002</bdi> / {copy.frame}</p></div>
      <div className="relative isolate mt-4 flex min-h-[min(620px,76svh)] items-end overflow-hidden bg-panel md:mt-6">
        <div data-mask className="absolute inset-0 -z-20 overflow-hidden">
          <div data-cinema className="absolute inset-0"><Photo src="coast" alt="" className="size-full object-[63%_center]"/></div>
        </div>
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,#080808_0%,#080808ac_29%,#08080810_83%)]"/>
        <div data-depth="38" className="grid w-full items-end gap-6 px-5 pb-9 pt-24 sm:px-9 md:grid-cols-[1.4fr_.6fr] md:px-[4vw] md:pb-12">
          <Display value={copy.lens} className="[--title-size:clamp(2.5rem,6.8vw,7.7rem)] [&>em]:text-accent"/>
          <p className="max-w-sm border-s border-accent ps-4 text-base leading-relaxed text-paper md:mb-1">{copy.lensBody}</p>
        </div>
      </div>
      <div className="mt-4 flex justify-between gap-5 text-sm text-muted"><span>{copy.placeholder}</span><Icon name="plus" className="text-accent"/></div>
    </div>
  </section>
}

export function Closing({ copy }: { copy: Copy }) {
  return <>
    <section id="contact" tabIndex={-1} data-scene className="relative isolate overflow-hidden border-y border-line bg-[#181510]">
      <div className={`${gutter} grid items-end gap-7 py-14 md:grid-cols-[1fr_1fr] md:py-20`}>
        <div data-depth="25"><Label n="07" className="text-accent">{copy.contact}</Label><Display value={copy.contactTitle} className="mt-4 [--title-size:clamp(2.7rem,6vw,6.6rem)] [&>em]:text-accent"/><p className="mt-4 max-w-md text-base leading-relaxed text-muted">{copy.contactBody}</p></div>
        <div className="min-w-0 border-s border-accent/55 ps-5 sm:ps-8"><a href={contact} target="_blank" rel="noreferrer" dir="ltr" className="inline-flex min-h-11 items-center break-all font-display text-[clamp(2rem,5vw,5.3rem)] leading-none text-accent hover:text-paper">@Peyman404</a><div className="mt-5 flex flex-wrap gap-2.5"><CTA href={contact} filled>{copy.contact}</CTA><CTA href={channel} icon="plane">{copy.telegram}</CTA></div></div>
      </div>
    </section>
    <section id="final" tabIndex={-1} data-scene className="relative isolate grid min-h-[min(860px,94svh)] place-items-center overflow-hidden bg-ink py-24 text-center">
      <div data-cinema className="absolute inset-0 -z-20"><Photo src="closing" alt="" cover className="size-full object-[center_55%]"/></div>
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,#080808_0%,#08080852_21%,#08080885_55%,#08080835_78%,#080808_100%)]"/>
      <div data-veil className="absolute inset-0 -z-10 bg-ink opacity-0"/>
      <div aria-hidden="true" className="absolute inset-x-[5vw] inset-y-12 border-x border-paper/15"/>
      <div data-depth="-36" className={gutter}><Label n="08" className="justify-center text-accent">{copy.last}</Label><Display value={copy.finalTitle} className="mt-4 [--title-size:clamp(2.9rem,8.15vw,9.3rem)] [&>em]:text-accent"/><p className="mx-auto my-6 max-w-lg text-base leading-relaxed text-paper">{copy.finalBody}</p><CTA href={channel} filled icon="plane">{copy.joinFolk}</CTA></div>
      <p className="absolute inset-x-4 bottom-7 text-sm text-muted">{copy.placeholder}</p>
    </section>
  </>
}
