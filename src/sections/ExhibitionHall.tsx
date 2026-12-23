import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from 'react';

import { useLocale } from '@/app/providers/LocaleProvider';
import { Icon } from '@/components/ui/Icon';
import { galleryFrames } from '@/data/gallery';
import { pad } from '@/utils/format';

import '@/styles/hall.css';

const total = galleryFrames.length;
const last = Math.max(0, total - 1);

type ExhibitionHallProps = {
  onFail: (failed: boolean) => void;
};

type ArtworkInfo = {
  title: string;
  photographer: string;
};

type ArtworkPrint = {
  image: import('three').Mesh;
  label: import('three').Group;
  side: number;
  z: number;
  width: number;
  height: number;
  labelHeight: number;
  labelGap: number;
};

type CameraTransition = {
  startedAt: number;
  duration: number;
  fromPosition: import('three').Vector3;
  toPosition: import('three').Vector3;
  fromTarget: import('three').Vector3;
  toTarget: import('three').Vector3;
  fromFov: number;
  toFov: number;
  onComplete?: () => void;
};

// ===========================================================
// DATA HELPERS
// ===========================================================

function asRecord(value: unknown): Record<string, unknown> {
  if (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value)
  ) {
    return value as Record<string, unknown>;
  }

  return {};
}

function readDisplayValue(value: unknown): string | undefined {
  if (typeof value === 'string' && value.trim()) {
    return value.trim();
  }

  if (typeof value === 'number') {
    return String(value);
  }

  const record = asRecord(value);

  for (const key of [
    'name',
    'fullName',
    'displayName',
    'title',
    'label',
  ]) {
    const candidate = record[key];

    if (
      typeof candidate === 'string' &&
      candidate.trim()
    ) {
      return candidate.trim();
    }
  }

  return undefined;
}

function firstDisplayValue(
  ...values: unknown[]
): string | undefined {
  for (const value of values) {
    const result = readDisplayValue(value);

    if (result) return result;
  }

  return undefined;
}

function getArtworkInfo(
  index: number,
  translatedTitle: string,
  isRtl: boolean
): ArtworkInfo {
  const frame = asRecord(galleryFrames[index]);
  const image = asRecord(frame.image);
  const photo = asRecord(frame.photo);
  const author = asRecord(frame.author);
  const credits = asRecord(frame.credits);

  const title =
    translatedTitle ||
    firstDisplayValue(
      frame.title,
      frame.name,
      frame.label,
      image.title,
      image.name
    ) ||
    `Artwork ${pad(index + 1)}`;

  const photographer = firstDisplayValue(
    frame.photographer,
    frame.photographerName,
    frame.photoBy,
    frame.artist,
    frame.artistName,
    frame.creator,
    frame.credit,
    frame.by,

    image.photographer,
    image.photographerName,
    image.photoBy,
    image.artist,
    image.author,
    image.credit,

    photo.photographer,
    photo.author,
    photo.artist,
    photo.credit,

    author.name,
    author.fullName,

    credits.photographer,
    credits.author,
    credits.credit
  );

  return {
    title,
    photographer:
      photographer ??
      (isRtl
        ? 'نام عکاس ثبت نشده'
        : 'Photographer not provided'),
  };
}

function getArtworkSrc(index: number) {
  const image = galleryFrames[index]?.image?.src;

  if (!image) return '';

  return `${import.meta.env.BASE_URL}images/${image}.webp`;
}

// ===========================================================
// COMPONENT
// ===========================================================

