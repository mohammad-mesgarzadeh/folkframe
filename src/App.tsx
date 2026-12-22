import { useRef, useState } from 'react'
import { useExhibitionMotion } from './animations/motion'
import Gallery from './components/Gallery'
import { Footer, Header } from './components/Layout'
import Stories from './components/Stories'
import { useLocale } from './i18n'
import { Closing, Lens, Opening } from './sections/Cinematic'
import { About, Collaborations, Community } from './sections/Editorial'

export default function App() {
  const root = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState('top')
  const { locale, dir, copy, change } = useLocale()
  useExhibitionMotion(root, locale, setActive)

  return <div ref={root} lang={locale} dir={dir} className="bg-ink text-paper">
    <a href="#main" className="fixed start-4 top-3 z-[70] -translate-y-28 bg-accent px-4 py-3 text-ink focus:translate-y-0">{copy.skip}</a>
    <div data-progress aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-0.5 origin-left scale-x-0 bg-accent rtl:origin-right"/>
    <Header active={active} locale={locale} copy={copy} change={change}/>
    <main id="main" tabIndex={-1}>
      <Opening copy={copy}/>
      <Lens copy={copy}/>
      <Gallery copy={copy} dir={dir}/>
      <Stories copy={copy}/>
      <Community copy={copy}/>
      <About copy={copy}/>
      <Collaborations copy={copy}/>
      <Closing copy={copy}/>
    </main>
    <Footer locale={locale} copy={copy} change={change}/>
  </div>
}
