import { useRef } from 'react';
import { useActiveChapter } from '@/animations/hooks/useActiveChapter';
import { usePageMotion } from '@/animations/hooks/usePageMotion';
import { useQa } from '@/animations/hooks/useQa';
import { DepthField } from '@/components/three/DepthField';
import { ChapterRail } from '@/components/layout/ChapterRail';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { ScrollProgress } from '@/components/layout/ScrollProgress';
import { About } from '@/sections/About';
import { Categories } from '@/sections/Categories';
import { Closing } from '@/sections/Closing';
import { Collaborations } from '@/sections/Collaborations';
import { Community } from '@/sections/Community';
import { Contact } from '@/sections/Contact';
import { ExhibitionHall } from '@/sections/ExhibitionHall';
import { Gallery } from '@/sections/Gallery';
import { Hero } from '@/sections/Hero';
import { Lens } from '@/sections/Lens';
import { Stories } from '@/sections/Stories';
import { useLocale } from './providers/LocaleProvider';

export default function App() {
  const root = useRef<HTMLDivElement>(null);
  const { locale, dir, copy } = useLocale();
  const active = useActiveChapter(root, locale);
  usePageMotion(root, locale);
  useQa();

  return (
    <div ref={root} className="site-root" lang={locale} dir={dir}>
      <DepthField />
      <a href="#main" className="skip-link">{copy.skip}</a>
      <ScrollProgress />
      <Header active={active} />
      <ChapterRail active={active} />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <Lens />
        <ExhibitionHall
          onFail={() => {
            console.warn('3D Exhibition failed. 2D gallery remains available.');
          }}
        />

        <Gallery />
        <Categories />
        <Stories />
        <Community />
        <About />
        <Collaborations />
        <Contact />
        <Closing />
      </main>
      <Footer />
    </div>
  );
}