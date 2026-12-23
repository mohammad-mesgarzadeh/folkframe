import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from 'react';

import { gsap, ScrollTrigger } from '@/animations/core/gsap';
import { useScene } from '@/animations/hooks/useScene';
import { useLocale } from '@/app/providers/LocaleProvider';

import { Icon } from '@/components/ui/Icon';
import { Modal } from '@/components/ui/Modal';
import { Photo } from '@/components/ui/Photo';

import { galleryFrames } from '@/data/gallery';
import { pad } from '@/utils/format';

import '@/styles/hall.css';

// Prevent warnings from animation targets that may not exist in this scene.
gsap.config({ nullTargetWarn: false });

const total = galleryFrames.length;
const last = Math.max(0, total - 1);

type ExhibitionHallProps = {
  onFail: (failed: boolean) => void;
};

export function ExhibitionHall({ onFail }: ExhibitionHallProps) {
  const root = useRef<HTMLElement>(null);
  const host = useRef<HTMLDivElement>(null);

  const onFailRef = useRef(onFail);

  const [active, setActive] = useState(0);
  const [opened, setOpened] = useState<number | null>(null);

  const { copy, dir } = useLocale();

  // Keep the latest callback without restarting the Three.js scene.
  useEffect(() => {
    onFailRef.current = onFail;
  }, [onFail]);

  // Scroll-based active photograph navigation.
  useScene(root, ({ root: scene }) => {
    ScrollTrigger.create({
      trigger: scene,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        const index = Math.round(self.progress * last);

        setActive((previous) =>
          previous === index ? previous : index
        );
      },
    });
  });

  // Three.js photography exhibition.
  useEffect(() => {
    const section = root.current;
    const box = host.current;

    if (!section || !box || total === 0) return;

    let cancelled = false;
    let started = false;

    let dispose = () => {};
    let loadedTextures: import('three').Texture[] = [];

    const start = async () => {
      const THREE = await import('three');

      const loader = new THREE.TextureLoader();

      const textures = await Promise.all(
        galleryFrames.map((frame) =>
          loader.loadAsync(
            `${import.meta.env.BASE_URL}images/${frame.image.src}.webp`
          )
        )
      );

      loadedTextures = textures;

      if (cancelled) {
        textures.forEach((texture) => texture.dispose());
        loadedTextures = [];
        return;
      }

      // Renderer.
      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });

      renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, 1.5)
      );

      renderer.setClearColor(0x191a18, 1);

      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;

      // Scene.
      const scene = new THREE.Scene();

      scene.background = new THREE.Color(0x191a18);

      const corridorLength = Math.max(16, total * 7 + 12);
      const corridorCenter = -(total - 1) * 7 / 2;

      scene.fog = new THREE.Fog(
        0x191a18,
        22,
        corridorLength + 30
      );

      // Camera.
      const camera = new THREE.PerspectiveCamera(
        39,
        1,
        0.1,
        corridorLength + 50
      );

      // Lighting.
      const ambient = new THREE.AmbientLight(0xffffff, 1.35);
      scene.add(ambient);

      const hemisphere = new THREE.HemisphereLight(
        0xfff4e3,
        0x252522,
        1.2
      );

      scene.add(hemisphere);

      const directional = new THREE.DirectionalLight(
        0xffedcf,
        1.8
      );

      directional.position.set(-2, 5, 4);
      scene.add(directional);

      // Gallery materials.
      const wallMaterial = new THREE.MeshStandardMaterial({
        color: 0xd8d0c3,
        roughness: 0.92,
      });

      const floorMaterial = new THREE.MeshStandardMaterial({
        color: 0x292927,
        roughness: 0.82,
        metalness: 0.08,
      });

      const ceilingMaterial = new THREE.MeshStandardMaterial({
        color: 0x292a27,
        roughness: 1,
      });

      const baseboardMaterial = new THREE.MeshStandardMaterial({
        color: 0x766e61,
        roughness: 0.65,
        metalness: 0.15,
      });

      const frameMaterial = new THREE.MeshStandardMaterial({
        color: 0x282522,
        roughness: 0.4,
        metalness: 0.35,
      });

      const metalMaterial = new THREE.MeshStandardMaterial({
        color: 0xa58c67,
        roughness: 0.32,
        metalness: 0.72,
      });

      const paperMaterial = new THREE.MeshStandardMaterial({
        color: 0xf5f1e8,
        roughness: 0.96,
      });

      // Helper for architectural objects.
      const addBox = (
        width: number,
        height: number,
        depth: number,
        material: THREE.Material,
        x: number,
        y: number,
        z: number
      ) => {
        const mesh = new THREE.Mesh(
          new THREE.BoxGeometry(width, height, depth),
          material
        );

        mesh.position.set(x, y, z);
        scene.add(mesh);

        return mesh;
      };

      // Gallery floor.
      addBox(
        8.5,
        0.16,
        corridorLength,
        floorMaterial,
        0,
        -0.08,
        corridorCenter
      );

      // Ceiling.
      addBox(
        8.5,
        0.12,
        corridorLength,
        ceilingMaterial,
        0,
        4.65,
        corridorCenter
      );

      // Left and right gallery walls.
      addBox(
        0.14,
        4.7,
        corridorLength,
        wallMaterial,
        -4.25,
        2.3,
        corridorCenter
      );

      addBox(
        0.14,
        4.7,
        corridorLength,
        wallMaterial,
        4.25,
        2.3,
        corridorCenter
      );

      // Architectural baseboards.
      addBox(
        0.08,
        0.2,
        corridorLength,
        baseboardMaterial,
        -4.15,
        0.1,
        corridorCenter
      );

      addBox(
        0.08,
        0.2,
        corridorLength,
        baseboardMaterial,
        4.15,
        0.1,
        corridorCenter
      );

      // Ceiling lighting tracks.
      addBox(
        0.055,
        0.055,
        corridorLength - 1,
        metalMaterial,
        -1.15,
        4.49,
        corridorCenter
      );

      addBox(
        0.055,
        0.055,
        corridorLength - 1,
        metalMaterial,
        1.15,
        4.49,
        corridorCenter
      );

      // Subtle floor inlays.
      const floorLineMaterial = new THREE.MeshStandardMaterial({
        color: 0x41403a,
        roughness: 0.55,
        metalness: 0.25,
      });

      [-1.6, 0, 1.6].forEach((x) => {
        addBox(
          0.012,
          0.008,
          corridorLength - 1,
          floorLineMaterial,
          x,
          0.005,
          corridorCenter
        );
      });

      // Photography frames.
      const prints: {
        image: THREE.Mesh;
        index: number;
        side: number;
        z: number;
      }[] = [];

      textures.forEach((texture, index) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = Math.min(
          renderer.capabilities.getMaxAnisotropy(),
          8
        );

        const imageAspect =
          texture.image?.width && texture.image?.height
            ? texture.image.width / texture.image.height
            : 1.35;

        // Preserve the original image ratio.
        const maxImageWidth = 2.65;
        const maxImageHeight = 2.15;

        let imageWidth = maxImageWidth;
        let imageHeight = imageWidth / imageAspect;

        if (imageHeight > maxImageHeight) {
          imageHeight = maxImageHeight;
          imageWidth = imageHeight * imageAspect;
        }

        // Realistic print and mat dimensions.
        const matPadding = 0.2;
        const mountWidth = imageWidth + matPadding * 2;
        const mountHeight = imageHeight + matPadding * 2;

        const frameWidth = mountWidth + 0.14;
        const frameHeight = mountHeight + 0.14;

        const edge = 0.065;

        const side = index % 2 === 0 ? -1 : 1;
        const z = -index * 7;

        const frame = new THREE.Group();

        // Frame backing.
        const backing = new THREE.Mesh(
          new THREE.BoxGeometry(
            frameWidth,
            frameHeight,
            0.1
          ),
          frameMaterial
        );

        frame.add(backing);

        // Fine art paper mount.
        const mount = new THREE.Mesh(
          new THREE.PlaneGeometry(
            mountWidth,
            mountHeight
          ),
          paperMaterial
        );

        mount.position.z = 0.055;
        frame.add(mount);

        // Actual photograph.
        const image = new THREE.Mesh(
          new THREE.PlaneGeometry(
            imageWidth,
            imageHeight
          ),
          new THREE.MeshBasicMaterial({
            map: texture,
            toneMapped: false,
          })
        );

        image.position.z = 0.063;
        image.userData.index = index;

        frame.add(image);

        // Four metallic frame edges.
        const top = new THREE.Mesh(
          new THREE.BoxGeometry(frameWidth, edge, 0.12),
          metalMaterial
        );

        top.position.set(
          0,
          frameHeight / 2 - edge / 2,
          0.066
        );

        const bottom = new THREE.Mesh(
          new THREE.BoxGeometry(frameWidth, edge, 0.12),
          metalMaterial
        );

        bottom.position.set(
          0,
          -frameHeight / 2 + edge / 2,
          0.066
        );

        const left = new THREE.Mesh(
          new THREE.BoxGeometry(edge, frameHeight, 0.12),
          metalMaterial
        );

        left.position.set(
          -frameWidth / 2 + edge / 2,
          0,
          0.066
        );

        const right = new THREE.Mesh(
          new THREE.BoxGeometry(edge, frameHeight, 0.12),
          metalMaterial
        );

        right.position.set(
          frameWidth / 2 - edge / 2,
          0,
          0.066
        );

        frame.add(top, bottom, left, right);

        // Attach the photograph to the appropriate wall.
        frame.position.set(
          side * 4.12,
          2.1,
          z
        );

        frame.rotation.y =
          side === -1
            ? Math.PI / 2
            : -Math.PI / 2;

        scene.add(frame);

        prints.push({
          image,
          index,
          side,
          z,
        });

        // Individual gallery spotlight.
        const spotlight = new THREE.SpotLight(
          0xffe7c7,
          22,
          11,
          Math.PI / 5,
          0.75,
          1.5
        );

        spotlight.position.set(
          side * 2.6,
          4.35,
          z + 1.1
        );

        spotlight.target.position.set(
          side * 4.0,
          2.05,
          z
        );

        scene.add(spotlight);
        scene.add(spotlight.target);
      });

      // Camera stops for each photograph.
      const views = prints.map(({ side, z }) => ({
        eye: new THREE.Vector3(
          side * 1.05,
          1.72,
          z + 4.65
        ),

        target: new THREE.Vector3(
          side * 3.78,
          2.05,
          z
        ),
      }));

      // Mouse interaction.
      const mouse = new THREE.Vector2(0, 0);

      const raycaster = new THREE.Raycaster();

      const imageMeshes = prints.map((print) => print.image);

      const target = new THREE.Vector3();

      let animationFrame = 0;

      // Main render function.
      const draw = () => {
        animationFrame = 0;

        if (cancelled) return;

        const rect = section.getBoundingClientRect();

        if (
          rect.bottom < 0 ||
          rect.top > window.innerHeight
        ) {
          return;
        }

        const scrollDistance = Math.max(
          1,
          rect.height - window.innerHeight
        );

        const scrollProgress = Math.min(
          last,
          Math.max(0, (-rect.top / scrollDistance) * last)
        );

        const segment =
          last > 0
            ? Math.min(last - 1, Math.floor(scrollProgress))
            : 0;

        const nextSegment = Math.min(segment + 1, last);

        const blend =
          last > 0
            ? THREE.MathUtils.smoothstep(
                scrollProgress - segment,
                0,
                1
              )
            : 0;

        // Smooth movement between photograph positions.
        camera.position.lerpVectors(
          views[segment].eye,
          views[nextSegment].eye,
          blend
        );

        // Subtle interactive camera movement.
        camera.position.x += mouse.x * 0.12;
        camera.position.y += mouse.y * 0.08;

        target.lerpVectors(
          views[segment].target,
          views[nextSegment].target,
          blend
        );

        camera.lookAt(target);

        renderer.render(scene, camera);
      };

      const scheduleRender = () => {
        if (!animationFrame && !cancelled) {
          animationFrame = requestAnimationFrame(draw);
        }
      };

      // Update the pointer position for raycasting.
      const updatePointer = (
        clientX: number,
        clientY: number
      ) => {
        const rect = box.getBoundingClientRect();

        mouse.set(
          ((clientX - rect.left) / rect.width) * 2 - 1,
          -(((clientY - rect.top) / rect.height) * 2 - 1)
        );
      };

      // Find a clicked photograph.
      const pick = () => {
        raycaster.setFromCamera(mouse, camera);

        return raycaster.intersectObjects(
          imageMeshes,
          false
        )[0];
      };

      const move = (event: PointerEvent) => {
        updatePointer(event.clientX, event.clientY);

        box.style.cursor = pick() ? 'zoom-in' : 'grab';

        scheduleRender();
      };

      const leave = () => {
        mouse.set(0, 0);
        box.style.cursor = 'grab';

        scheduleRender();
      };

      const click = (event: MouseEvent) => {
        updatePointer(event.clientX, event.clientY);

        const hit = pick();

        if (hit) {
          const index = hit.object.userData.index;

          if (typeof index === 'number') {
            setOpened(index);
          }
        }
      };

      // Resize handling.
      const resize = () => {
        const width = Math.max(1, box.clientWidth);
        const height = Math.max(1, box.clientHeight);

        renderer.setSize(width, height, false);

        camera.aspect = width / height;
        camera.updateProjectionMatrix();

        scheduleRender();
      };

      let resizeObserver: ResizeObserver | null = null;

      if (typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(box);
      } else {
        window.addEventListener('resize', resize);
      }

      // Mount renderer.
      box.appendChild(renderer.domElement);

      box.addEventListener('pointermove', move);
      box.addEventListener('pointerleave', leave);
      box.addEventListener('click', click);

      window.addEventListener(
        'scroll',
        scheduleRender,
        { passive: true }
      );

      // Initial viewport setup.
      resize();
      draw();

      // Resource cleanup.
      dispose = () => {
        cancelAnimationFrame(animationFrame);

        resizeObserver?.disconnect();
        window.removeEventListener('resize', resize);

        box.removeEventListener('pointermove', move);
        box.removeEventListener('pointerleave', leave);
        box.removeEventListener('click', click);

        window.removeEventListener(
          'scroll',
          scheduleRender
        );

        // Dispose all unique geometries and materials.
        const geometries = new Set<THREE.BufferGeometry>();
        const materials = new Set<THREE.Material>();

        scene.traverse((object) => {
          const mesh = object as THREE.Mesh;

          if (!mesh.isMesh) return;

          geometries.add(mesh.geometry);

          const meshMaterials = Array.isArray(mesh.material)
            ? mesh.material
            : [mesh.material];

          meshMaterials.forEach((material) => {
            materials.add(material);
          });
        });

        geometries.forEach((geometry) => geometry.dispose());
        materials.forEach((material) => material.dispose());

        textures.forEach((texture) => texture.dispose());
        loadedTextures = [];

        renderer.dispose();
        renderer.forceContextLoss();

        renderer.domElement.remove();
      };
    };

    // Load the Three.js scene only when the exhibition approaches.
    let near: IntersectionObserver | null = null;

    const handleFailure = (error: unknown) => {
      dispose();

      loadedTextures.forEach((texture) => texture.dispose());
      loadedTextures = [];

      if (!cancelled) {
        console.error('Three.js exhibition failed:', error);
        onFailRef.current(true);
      }
    };

    const launch = () => {
      if (started || cancelled) return;

      started = true;

      start().catch(handleFailure);
    };

    if (typeof IntersectionObserver !== 'undefined') {
      near = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;

          near?.disconnect();
          launch();
        },
        {
          rootMargin: '120% 0px',
        }
      );

      near.observe(section);
    } else {
      launch();
    }

    return () => {
      cancelled = true;

      near?.disconnect();

      dispose();

      loadedTextures.forEach((texture) => texture.dispose());
      loadedTextures = [];
    };
  }, []);

  // Navigate to a specific photograph.
  const go = (index: number) => {
    const section = root.current;

    if (
      !section ||
      index < 0 ||
      index > last
    ) {
      return;
    }

    const scrollDistance = Math.max(
      0,
      section.offsetHeight - window.innerHeight
    );

    const sectionTop =
      section.getBoundingClientRect().top + window.scrollY;

    const progress = last > 0 ? index / last : 0;

    window.scrollTo({
      top: sectionTop + scrollDistance * progress,
      behavior: 'smooth',
    });
  };

  // Lightbox navigation.
  const step = (by: number) => {
    setOpened((index) => {
      if (index === null || total === 0) return index;

      return (index + by + total) % total;
    });
  };

  // Keyboard navigation.
  const keys = (event: KeyboardEvent<HTMLDivElement>) => {
    if (
      event.key !== 'ArrowLeft' &&
      event.key !== 'ArrowRight'
    ) {
      return;
    }

    event.preventDefault();

    const forward =
      (event.key === 'ArrowRight') === (dir === 'ltr');

    step(forward ? 1 : -1);
  };

  const currentTitle =
    copy.titles[active] ?? copy.galleryTitle;

  const currentCategory =
    copy.categories[active] ?? copy.exhibition;

  return (
    <section
      id="gallery"
      ref={root}
      tabIndex={-1}
      className="hall"
      data-scene
      style={
        {
          '--hall-count': Math.max(1, total),
        } as CSSProperties
      }
    >
      <div className="hall__stage">

        {/* Exhibition header */}
        <header className="hall__header">

          <div className="hall__header-copy">
            <p className="hall__eyebrow">
              <span className="hall__eyebrow-line" />
              {copy.exhibition}
            </p>

            <h2 className="hall__heading">
              {copy.galleryTitle.replace('~', ' ')}
            </h2>
          </div>

          <p className="hall__header-note">
            {copy.placeholder}
          </p>

        </header>

        {/* Interactive Three.js gallery */}
        <div
          ref={host}
          className="hall__canvas"
          aria-hidden="true"
        />

        {/* Gallery controls */}
        <div className="hall__bar">

          <div className="hall__current">

            <p className="hall__current-category">
              {currentCategory}
            </p>

            <h3
              className="hall__title"
              aria-live="polite"
            >
              {currentTitle}
            </h3>

            <p className="hall__description">
              {copy.placeholder}
            </p>

          </div>

          <div className="hall__actions">

            <span className="hall__counter">
              <span>{pad(active + 1)}</span>
              <span className="hall__counter-divider">/</span>
              <span>{pad(total)}</span>
            </span>

            <div className="hall__arrows">

              <button
                type="button"
                className="hall__arrow"
                aria-label={copy.prev}
                disabled={active === 0}
                onClick={() => go(active - 1)}
              >
                <Icon
                  name="arrow"
                  className="rotate-180 rtl:rotate-0"
                />
              </button>

              <button
                type="button"
                className="hall__arrow"
                aria-label={copy.next}
                disabled={active === last}
                onClick={() => go(active + 1)}
              >
                <Icon
                  name="arrow"
                  className="rtl:rotate-180"
                />
              </button>

            </div>

            <button
              type="button"
              className="hall__view"
              onClick={() => setOpened(active)}
            >
              {copy.viewFrame}
              <Icon name="arrow" className="hall__view-icon" />
            </button>

          </div>

          {/* Photograph navigation */}
          <nav
            className="hall__filters"
            aria-label={copy.exhibition}
          >
            {copy.categories.map((name, index) => (
              <button
                key={`${name}-${index}`}
                type="button"
                aria-pressed={index === active}
                onClick={() => go(index)}
              >
                <span className="hall__filter-number">
                  {pad(index + 1)}
                </span>

                <span>{name}</span>
              </button>
            ))}
          </nav>

        </div>

      </div>

      {/* Photograph lightbox */}
      {opened !== null && galleryFrames[opened] && (
        <Modal
          id="hall-title"
          close={() => setOpened(null)}
          className="lightbox"
        >
          <div
            className="lightbox__content"
            onKeyDown={keys}
          >

            <div className="lightbox__bar">

              <div>
                <p className="lightbox__eyebrow">
                  {copy.categories[opened]}
                  {' · '}
                  {pad(opened + 1)} / {pad(total)}
                </p>

                <h2
                  id="hall-title"
                  className="lightbox__title"
                >
                  {copy.titles[opened]}
                </h2>
              </div>

              <button
                type="button"
                data-dialog-focus
                className="lightbox__close"
                aria-label={copy.close}
                onClick={() => setOpened(null)}
              >
                <Icon name="close" />
              </button>

            </div>

            <div className="lightbox__media">
              <Photo
                key={opened}
                image={galleryFrames[opened].image}
                eager
                alt={`${copy.titles[opened]}, ${copy.categories[opened]}`}
              />
            </div>

            <div className="lightbox__caption">

              <p>{copy.placeholder}</p>

              <div className="lightbox__nav">

                <button
                  type="button"
                  className="lightbox__nav-button"
                  aria-label={copy.prev}
                  onClick={() => step(-1)}
                >
                  <Icon
                    name="arrow"
                    className="rotate-180 rtl:rotate-0"
                  />
                </button>

                <button
                  type="button"
                  className="lightbox__nav-button"
                  aria-label={copy.next}
                  onClick={() => step(1)}
                >
                  <Icon
                    name="arrow"
                    className="rtl:rotate-180"
                  />
                </button>

              </div>

            </div>

          </div>
        </Modal>
      )}

    </section>
  );
}