export function ExhibitionHall({
  onFail,
}: ExhibitionHallProps) {
  const root = useRef<HTMLElement>(null);
  const host = useRef<HTMLDivElement>(null);

  const onFailRef = useRef(onFail);
  const returnToGalleryRef = useRef<(() => void) | null>(null);

  const { copy, dir } = useLocale();

  // Keep the latest locale values without rebuilding
  // the complete Three.js scene on every React render.
  const copyRef = useRef(copy);
  const dirRef = useRef(dir);

  copyRef.current = copy;
  dirRef.current = dir;

  const [active, setActive] = useState(0);
  const [focused, setFocused] = useState<number | null>(null);
  const [sceneReady, setSceneReady] = useState(false);
  const [fallbackMode, setFallbackMode] = useState(false);

  const isFocused = focused !== null;

  // =========================================================
  // CALLBACK
  // =========================================================

  useEffect(() => {
    onFailRef.current = onFail;
  }, [onFail]);

  // =========================================================
  // LOCK SCROLL WITHOUT POSITION FIXED
  // =========================================================

  useEffect(() => {
    if (!isFocused) return;

    const html = document.documentElement;
    const body = document.body;

    const previous = {
      htmlOverflow: html.style.overflow,
      htmlOverscroll: html.style.overscrollBehavior,
      bodyOverflow: body.style.overflow,
      bodyOverscroll: body.style.overscrollBehavior,
      bodyPaddingRight: body.style.paddingRight,
    };

    const scrollbarWidth = Math.max(
      0,
      window.innerWidth - html.clientWidth
    );

    const currentPadding =
      Number.parseFloat(
        window.getComputedStyle(body).paddingRight
      ) || 0;

    html.style.overflow = 'hidden';
    html.style.overscrollBehavior = 'none';

    body.style.overflow = 'hidden';
    body.style.overscrollBehavior = 'none';

    // Preserve the viewport width when the scrollbar disappears.
    if (scrollbarWidth > 0) {
      body.style.paddingRight =
        `${currentPadding + scrollbarWidth}px`;
    }

    return () => {
      html.style.overflow = previous.htmlOverflow;
      html.style.overscrollBehavior =
        previous.htmlOverscroll;

      body.style.overflow = previous.bodyOverflow;
      body.style.overscrollBehavior =
        previous.bodyOverscroll;

      body.style.paddingRight =
        previous.bodyPaddingRight;
    };
  }, [isFocused]);

  // =========================================================
  // ESCAPE KEY
  // =========================================================

  useEffect(() => {
    if (focused === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;

      event.preventDefault();

      if (fallbackMode) {
        setFocused(null);
        return;
      }

      returnToGalleryRef.current?.();
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [focused, fallbackMode]);

  // =========================================================
  // THREE.JS SCENE
  // =========================================================

  useEffect(() => {
    const section = root.current;
    const box = host.current;

    if (!section || !box || total === 0) return;

    let cancelled = false;
    let disposed = false;

    let renderer: import('three').WebGLRenderer | null = null;
    let scene: import('three').Scene | null = null;
    let canvas: HTMLCanvasElement | null = null;

    let animationFrame = 0;

    let loadedTextures: import('three').Texture[] = [];

    let resizeObserver: ResizeObserver | null = null;

    let detachEvents = () => {};

    // =======================================================
    // DISPOSE
    // =======================================================

    const dispose = () => {
      if (disposed) return;

      disposed = true;

      cancelAnimationFrame(animationFrame);

      resizeObserver?.disconnect();

      detachEvents();

      if (scene) {
        const geometries = new Set<
          import('three').BufferGeometry
        >();

        const materials = new Set<
          import('three').Material
        >();

        scene.traverse((object) => {
          const mesh = object as import('three').Mesh;

          if (!mesh.isMesh) return;

          geometries.add(mesh.geometry);

          const meshMaterials = Array.isArray(mesh.material)
            ? mesh.material
            : [mesh.material];

          meshMaterials.forEach((material) => {
            materials.add(material);
          });
        });

        geometries.forEach((geometry) => {
          geometry.dispose();
        });

        materials.forEach((material) => {
          material.dispose();
        });
      }

      loadedTextures.forEach((texture) => {
        texture.dispose();
      });

      loadedTextures = [];

      renderer?.dispose();
      renderer?.forceContextLoss();

      canvas?.remove();

      renderer = null;
      scene = null;
      canvas = null;

      returnToGalleryRef.current = null;
    };

    // =======================================================
    // FALLBACK TEXTURE
    // =======================================================

    const createFallbackTexture = (
      THREE: typeof import('three'),
      index: number
    ) => {
      const textureCanvas = document.createElement('canvas');

      textureCanvas.width = 640;
      textureCanvas.height = 480;

      const context = textureCanvas.getContext('2d');

      if (context) {
        const gradient = context.createLinearGradient(
          0,
          0,
          640,
          480
        );

        gradient.addColorStop(0, '#9a8060');
        gradient.addColorStop(0.5, '#d0b894');
        gradient.addColorStop(1, '#51483a');

        context.fillStyle = gradient;
        context.fillRect(0, 0, 640, 480);

        context.strokeStyle = 'rgba(255,255,255,0.3)';
        context.lineWidth = 2;

        context.beginPath();
        context.arc(320, 220, 100, 0, Math.PI * 2);
        context.stroke();

        context.beginPath();
        context.arc(320, 220, 145, 0, Math.PI * 2);
        context.stroke();

        context.fillStyle = '#f1e7d5';
        context.font = '500 30px Georgia';
        context.textAlign = 'center';

        context.fillText(
          `ARTWORK ${pad(index + 1)}`,
          320,
          410
        );
      }

      const texture = new THREE.CanvasTexture(textureCanvas);

      texture.colorSpace = THREE.SRGBColorSpace;

      return texture;
    };

    // =======================================================
    // LOAD PHOTOS
    // =======================================================

    const loadTextures = async (
      THREE: typeof import('three')
    ) => {
      const loader = new THREE.TextureLoader();

      return Promise.all(
        galleryFrames.map(async (_, index) => {
          try {
            const src = getArtworkSrc(index);

            if (!src) {
              throw new Error('Artwork image path is empty.');
            }

            return await loader.loadAsync(src);
          } catch (error) {
            console.warn(
              `Artwork ${index + 1} could not be loaded:`,
              error
            );

            return createFallbackTexture(THREE, index);
          }
        })
      );
    };

    // =======================================================
    // CREATE ARTWORK LABEL TEXTURE
    // =======================================================

    const createLabelTexture = (
      THREE: typeof import('three'),
      info: ArtworkInfo,
      index: number
    ) => {
      const labelCanvas = document.createElement('canvas');

      labelCanvas.width = 1200;
      labelCanvas.height = 220;

      const context = labelCanvas.getContext('2d');

      if (context) {
        const rtl = dirRef.current === 'rtl';

        context.clearRect(
          0,
          0,
          labelCanvas.width,
          labelCanvas.height
        );

        context.fillStyle = '#25241f';

        context.fillRect(
          0,
          0,
          labelCanvas.width,
          labelCanvas.height
        );

        context.strokeStyle = '#b69a72';
        context.lineWidth = 5;

        context.strokeRect(
          4,
          4,
          labelCanvas.width - 8,
          labelCanvas.height - 8
        );

        context.textBaseline = 'middle';
        context.textAlign = 'center';
        context.direction = rtl ? 'rtl' : 'ltr';

        // Artwork number.
        context.fillStyle = '#d3b994';
        context.font = '600 30px Arial';

        context.fillText(
          pad(index + 1),
          90,
          68
        );

        // Artwork title.
        context.fillStyle = '#f4f0e8';
        context.font = '600 43px Arial';

        context.fillText(
          info.title,
          620,
          75,
          1050
        );

        // Photographer line.
        context.fillStyle = '#c1ad8e';
        context.font = '400 29px Arial';

        const photographerText = rtl
          ? `عکاس: ${info.photographer}`
          : `PHOTO BY: ${info.photographer}`;

        context.fillText(
          photographerText,
          620,
          164,
          1080
        );
      }

      const texture = new THREE.CanvasTexture(labelCanvas);

      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 4;

      return texture;
    };

    // =======================================================
    // INITIALIZE
    // =======================================================

    const start = async () => {
      const THREE = await import('three');

      if (cancelled) return;

      const textures = await loadTextures(THREE);

      loadedTextures = textures;

      if (cancelled) {
        textures.forEach((texture) => texture.dispose());
        loadedTextures = [];
        return;
      }

      // =====================================================
      // RENDERER
      // =====================================================

      const rendererInstance = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });

      renderer = rendererInstance;

      rendererInstance.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, 1.5)
      );

      rendererInstance.setClearColor(0x191a18, 1);

      rendererInstance.outputColorSpace =
        THREE.SRGBColorSpace;

      rendererInstance.toneMapping =
        THREE.ACESFilmicToneMapping;

      rendererInstance.toneMappingExposure = 1.18;

      // =====================================================
      // SCENE
      // =====================================================

      const sceneInstance = new THREE.Scene();

      scene = sceneInstance;

      sceneInstance.background = new THREE.Color(0x191a18);

      const corridorLength = Math.max(
        22,
        total * 7 + 14
      );

      const corridorCenter =
        -((total - 1) * 7) / 2;

      const endZ =
        -((total - 1) * 7 + 6);

      sceneInstance.fog = new THREE.Fog(
        0x191a18,
        24,
        corridorLength + 28
      );

      // =====================================================
      // CAMERA
      // =====================================================

      const camera = new THREE.PerspectiveCamera(
        40,
        1,
        0.1,
        corridorLength + 50
      );

      camera.up.set(0, 1, 0);

      // =====================================================
      // LIGHTING
      // =====================================================

      sceneInstance.add(
        new THREE.AmbientLight(0xffffff, 1.3)
      );

      const hemisphere = new THREE.HemisphereLight(
        0xfff3df,
        0x242522,
        1.3
      );

      sceneInstance.add(hemisphere);

      const directional = new THREE.DirectionalLight(
        0xffe6c6,
        1.65
      );

      directional.position.set(-2, 6, 4);

      sceneInstance.add(directional);

      const softFill = new THREE.DirectionalLight(
        0xd8d9dc,
        0.35
      );

      softFill.position.set(3, 3, -6);

      sceneInstance.add(softFill);

      // =====================================================
      // MATERIALS
      // =====================================================

      const wallMaterial = new THREE.MeshStandardMaterial({
        color: 0xd9d0c0,
        roughness: 0.94,
      });

      const floorMaterial = new THREE.MeshStandardMaterial({
        color: 0x292a27,
        roughness: 0.82,
        metalness: 0.08,
      });

      const runnerMaterial = new THREE.MeshStandardMaterial({
        color: 0x35342f,
        roughness: 0.72,
        metalness: 0.12,
      });

      const ceilingMaterial = new THREE.MeshStandardMaterial({
        color: 0x242521,
        roughness: 1,
      });

      const baseboardMaterial =
        new THREE.MeshStandardMaterial({
          color: 0x786f60,
          roughness: 0.62,
          metalness: 0.18,
        });

      const frameMaterial = new THREE.MeshStandardMaterial({
        color: 0x24221e,
        roughness: 0.38,
        metalness: 0.42,
      });

      const metalMaterial = new THREE.MeshStandardMaterial({
        color: 0xb69a70,
        roughness: 0.3,
        metalness: 0.76,
      });

      const darkMetalMaterial =
        new THREE.MeshStandardMaterial({
          color: 0x37342d,
          roughness: 0.38,
          metalness: 0.65,
        });

      const paperMaterial = new THREE.MeshStandardMaterial({
        color: 0xf3efe7,
        roughness: 0.96,
      });

      const woodMaterial = new THREE.MeshStandardMaterial({
        color: 0x594634,
        roughness: 0.66,
      });

      const ledMaterial = new THREE.MeshStandardMaterial({
        color: 0xffe4bd,
        emissive: 0xffc777,
        emissiveIntensity: 1.3,
        roughness: 0.35,
      });

      // =====================================================
      // ARCHITECTURE HELPER
      // =====================================================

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
          new THREE.BoxGeometry(
            width,
            height,
            depth
          ),
          material
        );

        mesh.position.set(x, y, z);

        sceneInstance.add(mesh);

        return mesh;
      };

      // =====================================================
      // FLOOR
      // =====================================================

      addBox(
        8.5,
        0.16,
        corridorLength,
        floorMaterial,
        0,
        -0.08,
        corridorCenter
      );

      addBox(
        2.25,
        0.012,
        corridorLength - 1.2,
        runnerMaterial,
        0,
        0.009,
        corridorCenter
      );

      [-1.15, 1.15].forEach((x) => {
        addBox(
          0.025,
          0.012,
          corridorLength - 1.2,
          metalMaterial,
          x,
          0.016,
          corridorCenter
        );
      });

      // =====================================================
      // CEILING
      // =====================================================

      addBox(
        8.5,
        0.12,
        corridorLength,
        ceilingMaterial,
        0,
        4.65,
        corridorCenter
      );

      [-2.65, 2.65].forEach((x) => {
        addBox(
          0.035,
          0.025,
          corridorLength - 1.4,
          ledMaterial,
          x,
          4.555,
          corridorCenter
        );
      });

      [-1.15, 1.15].forEach((x) => {
        addBox(
          0.055,
          0.055,
          corridorLength - 1,
          metalMaterial,
          x,
          4.49,
          corridorCenter
        );
      });

      // =====================================================
      // WALLS
      // =====================================================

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

      [-1, 1].forEach((side) => {
        addBox(
          0.08,
          0.2,
          corridorLength,
          baseboardMaterial,
          side * 4.15,
          0.1,
          corridorCenter
        );

        addBox(
          0.045,
          0.055,
          corridorLength - 1,
          metalMaterial,
          side * 4.12,
          3.98,
          corridorCenter
        );
      });

      // =====================================================
      // END WALL
      // =====================================================

      addBox(
        8.5,
        4.7,
        0.16,
        wallMaterial,
        0,
        2.3,
        endZ
      );

      const endFrame = new THREE.Group();

      const endBacking = new THREE.Mesh(
        new THREE.BoxGeometry(2.9, 2.8, 0.13),
        frameMaterial
      );

      endFrame.add(endBacking);

      const endPaper = new THREE.Mesh(
        new THREE.PlaneGeometry(2.65, 2.55),
        paperMaterial
      );

      endPaper.position.z = 0.071;

      endFrame.add(endPaper);

      const abstractCircle = new THREE.Mesh(
        new THREE.CircleGeometry(0.78, 64),
        new THREE.MeshBasicMaterial({
          color: 0x756653,
          toneMapped: false,
        })
      );

      abstractCircle.position.set(0, 0.1, 0.078);

      endFrame.add(abstractCircle);

      const abstractRing = new THREE.Mesh(
        new THREE.TorusGeometry(
          0.93,
          0.025,
          12,
          96
        ),
        metalMaterial
      );

      abstractRing.position.set(0, 0.1, 0.095);

      endFrame.add(abstractRing);

      endFrame.position.set(
        0,
        2.45,
        endZ + 0.12
      );

      sceneInstance.add(endFrame);

      // =====================================================
      // BENCHES
      // =====================================================

      const addBench = (x: number, z: number) => {
        const bench = new THREE.Group();

        const seat = new THREE.Mesh(
          new THREE.BoxGeometry(0.72, 0.13, 1.55),
          woodMaterial
        );

        seat.position.y = 0.48;

        bench.add(seat);

        [-0.57, 0.57].forEach((legZ) => {
          [-0.24, 0.24].forEach((legX) => {
            const leg = new THREE.Mesh(
              new THREE.BoxGeometry(
                0.075,
                0.45,
                0.075
              ),
              darkMetalMaterial
            );

            leg.position.set(
              legX,
              0.225,
              legZ
            );

            bench.add(leg);
          });
        });

        bench.position.set(x, 0, z);

        sceneInstance.add(bench);
      };

      for (let i = 0; i < Math.floor(total / 2); i++) {
        const side = i % 2 === 0 ? -1 : 1;

        addBench(
          side * 2.75,
          -(i * 14 + 3.5)
        );
      }

      // =====================================================
      // ARTWORKS
      // =====================================================

      const prints: ArtworkPrint[] = [];

      const hitAreas: THREE.Mesh[] = [];

      const labels: THREE.Group[] = [];

      const hitMaterial = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0,
        colorWrite: false,
        depthWrite: false,
        side: THREE.DoubleSide,
      });

      textures.forEach((texture, index) => {
        texture.colorSpace = THREE.SRGBColorSpace;

        texture.anisotropy = Math.min(
          rendererInstance.capabilities.getMaxAnisotropy(),
          8
        );

        const imageAspect =
          texture.image?.width && texture.image?.height
            ? texture.image.width / texture.image.height
            : 1.35;

        const maxImageWidth = 2.65;
        const maxImageHeight = 2.15;

        let imageWidth = maxImageWidth;
        let imageHeight = imageWidth / imageAspect;

        if (imageHeight > maxImageHeight) {
          imageHeight = maxImageHeight;
          imageWidth = imageHeight * imageAspect;
        }

        const mountPadding = 0.2;

        const mountWidth =
          imageWidth + mountPadding * 2;

        const mountHeight =
          imageHeight + mountPadding * 2;

        const frameWidth = mountWidth + 0.14;
        const frameHeight = mountHeight + 0.14;

        const side = index % 2 === 0 ? -1 : 1;
        const z = -index * 7;

        const frame = new THREE.Group();

        // -------------------------------------------------
        // FRAME BACKING
        // -------------------------------------------------

        const backing = new THREE.Mesh(
          new THREE.BoxGeometry(
            frameWidth,
            frameHeight,
            0.1
          ),
          frameMaterial
        );

        frame.add(backing);

        // -------------------------------------------------
        // PAPER MOUNT
        // -------------------------------------------------

        const mount = new THREE.Mesh(
          new THREE.PlaneGeometry(
            mountWidth,
            mountHeight
          ),
          paperMaterial
        );

        mount.position.z = 0.055;

        frame.add(mount);

        // -------------------------------------------------
        // PHOTO
        // -------------------------------------------------

        const image = new THREE.Mesh(
          new THREE.PlaneGeometry(
            imageWidth,
            imageHeight
          ),
          new THREE.MeshBasicMaterial({
            map: texture,
            toneMapped: false,
            side: THREE.DoubleSide,
          })
        );

        image.position.z = 0.063;

        frame.add(image);

        // -------------------------------------------------
        // METAL FRAME EDGES
        // -------------------------------------------------

        const edge = 0.065;

        const top = new THREE.Mesh(
          new THREE.BoxGeometry(
            frameWidth,
            edge,
            0.12
          ),
          metalMaterial
        );

        top.position.set(
          0,
          frameHeight / 2 - edge / 2,
          0.066
        );

        const bottom = new THREE.Mesh(
          new THREE.BoxGeometry(
            frameWidth,
            edge,
            0.12
          ),
          metalMaterial
        );

        bottom.position.set(
          0,
          -frameHeight / 2 + edge / 2,
          0.066
        );

        const left = new THREE.Mesh(
          new THREE.BoxGeometry(
            edge,
            frameHeight,
            0.12
          ),
          metalMaterial
        );

        left.position.set(
          -frameWidth / 2 + edge / 2,
          0,
          0.066
        );

        const right = new THREE.Mesh(
          new THREE.BoxGeometry(
            edge,
            frameHeight,
            0.12
          ),
          metalMaterial
        );

        right.position.set(
          frameWidth / 2 - edge / 2,
          0,
          0.066
        );

        frame.add(top, bottom, left, right);

        // -------------------------------------------------
        // FRAME POSITION
        // -------------------------------------------------

        frame.position.set(
          side * 4.08,
          2.1,
          z
        );

        frame.rotation.y =
          side === -1
            ? Math.PI / 2
            : -Math.PI / 2;

        sceneInstance.add(frame);

        // -------------------------------------------------
        // LABEL
        // -------------------------------------------------

        const labelHeight = 0.46;
        const labelGap = 0.14;

        const labelWidth = Math.min(
          frameWidth,
          2.8
        );

        const labelGroup = new THREE.Group();

        const labelBacking = new THREE.Mesh(
          new THREE.BoxGeometry(
            labelWidth,
            labelHeight,
            0.055
          ),
          darkMetalMaterial
        );

        labelGroup.add(labelBacking);

        const info = getArtworkInfo(
          index,
          copyRef.current.titles[index] ?? '',
          dirRef.current === 'rtl'
        );

        const labelTexture = createLabelTexture(
          THREE,
          info,
          index
        );

        loadedTextures.push(labelTexture);

        const labelText = new THREE.Mesh(
          new THREE.PlaneGeometry(
            labelWidth - 0.08,
            labelHeight - 0.08
          ),
          new THREE.MeshBasicMaterial({
            map: labelTexture,
            transparent: true,
            toneMapped: false,
            side: THREE.DoubleSide,
            depthWrite: false,
          })
        );

        labelText.position.z = 0.031;

        labelGroup.add(labelText);

        // Center the label below the frame.
        labelGroup.position.set(
          0,
          -(frameHeight / 2 + labelGap + labelHeight / 2),
          0.09
        );

        labelGroup.visible = false;

        frame.add(labelGroup);

        labels.push(labelGroup);

        // -------------------------------------------------
        // HIT AREA
        //
        // Includes both photograph and its label.
        // Clicking the label also selects the photograph.
        // -------------------------------------------------

        const hitHeight =
          frameHeight + labelGap + labelHeight + 0.1;

        const hitArea = new THREE.Mesh(
          new THREE.PlaneGeometry(
            Math.max(frameWidth + 0.24, labelWidth + 0.2),
            hitHeight
          ),
          hitMaterial
        );

        hitArea.position.set(
          0,
          -(labelGap + labelHeight) / 2,
          0.16
        );

        hitArea.userData.artworkIndex = index;

        frame.add(hitArea);

        hitAreas.push(hitArea);

        // -------------------------------------------------
        // PRINT DATA
        // -------------------------------------------------

        prints.push({
          image,
          label: labelGroup,
          side,
          z,
          width: frameWidth,
          height: frameHeight,
          labelHeight,
          labelGap,
        });

        // -------------------------------------------------
        // SPOTLIGHT
        // -------------------------------------------------

        const spotlight = new THREE.SpotLight(
          0xffe7c7,
          20,
          12,
          Math.PI / 6,
          0.72,
          1.4
        );

        spotlight.position.set(
          side * 2.6,
          4.35,
          z + 1.1
        );

        spotlight.target.position.set(
          side * 4,
          2.05,
          z
        );

        sceneInstance.add(spotlight);
        sceneInstance.add(spotlight.target);

        const housing = new THREE.Mesh(
          new THREE.CylinderGeometry(
            0.07,
            0.11,
            0.18,
            16
          ),
          darkMetalMaterial
        );

        housing.position.set(
          side * 2.6,
          4.34,
          z + 1.1
        );

        sceneInstance.add(housing);

        const reflector = new THREE.Mesh(
          new THREE.CylinderGeometry(
            0.035,
            0.06,
            0.018,
            16
          ),
          ledMaterial
        );

        reflector.position.set(
          side * 2.6,
          4.245,
          z + 1.1
        );

        sceneInstance.add(reflector);
      });

      // =====================================================
      // GALLERY CAMERA VIEWS
      // =====================================================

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

      // =====================================================
      // CAMERA STATE
      // =====================================================

      let selectedArtwork: number | null = null;

      let pinnedProgress = 0;

      let cameraTransition: CameraTransition | null = null;

      const currentLookTarget =
        views[0].target.clone();

      const pointer = new THREE.Vector2();

      const raycaster = new THREE.Raycaster();

      let hoveredArtwork: number | null = null;

      // =====================================================
      // SCROLL PROGRESS
      // =====================================================

      const getScrollProgress = () => {
        if (last === 0) return 0;

        const rect = section.getBoundingClientRect();

        const scrollDistance = Math.max(
          1,
          section.offsetHeight - window.innerHeight
        );

        return THREE.MathUtils.clamp(
          (-rect.top / scrollDistance) * last,
          0,
          last
        );
      };

      // =====================================================
      // CAMERA VIEW AT SCROLL POSITION
      // =====================================================

      const getViewAtProgress = (progress: number) => {
        const safeProgress = THREE.MathUtils.clamp(
          progress,
          0,
          last
        );

        if (last === 0) {
          return {
            eye: views[0].eye.clone(),
            target: views[0].target.clone(),
          };
        }

        const segment = Math.min(
          last - 1,
          Math.floor(safeProgress)
        );

        const nextSegment = Math.min(
          segment + 1,
          last
        );

        const blend = THREE.MathUtils.smoothstep(
          safeProgress - segment,
          0,
          1
        );

        return {
          eye: views[segment].eye.clone().lerp(
            views[nextSegment].eye,
            blend
          ),

          target: views[segment].target.clone().lerp(
            views[nextSegment].target,
            blend
          ),
        };
      };

      // =====================================================
      // NORMAL GALLERY CAMERA
      // =====================================================

      const applyGalleryCamera = () => {
        if (
          selectedArtwork !== null ||
          cameraTransition !== null
        ) {
          return;
        }

        const view = getViewAtProgress(
          getScrollProgress()
        );

        camera.position.copy(view.eye);

        currentLookTarget.copy(view.target);

        camera.lookAt(currentLookTarget);

        camera.updateMatrixWorld(true);

        sceneInstance.updateMatrixWorld(true);
      };

      // =====================================================
      // FIT CAMERA TO PHOTO AND LABEL
      // =====================================================

      const getFocusView = (print: ArtworkPrint) => {
        sceneInstance.updateMatrixWorld(true);

        // Read the real world transform of the artwork.
        // This works for both left and right wall paintings.
        const imagePosition = print.image.getWorldPosition(
          new THREE.Vector3()
        );

        const imageQuaternion = print.image.getWorldQuaternion(
          new THREE.Quaternion()
        );

        // The local +Z direction is the front of the image.
        const frontNormal = new THREE.Vector3(0, 0, 1)
          .applyQuaternion(imageQuaternion)
          .normalize();

        // The label extends below the frame.
        // Shift the target down so both stay in view.
        const labelExtension =
          print.labelGap + print.labelHeight;

        const target = imagePosition.clone();

        target.y -= labelExtension / 2;

        const focusDistance = 4.1;

        // Position camera in front of the actual image surface.
        const position = target.clone().addScaledVector(
          frontNormal,
          focusDistance
        );

        // Total vertical content includes the label.
        const totalHeight =
          print.height +
          print.labelGap +
          print.labelHeight;

        const padding = 1.12;

        const halfHeight =
          (totalHeight * 0.5 * padding) /
          focusDistance;

        const halfWidth =
          (print.width * 0.5 * padding) /
          (focusDistance * Math.max(camera.aspect, 0.1));

        const requiredTangent = Math.max(
          halfHeight,
          halfWidth
        );

        const requiredFov = THREE.MathUtils.radToDeg(
          2 * Math.atan(requiredTangent)
        );

        const fov = THREE.MathUtils.clamp(
          requiredFov + 3,
          38,
          86
        );

        return {
          position,
          target,
          fov,
        };
      };

      // =====================================================
      // CAMERA ANIMATION
      // =====================================================

      const animateCameraTo = (
        position: THREE.Vector3,
        target: THREE.Vector3,
        duration: number,
        fov: number,
        onComplete?: () => void
      ) => {
        cameraTransition = {
          startedAt: performance.now(),
          duration,

          fromPosition: camera.position.clone(),
          toPosition: position.clone(),

          fromTarget: currentLookTarget.clone(),
          toTarget: target.clone(),

          fromFov: camera.fov,
          toFov: fov,

          onComplete,
        };
      };

      // =====================================================
      // HOVER LABEL
      // =====================================================

      const setHoveredArtwork = (
        index: number | null
      ) => {
        if (hoveredArtwork === index) return;

        hoveredArtwork = index;

        labels.forEach((label, labelIndex) => {
          label.visible = labelIndex === index;
        });

        rendererInstance.domElement.style.cursor =
          index === null ? 'grab' : 'pointer';
      };

      // =====================================================
      // OPEN ARTWORK
      // =====================================================

      const focusArtwork = (index: number) => {
        if (
          selectedArtwork !== null ||
          cameraTransition !== null ||
          index < 0 ||
          index >= prints.length
        ) {
          return;
        }

        const print = prints[index];

        if (!print) return;

        // Make sure camera and object matrices are current.
        applyGalleryCamera();

        sceneInstance.updateMatrixWorld(true);

        // Store the exact gallery scroll position.
        pinnedProgress = getScrollProgress();

        selectedArtwork = index;

        pointer.set(0, 0);

        // Keep the selected artwork label visible.
        setHoveredArtwork(index);

        setActive(index);
        setFocused(index);

        rendererInstance.domElement.style.cursor =
          'default';

        // Camera placement is derived from the artwork's
        // actual world orientation, not a hard-coded side.
        const focus = getFocusView(print);

        animateCameraTo(
          focus.position,
          focus.target,
          1350,
          focus.fov
        );
      };

      // =====================================================
      // BACK TO GALLERY
      // =====================================================

      returnToGalleryRef.current = () => {
        if (
          selectedArtwork === null ||
          cameraTransition !== null
        ) {
          return;
        }

        const view = getViewAtProgress(pinnedProgress);

        animateCameraTo(
          view.eye,
          view.target,
          1100,
          40,
          () => {
            selectedArtwork = null;

            pointer.set(0, 0);

            setHoveredArtwork(null);

            setFocused(null);

            rendererInstance.domElement.style.cursor =
              'grab';
          }
        );
      };

      // =====================================================
      // POINTER COORDINATES
      // =====================================================

      const updatePointer = (
        clientX: number,
        clientY: number
      ) => {
        const rect =
          rendererInstance.domElement.getBoundingClientRect();

        if (rect.width <= 0 || rect.height <= 0) return;

        pointer.set(
          ((clientX - rect.left) / rect.width) * 2 - 1,
          -(((clientY - rect.top) / rect.height) * 2 - 1)
        );
      };

      // =====================================================
      // RAYCAST
      // =====================================================

      const pickArtwork = () => {
        camera.updateMatrixWorld(true);

        sceneInstance.updateMatrixWorld(true);

        raycaster.setFromCamera(pointer, camera);

        const intersections =
          raycaster.intersectObjects(hitAreas, false);

        return intersections[0] ?? null;
      };

      // =====================================================
      // POINTER MOVE
      // =====================================================

      const handlePointerMove = (event: PointerEvent) => {
        if (
          selectedArtwork !== null ||
          cameraTransition !== null
        ) {
          return;
        }

        updatePointer(
          event.clientX,
          event.clientY
        );

        applyGalleryCamera();

        const hit = pickArtwork();

        const index =
          hit?.object.userData.artworkIndex;

        if (
          typeof index === 'number' &&
          Number.isInteger(index)
        ) {
          setHoveredArtwork(index);
        } else {
          setHoveredArtwork(null);
        }
      };

      // =====================================================
      // POINTER LEAVE
      // =====================================================

      const handlePointerLeave = () => {
        if (selectedArtwork !== null) return;

        pointer.set(0, 0);

        setHoveredArtwork(null);
      };

      // =====================================================
      // CLICK ARTWORK
      // =====================================================

      const handleCanvasClick = (event: MouseEvent) => {
        if (
          selectedArtwork !== null ||
          cameraTransition !== null
        ) {
          return;
        }

        event.preventDefault();

        updatePointer(
          event.clientX,
          event.clientY
        );

        applyGalleryCamera();

        const hit = pickArtwork();

        if (!hit) {
          setHoveredArtwork(null);
          return;
        }

        const index =
          hit.object.userData.artworkIndex;

        if (
          typeof index === 'number' &&
          Number.isInteger(index)
        ) {
          focusArtwork(index);
        }
      };

      // =====================================================
      // RENDER LOOP
      // =====================================================

      const tick = (time: number) => {
        if (cancelled || disposed) return;

        animationFrame = requestAnimationFrame(tick);

        // -------------------------------------------------
        // CAMERA TRANSITION
        // -------------------------------------------------

        if (cameraTransition) {
          const transition = cameraTransition;

          const elapsed =
            time - transition.startedAt;

          const progress = THREE.MathUtils.clamp(
            elapsed / transition.duration,
            0,
            1
          );

          const eased =
            progress < 0.5
              ? 4 * progress * progress * progress
              : 1 -
                Math.pow(-2 * progress + 2, 3) / 2;

          camera.position.lerpVectors(
            transition.fromPosition,
            transition.toPosition,
            eased
          );

          currentLookTarget.lerpVectors(
            transition.fromTarget,
            transition.toTarget,
            eased
          );

          camera.fov =
            transition.fromFov +
            (transition.toFov - transition.fromFov) *
              eased;

          camera.updateProjectionMatrix();

          if (progress >= 1) {
            camera.position.copy(
              transition.toPosition
            );

            currentLookTarget.copy(
              transition.toTarget
            );

            camera.fov = transition.toFov;

            camera.updateProjectionMatrix();

            cameraTransition = null;

            transition.onComplete?.();
          }
        }

        // -------------------------------------------------
        // NORMAL GALLERY CAMERA
        // -------------------------------------------------

        else if (selectedArtwork === null) {
          const view = getViewAtProgress(
            getScrollProgress()
          );

          camera.position.copy(view.eye);

          currentLookTarget.copy(view.target);
        }

        camera.lookAt(currentLookTarget);

        camera.updateMatrixWorld(true);

        rendererInstance.render(
          sceneInstance,
          camera
        );
      };

      // =====================================================
      // RESIZE
      // =====================================================

      const resize = () => {
        const width = Math.max(1, box.clientWidth);
        const height = Math.max(1, box.clientHeight);

        rendererInstance.setSize(
          width,
          height,
          false
        );

        camera.aspect = width / height;

        camera.updateProjectionMatrix();
      };

      // =====================================================
      // UPDATE ACTIVE ARTWORK
      // =====================================================

      const updateActive = () => {
        if (selectedArtwork !== null) return;

        const index = Math.round(
          getScrollProgress()
        );

        setActive((previous) =>
          previous === index ? previous : index
        );
      };

      // =====================================================
      // MOUNT CANVAS
      // =====================================================

      canvas = rendererInstance.domElement;

      canvas.style.display = 'block';
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      canvas.style.cursor = 'grab';
      canvas.style.touchAction = 'pan-y';

      box.appendChild(canvas);

      // =====================================================
      // EVENTS
      // =====================================================

      canvas.addEventListener(
        'pointermove',
        handlePointerMove
      );

      canvas.addEventListener(
        'pointerleave',
        handlePointerLeave
      );

      canvas.addEventListener(
        'click',
        handleCanvasClick
      );

      window.addEventListener(
        'scroll',
        updateActive,
        { passive: true }
      );

      window.addEventListener(
        'resize',
        resize
      );

      detachEvents = () => {
        canvas?.removeEventListener(
          'pointermove',
          handlePointerMove
        );

        canvas?.removeEventListener(
          'pointerleave',
          handlePointerLeave
        );

        canvas?.removeEventListener(
          'click',
          handleCanvasClick
        );

        window.removeEventListener(
          'scroll',
          updateActive
        );

        window.removeEventListener(
          'resize',
          resize
        );
      };

      // =====================================================
      // RESIZE OBSERVER
      // =====================================================

      if (typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(resize);

        resizeObserver.observe(box);
      }

      resize();

      updateActive();

      // =====================================================
      // INITIAL CAMERA
      // =====================================================

      const initialView = getViewAtProgress(
        getScrollProgress()
      );

      camera.position.copy(initialView.eye);

      currentLookTarget.copy(initialView.target);

      camera.lookAt(currentLookTarget);

      camera.updateProjectionMatrix();
      camera.updateMatrixWorld(true);

      // =====================================================
      // START RENDERING
      // =====================================================

      animationFrame = requestAnimationFrame(tick);

      setSceneReady(true);

      onFailRef.current(false);
    };

    // =======================================================
    // ERROR HANDLING
    // =======================================================

    const handleFailure = (error: unknown) => {
      console.error(
        'Exhibition Hall initialization failed:',
        error
      );

      dispose();

      if (cancelled) return;

      setFallbackMode(true);
      setSceneReady(true);

      // The internal fallback is available.
      onFailRef.current(false);
    };

    start().catch(handleFailure);

    return () => {
      cancelled = true;

      dispose();

      returnToGalleryRef.current = null;
    };
  }, []);

  // =========================================================
  // NAVIGATION
  // =========================================================

  const go = (index: number) => {
    const section = root.current;

    if (
      !section ||
      index < 0 ||
      index > last ||
      focused !== null
    ) {
      return;
    }

    const scrollDistance = Math.max(
      0,
      section.offsetHeight - window.innerHeight
    );

    const sectionTop =
      section.getBoundingClientRect().top +
      window.scrollY;

    const progress =
      last > 0 ? index / last : 0;

    window.scrollTo({
      top: sectionTop + scrollDistance * progress,
      behavior: 'smooth',
    });
  };

  // =========================================================
  // BACK BUTTON
  // =========================================================

  const handleBack = () => {
    if (fallbackMode) {
      setFocused(null);
      return;
    }

    returnToGalleryRef.current?.();
  };

  // =========================================================
  // DISPLAY INFORMATION
  // =========================================================

  const currentTitle =
    copy.titles[active] ?? copy.galleryTitle;

  const currentCategory =
    copy.categories[active] ?? copy.exhibition;

  const currentProgress =
    total > 1
      ? ((active + 1) / total) * 100
      : 100;

  const focusedTitle =
    focused !== null
      ? copy.titles[focused] ?? copy.galleryTitle
      : '';

  const focusedInfo =
    focused !== null
      ? getArtworkInfo(
          focused,
          focusedTitle,
          dir === 'rtl'
        )
      : null;

  // =========================================================
  // UI
  // =========================================================

  return (
    <section
      id="gallery"
      ref={root}
      tabIndex={-1}
      className="hall"
      data-scene
      data-focused={focused !== null}
      style={
        {
          '--hall-count': Math.max(1, total),
        } as CSSProperties
      }
    >
      <div className="hall__stage">

        {/* HEADER */}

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

          <div className="hall__header-note">
            <span className="hall__note-mark" />
            <p>{copy.placeholder}</p>
          </div>
        </header>

        {/* VISUAL */}

        <div className="hall__visual">

          {!fallbackMode && (
            <div
              ref={host}
              className="hall__canvas"
              aria-label="Interactive 3D art gallery"
            />
          )}

          {!fallbackMode && !sceneReady && (
            <div className="hall__loading">
              <span className="hall__loading-spinner" />

              <p>
                {dir === 'rtl'
                  ? 'در حال آماده‌سازی گالری...'
                  : 'Preparing the exhibition...'}
              </p>
            </div>
          )}

          {/* STATIC FALLBACK */}

          {fallbackMode && (
            <div className="hall__fallback">
              {focused === null ? (
                <div className="hall__fallback-grid">
                  {galleryFrames.map((frame, index) => {
                    const title =
                      copy.titles[index] ??
                      `${copy.exhibition} ${pad(index + 1)}`;

                    const info = getArtworkInfo(
                      index,
                      title,
                      dir === 'rtl'
                    );

                    return (
                      <button
                        key={`${frame.image.src}-${index}`}
                        type="button"
                        className="hall__fallback-card"
                        onClick={() => {
                          setActive(index);
                          setFocused(index);
                        }}
                      >
                        <img
                          src={getArtworkSrc(index)}
                          alt={info.title}
                          loading="lazy"
                          onError={(event) => {
                            event.currentTarget.style.opacity = '0';
                          }}
                        />

                        <span className="hall__fallback-label">
                          <strong>{info.title}</strong>
                          <small>
                            {dir === 'rtl' ? 'عکاس' : 'PHOTO BY'}:
                            {' '}
                            {info.photographer}
                          </small>
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="hall__fallback-focus">
                  <img
                    src={getArtworkSrc(focused)}
                    alt={focusedTitle}
                    onError={(event) => {
                      event.currentTarget.style.opacity = '0';
                    }}
                  />

                  {focusedInfo && (
                    <div className="hall__fallback-focus-label">
                      <strong>{focusedInfo.title}</strong>
                      <span>
                        {dir === 'rtl' ? 'عکاس' : 'PHOTO BY'}:
                        {' '}
                        {focusedInfo.photographer}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

        </div>

        {/* BACK BUTTON */}

        {focused !== null && (
          <div className="hall__focus-controls">
            <button
              type="button"
              className="hall__back-button"
              onClick={handleBack}
              aria-label={
                dir === 'rtl'
                  ? 'بازگشت به گالری'
                  : 'Back to Gallery'
              }
            >
              <Icon
                name="arrow"
                className="hall__back-icon"
              />

              <span>
                {dir === 'rtl'
                  ? 'بازگشت'
                  : 'Back to Gallery'}
              </span>
            </button>
          </div>
        )}

        {/* BOTTOM INFORMATION */}

        <div className="hall__bar">

          <div className="hall__current">
            <p className="hall__current-category">
              <span className="hall__category-dot" />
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
            <div className="hall__counter">
              <span className="hall__counter-current">
                {pad(active + 1)}
              </span>

              <span className="hall__counter-divider">
                /
              </span>

              <span>{pad(total)}</span>
            </div>

            <div className="hall__arrows">
              <button
                type="button"
                className="hall__arrow"
                aria-label={copy.prev}
                disabled={
                  active === 0 || focused !== null
                }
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
                disabled={
                  active === last || focused !== null
                }
                onClick={() => go(active + 1)}
              >
                <Icon
                  name="arrow"
                  className="rtl:rotate-180"
                />
              </button>
            </div>
          </div>

          {/* PROGRESS */}

          <div
            className="hall__progress"
            aria-hidden="true"
          >
            <span
              className="hall__progress-fill"
              style={{
                width: `${currentProgress}%`,
              }}
            />
          </div>

          {/* NAVIGATION */}

          <nav
            className="hall__filters"
            aria-label={copy.exhibition}
          >
            {galleryFrames.map((_, index) => {
              const name =
                copy.categories[index] ??
                `${copy.exhibition} ${pad(index + 1)}`;

              return (
                <button
                  key={`${name}-${index}`}
                  type="button"
                  aria-pressed={index === active}
                  disabled={focused !== null}
                  onClick={() => go(index)}
                >
                  <span className="hall__filter-number">
                    {pad(index + 1)}
                  </span>

                  <span>{name}</span>
                </button>
              );
            })}
          </nav>

        </div>
      </div>
    </section>
  );
}