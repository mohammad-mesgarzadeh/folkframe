import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { gsap, ScrollTrigger } from '@/animations/core/gsap';
import { useScene } from '@/animations/hooks/useScene';
import { useLocale } from '@/app/providers/LocaleProvider';
import { Icon } from '@/components/ui/Icon';
import { Modal } from '@/components/ui/Modal';
import { Photo } from '@/components/ui/Photo';
import { galleryFrames } from '@/data/gallery';
import { pad } from '@/utils/format';
import '@/styles/hall.css';

// usePageMotion targets the old rail, which doesn't exist in this view.
gsap.config({ nullTargetWarn: false });

const total = galleryFrames.length;
const last = total - 1;

export function ExhibitionHall({ onFail }: { onFail: (failed: boolean) => void }) {
  const root = useRef<HTMLElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [opened, setOpened] = useState<number | null>(null);
  const { copy, dir } = useLocale();

  useScene(root, ({ root: scene }) => {
    ScrollTrigger.create({
      trigger: scene,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: self => setActive(Math.round(self.progress * last)),
    });
  });

  useEffect(() => {
    const section = root.current;
    const box = host.current;
    if (!section || !box) return;
    let cancelled = false;
    let dispose = () => {};

    const start = async () => {
      const THREE = await import('three');
      const loader = new THREE.TextureLoader();
      const textures = await Promise.all(
        galleryFrames.map(f =>
          loader.loadAsync(`${import.meta.env.BASE_URL}images/${f.image.src}.webp`),
        ),
      );
      if (cancelled) return textures.forEach(t => t.dispose());

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      const scene = new THREE.Scene();
      scene.fog = new THREE.Fog(0x171916, 6, 22);
      const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 40);

      const photo = new THREE.PlaneGeometry(3.2, 2.55);
      const border = new THREE.PlaneGeometry(3.42, 2.77);
      const paper = new THREE.MeshBasicMaterial({ color: 0xf5f0e8 });
      const prints = textures.map((map, i) => {
        map.colorSpace = THREE.SRGBColorSpace;
        const side = i % 2 ? 1 : -1;
        const print = new THREE.Group();
        const image = new THREE.Mesh(photo, new THREE.MeshBasicMaterial({ map }));
        image.position.z = 0.01;
        image.userData.index = i;
        print.add(new THREE.Mesh(border, paper), image);
        print.position.set(side * 2.4, 0, -i * 6);
        print.rotation.y = -side * 0.5;
        scene.add(print);
        return { print, image };
      });
      const grid = new THREE.GridHelper(120, 60, 0x5d684f, 0x3f4536);
      grid.position.y = -2;
      scene.add(grid);

      // Camera stops: five units straight out from each print.
      const views = prints.map(({ print }) => {
        const normal = new THREE.Vector3(Math.sin(print.rotation.y), 0, Math.cos(print.rotation.y));
        return { target: print.position, eye: print.position.clone().addScaledVector(normal, 5) };
      });
      const pointer = new THREE.Vector2();
      const target = new THREE.Vector3();

      let frame = 0;
      const draw = () => {
        frame = 0;
        const rect = section.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > window.innerHeight) return;
        const span = Math.max(1, rect.height - window.innerHeight);
        const position = Math.min(1, Math.max(0, -rect.top / span)) * last;
        const i = Math.min(last - 1, Math.floor(position));
        const k = THREE.MathUtils.smoothstep(position - i, 0.1, 0.9);
        camera.position.lerpVectors(views[i].eye, views[i + 1].eye, k);
        camera.position.x += pointer.x * 0.25;
        camera.position.y += pointer.y * 0.15;
        target.lerpVectors(views[i].target, views[i + 1].target, k);
        camera.lookAt(target);
        renderer.render(scene, camera);
      };
      const request = () => {
        if (!frame) frame = requestAnimationFrame(draw);
      };

      const raycaster = new THREE.Raycaster();
      const pick = (e: MouseEvent) => {
        const r = box.getBoundingClientRect();
        pointer.set(
          ((e.clientX - r.left) / r.width) * 2 - 1,
          1 - ((e.clientY - r.top) / r.height) * 2,
        );
        raycaster.setFromCamera(pointer, camera);
        return raycaster.intersectObjects(prints.map(p => p.image))[0];
      };
      const move = (e: PointerEvent) => {
        box.style.cursor = pick(e) ? 'zoom-in' : '';
        request();
      };
      const click = (e: MouseEvent) => {
        const hit = pick(e);
        if (hit) setOpened(hit.object.userData.index);
      };

      const observer = new ResizeObserver(() => {
        renderer.setSize(box.clientWidth, box.clientHeight);
        camera.aspect = box.clientWidth / Math.max(1, box.clientHeight);
        camera.updateProjectionMatrix();
        draw();
      });
      box.appendChild(renderer.domElement);
      observer.observe(box);
      box.addEventListener('pointermove', move);
      box.addEventListener('click', click);
      window.addEventListener('scroll', request, { passive: true });

      dispose = () => {
        cancelAnimationFrame(frame);
        observer.disconnect();
        box.removeEventListener('pointermove', move);
        box.removeEventListener('click', click);
        window.removeEventListener('scroll', request);
        prints.forEach(p => p.image.material.dispose());
        [photo, border, paper, grid, ...textures].forEach(item => item.dispose());
        renderer.dispose();
        renderer.forceContextLoss();
        renderer.domElement.remove();
      };
    };

    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        start().catch(() => onFail(true));
      },
      { rootMargin: '100%' },
    );
    near.observe(section);

    return () => {
      cancelled = true;
      near.disconnect();
      dispose();
    };
  }, [onFail]);

  const go = (index: number) => {
    const section = root.current;
    if (!section || index < 0 || index > last) return;
    const span = section.offsetHeight - window.innerHeight;
    const top = section.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (span * index) / last });
  };

  const step = (by: number) =>
    setOpened(i => (i === null ? i : (i + by + total) % total));

  const keys = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    step((e.key === 'ArrowRight') === (dir === 'ltr') ? 1 : -1);
  };

  return (
    <section id="gallery" ref={root} tabIndex={-1} className="hall" data-scene>
      <div className="hall__stage">
        <h2 className="hall__heading">{copy.galleryTitle.replace('~', ' ')}</h2>
        <div ref={host} className="hall__canvas" aria-hidden="true" />

        <div className="hall__bar shell">
          <div>
            <h3 className="hall__title">{copy.titles[active]}</h3>
            <p className="text-sm text-muted">
              {copy.categories[active]} · {copy.placeholder}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="meta numeric text-muted">
              {pad(active + 1)} / {pad(total)}
            </span>
            <button type="button" className="icon-button" aria-label={copy.prev}
              disabled={active === 0} onClick={() => go(active - 1)}>
              <Icon name="arrow" className="rotate-180 rtl:rotate-0" />
            </button>
            <button type="button" className="icon-button" aria-label={copy.next}
              disabled={active === last} onClick={() => go(active + 1)}>
              <Icon name="arrow" className="rtl:rotate-180" />
            </button>
            <button type="button" className="hall__view" onClick={() => setOpened(active)}>
              {copy.viewFrame}
            </button>
          </div>
          <div className="hall__filters" role="group" aria-label={copy.exhibition}>
            {copy.categories.map((name, index) => (
              <button key={name} type="button" aria-pressed={index === active}
                onClick={() => go(index)}>
                {name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {opened !== null && (
        <Modal id="hall-title" close={() => setOpened(null)} className="lightbox">
          <div onKeyDown={keys}>
            <div className="lightbox__bar">
              <h2 id="hall-title" className="hall__title">{copy.titles[opened]}</h2>
              <button type="button" data-dialog-focus className="icon-button"
                aria-label={copy.close} onClick={() => setOpened(null)}>
                <Icon name="close" />
              </button>
            </div>
            <div className="lightbox__media">
              <Photo key={opened} image={galleryFrames[opened].image} eager
                alt={`${copy.titles[opened]}, ${copy.categories[opened]}`} />
            </div>
            <div className="lightbox__caption">
              <p className="meta">{copy.categories[opened]} · {copy.placeholder}</p>
              <div className="lightbox__nav">
                <button type="button" className="icon-button" aria-label={copy.prev}
                  onClick={() => step(-1)}>
                  <Icon name="arrow" className="rotate-180 rtl:rotate-0" />
                </button>
                <button type="button" className="icon-button" aria-label={copy.next}
                  onClick={() => step(1)}>
                  <Icon name="arrow" className="rtl:rotate-180" />
                </button>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </section>
  );
}