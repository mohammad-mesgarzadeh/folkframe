import { useRef, useState } from 'react';
import { ScrollTrigger } from '@/animations/core/gsap';
import { useReducedMotion } from '@/animations/hooks/useReducedMotion';
import { useScene } from '@/animations/hooks/useScene';
import { useLocale } from '@/app/providers/LocaleProvider';
import { LiquidStage } from '@/components/three/LiquidStage';
import { Photo } from '@/components/ui/Photo';
import { galleryFrames } from '@/data/gallery';

const sources = galleryFrames.map(
  frame => `${import.meta.env.BASE_URL}images/${frame.image.src}.webp`,
);
const last = galleryFrames.length - 1;

export function Categories() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();
  const { copy } = useLocale();

  useScene(
    root,
    ({ root: scene }) => {
      if (reduced) return;
      ScrollTrigger.create({
        trigger: scene,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: self => setActive(Math.round(self.progress * last)),
      });
    },
    [reduced],
  );

  const go = (index: number) => {
    const scene = root.current;
    if (!scene) return;
    if (reduced) {
      setActive(index);
      return;
    }
    const span = scene.offsetHeight - window.innerHeight;
    const top = scene.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (span * index) / last });
  };

  return (
    <section
      ref={root}
      className="categories"
      aria-label={copy.exhibition}
      style={reduced ? { blockSize: 'auto' } : undefined}
    >
      <div
        className="categories__stage"
        style={
          reduced ? { position: 'relative', blockSize: 'auto', minBlockSize: '100svh' } : undefined
        }
      >
        <div className="categories__media">
          <Photo
            key={active}
            image={galleryFrames[active].image}
            alt={`${copy.titles[active]}, ${copy.categories[active]}`}
          />
          <LiquidStage sources={sources} />
        </div>

        <p className="categories__title" aria-hidden="true">{copy.categories[active]}</p>
        <p>{copy.titles[active]} · {copy.placeholder}</p>

        <ul className="categories__list">
          {copy.categories.map((name, index) => (
            <li key={name}>
              <button type="button" aria-pressed={index === active} onClick={() => go(index)}>
                {name}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}