
import { useRef, useState } from 'react';

// Animation hooks
import { useActiveChapter } from '@/animations/hooks/useActiveChapter';
import { useCinema } from '@/animations/hooks/useCinema';
import { usePageMotion } from '@/animations/hooks/usePageMotion';
import { useQa } from '@/animations/hooks/useQa';
import { useCinematicStage } from '@/animations/hooks/useReducedMotion';

// Motion components
import { PointerFX } from '@/components/motion/PointerFX';

// Three.js components
import { DepthField } from '@/components/three/DepthField';

// Layout components
import { ChapterRail } from '@/components/layout/ChapterRail';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { ScrollProgress } from '@/components/layout/ScrollProgress';

// Sections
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

// Locale provider
import { useLocale } from './providers/LocaleProvider';

export default function App() {
  const root = useRef<HTMLDivElement>(null);

  const { locale, dir, copy } = useLocale();

  // Active navigation chapter
  const active = useActiveChapter(root, locale);

  // Respect reduced-motion preferences for cinematic animations
  const cinematic = useCinematicStage();

  // Three.js fallback state
  const [no3d, setNo3d] = useState(false);

  // Three.js remains enabled by default
  // It will only be disabled if ExhibitionHall reports an error
  const hall = !no3d;

  // Page animations
  usePageMotion(root, locale);

  // Cinematic animations
  // Reduced-motion preferences affect animations, not Three.js rendering
  useCinema(root, locale, cinematic && hall);

  // QA and interaction hooks
  useQa();

  return (
    <div
      ref={root}
      className="site-root"
      lang={locale}
      dir={dir}
    >
      {/* Three.js background depth field */}
      <DepthField />

      {/* Interactive pointer effects */}
      <PointerFX />

      {/* Cinematic letterbox overlay */}
      <div
        className="letterbox"
        aria-hidden="true"
      />

      {/* Accessibility: Skip to main content */}
      <a
        href="#main"
        className="skip-link"
      >
        {copy.skip}
      </a>

      {/* Scroll progress indicator */}
      <ScrollProgress />

      {/* Main navigation */}
      <Header active={active} />

      {/* Chapter navigation rail */}
      <ChapterRail active={active} />

      {/* Main page content */}
      <main
        id="main"
        tabIndex={-1}
        className="outline-none"
      >
        {/* Hero section */}
        <Hero />

        {/* Lens section */}
        <Lens />

        {/*
          Three.js Exhibition Hall

          Three.js is enabled by default.
          If WebGL or the 3D scene fails,
          switch automatically to the 2D Gallery.
        */}
        {hall ? (
          <ExhibitionHall
            onFail={() => {
              console.warn(
                '3D Exhibition failed. Falling back to 2D gallery.'
              );

              setNo3d(true);
            }}
          />
        ) : (
          <div id="gallery">
            <Gallery />
          </div>
        )}

        {/* Categories section */}
        <Categories />

        {/* Stories section */}
        <Stories />

        {/* Community section */}
        <Community />

        {/* About section */}
        <About />

        {/* Collaborations section */}
        <Collaborations />

        {/* Contact section */}
        <Contact />

        {/* Closing section */}
        <Closing />
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
