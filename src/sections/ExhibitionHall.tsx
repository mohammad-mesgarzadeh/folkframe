import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import type * as ThreeNS from 'three';

import { useLocale } from '@/app/providers/LocaleProvider';
import { Icon } from '@/components/ui/Icon';
import { Modal } from '@/components/ui/Modal';
import { Photo } from '@/components/ui/Photo';
import { galleryFrames } from '@/data/gallery';
import type { Copy } from '@/i18n/types';
import { pad } from '@/utils/format';

import '@/styles/hall.css';

const TOTAL = galleryFrames.length;
const LAST = Math.max(0, TOTAL - 1);

const GALLERY_FOV = 40;
const FOCUS_HORIZONTAL_FILL = 0.84;
const FOCUS_VERTICAL_MAX_FILL = 0.8;
const FOCUS_VERTICAL_MIN_FILL = 0.52;
const FOCUS_HUD_MIN_RESERVE = 104;
const FOCUS_HUD_MAX_RESERVE = 170;
const FOCUS_HUD_RESERVE_RATIO = 0.2;
const FOCUS_MAX_FOV = 68;
const FOCUS_PREFERRED_DISTANCE = 4.8;
const FOCUS_HARD_MAX_DISTANCE = 6.2;
const FOCUS_MIN_DISTANCE = 1.4;
const GALLERY_VIEW_ANGLE_DEG = 32;
const GALLERY_VIEW_FILL = 0.84;
const GALLERY_VIEW_EYE_LIFT = 0.16;
const GALLERY_VIEW_MIN_DISTANCE = 1.2;
const GALLERY_VIEW_MAX_DISTANCE = 8.6;
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

type ExhibitionHallProps = {
  onFail: (failed: boolean) => void;
};

type ArtworkInfo = {
  number: string;
  title: string;
  photographer: string;
  photographerLabel: string;
  hasPhotographer: boolean;
};

type ArtworkPrint = {
  index: number;
  frame: ThreeNS.Group;
  image: ThreeNS.Mesh;
  labelCanvas: HTMLCanvasElement;
  labelTexture: ThreeNS.CanvasTexture;
  side: number;
  z: number;
  width: number;
  height: number;
  labelWidth: number;
  labelHeight: number;
  labelGap: number;
};

type FocusView = {
  position: ThreeNS.Vector3;
  target: ThreeNS.Vector3;
  fov: number;
};

type CameraTransition = {
  startedAt: number;
  duration: number;
  fromPosition: ThreeNS.Vector3;
  toPosition: ThreeNS.Vector3;
  fromTarget: ThreeNS.Vector3;
  toTarget: ThreeNS.Vector3;
  fromFov: number;
  toFov: number;
};

type ScrollState = {
  top: number;
  distance: number;
  raw: number;
  progress: number;
  activeIndex: number;
};

type HallSceneApi = {
  focus: (index: number, options?: { preservePinned?: boolean }) => void;
  returnToGallery: () => void;
  refreshLabels: () => void;
};

// ===========================================================
// DATA HELPERS
// ===========================================================

function getArtworkInfo(
  index: number,
  translatedTitle: string,
  copy: Copy
): ArtworkInfo {
  const frame = galleryFrames[index];

  const title =
    translatedTitle.trim() ||
    `Artwork ${pad(index + 1)}`;

  const credits = [
    frame?.photographer,
    frame?.image?.photographer,
  ];

  const providedPhotographer = credits
    .find(
      (value): value is string =>
        typeof value === 'string' &&
        value.trim().length > 0
    )
    ?.trim();

  return {
    number: pad(index + 1),
    title,
    photographer:
      providedPhotographer ?? copy.photographerFallback,
    photographerLabel: copy.photoBy,
    hasPhotographer: Boolean(providedPhotographer),
  };
}

function getPhotographerLine(info: ArtworkInfo): string {
  if (!info.hasPhotographer) return info.photographer;

  const label = info.photographerLabel.trim();

  if (!label) return info.photographer;

  const separator = /[:：]$/.test(label) ? ' ' : ': ';

  return `${label}${separator}${info.photographer}`;
}

function getArtworkSrc(index: number): string {
  const image = galleryFrames[index]?.image?.src;

  if (!image) return '';

  return `${import.meta.env.BASE_URL}images/${image}.webp`;
}

// ===========================================================
// SHARED SCROLL PROGRESS
// ===========================================================

function getHallScrollState(section: HTMLElement): ScrollState {
  const rect = section.getBoundingClientRect();
  const stage = section.querySelector<HTMLElement>('.hall__stage');
  const viewportHeight = Math.max(
    1,
    stage?.offsetHeight || window.innerHeight || 1
  );
  const distance = Math.max(
    1,
    section.offsetHeight - viewportHeight
  );
  const top = rect.top + window.scrollY;
  const raw = Math.min(
    1,
    Math.max(0, -rect.top / distance)
  );
  const progress = raw * LAST;
  const activeIndex = Math.min(
    LAST,
    Math.max(0, Math.round(progress))
  );

  return {
    top,
    distance,
    raw,
    progress,
    activeIndex,
  };
}

// ===========================================================
// MUSEUM PLAQUE TEXTURE
// ===========================================================

function drawPlaque(
  canvas: HTMLCanvasElement,
  info: ArtworkInfo,
  isRtl: boolean
): void {
  const context = canvas.getContext('2d');

  if (!context) return;

  const width = canvas.width;
  const height = canvas.height;
  const bodyFont =
    window.getComputedStyle(document.body).fontFamily ||
    'sans-serif';
  const fontFamily = `${bodyFont}, "Vazirmatn", "Noto Naskh Arabic", "Noto Sans Arabic", Arial, sans-serif`;

  const setFont = (weight: number, size: number) => {
    context.font = `${weight} ${size}px ${fontFamily}`;
  };

  const fitFont = (
    text: string,
    weight: number,
    initialSize: number,
    minSize: number,
    maxWidth: number
  ) => {
    let size = initialSize;

    setFont(weight, size);

    while (
      size > minSize &&
      context.measureText(text).width > maxWidth
    ) {
      size -= 2;
      setFont(weight, size);
    }

    return size;
  };

  context.clearRect(0, 0, width, height);

  const background = context.createLinearGradient(
    0,
    0,
    width,
    height
  );

  background.addColorStop(0, '#2a2823');
  background.addColorStop(1, '#1c1b18');

  context.fillStyle = background;
  context.fillRect(0, 0, width, height);

  const inset = Math.max(5, height * 0.045);

  context.strokeStyle = 'rgba(182, 154, 114, 0.82)';
  context.lineWidth = Math.max(2, height * 0.016);
  context.strokeRect(
    inset,
    inset,
    width - inset * 2,
    height - inset * 2
  );

  context.strokeStyle = 'rgba(244, 240, 232, 0.12)';
  context.lineWidth = 1;
  context.strokeRect(
    inset + 8,
    inset + 8,
    width - (inset + 8) * 2,
    height - (inset + 8) * 2
  );

  context.textBaseline = 'middle';
  context.direction = isRtl ? 'rtl' : 'ltr';

  const padX = Math.max(28, width * 0.045);
  const titleY = height * 0.39;
  const photographerY = height * 0.73;

  const numberSize = Math.max(18, height * 0.16);
  const numberMaxWidth = height * 0.46;

  setFont(650, numberSize);

  const numberWidth = Math.min(
    numberMaxWidth,
    context.measureText(info.number).width
  );

  const titleMaxWidth = Math.max(
    width * 0.4,
    width - padX * 2 - numberWidth - height * 0.18
  );

  const titleFontSize = fitFont(
    info.title,
    600,
    height * 0.235,
    height * 0.145,
    titleMaxWidth
  );

  setFont(600, titleFontSize);
  context.fillStyle = '#f4f0e8';
  context.textAlign = isRtl ? 'right' : 'left';

  const titleX = isRtl ? width - padX : padX;

  context.fillText(
    info.title,
    titleX,
    titleY,
    titleMaxWidth
  );

  setFont(650, numberSize);
  context.fillStyle = '#d3b994';
  context.textAlign = isRtl ? 'left' : 'right';

  const numberX = isRtl ? padX : width - padX;

  context.fillText(
    info.number,
    numberX,
    titleY,
    numberMaxWidth
  );

  const photographerText = getPhotographerLine(info);
  const photographerMaxWidth = width - padX * 2;
  const photographerFontSize = fitFont(
    photographerText,
    400,
    height * 0.145,
    height * 0.105,
    photographerMaxWidth
  );

  setFont(400, photographerFontSize);
  context.fillStyle = '#cdb794';
  context.textAlign = isRtl ? 'right' : 'left';

  context.fillText(
    photographerText,
    titleX,
    photographerY,
    photographerMaxWidth
  );
}

// ===========================================================
// COMPONENT
// ===========================================================

export function ExhibitionHall({ onFail }: ExhibitionHallProps) {
  const root = useRef<HTMLElement>(null);
  const host = useRef<HTMLDivElement>(null);

  const onFailRef = useRef(onFail);
  const sceneApiRef = useRef<HallSceneApi | null>(null);

  const { copy, dir } = useLocale();

  // Keep the latest locale values without rebuilding the complete
  // Three.js scene on every React render.
  const copyRef = useRef(copy);
  const dirRef = useRef(dir);

  copyRef.current = copy;
  dirRef.current = dir;

  const [active, setActive] = useState(0);
  const [opened, setOpened] = useState<number | null>(null);
  const [sceneReady, setSceneReady] = useState(false);
  const [fallbackMode, setFallbackMode] = useState(false);

  const isViewerOpen = opened !== null;

  // =========================================================
  // CALLBACK
  // =========================================================

  useEffect(() => {
    onFailRef.current = onFail;
  }, [onFail]);

  // =========================================================
  // REFRESH PLAQUES WHEN LOCALE / DIRECTION CHANGES
  // =========================================================

  useEffect(() => {
    copyRef.current = copy;
    dirRef.current = dir;
    sceneApiRef.current?.refreshLabels();
  }, [copy, dir]);

  // =========================================================
  // HIDE PAGE CHROME WHILE THE FULL-SCREEN VIEWER IS OPEN
  //
  // The viewer overlays the 3D canvas through a transparent native
  // <dialog>. Fixed page chrome lives in a higher stacking context than the
  // exhibition section, so it is hidden while the dialog is open and restored
  // exactly when it closes.
  // =========================================================

  useEffect(() => {
    if (!isViewerOpen) return;

    const rootElement = document.documentElement;
    const previous = rootElement.getAttribute('data-hall-viewer');

    rootElement.setAttribute('data-hall-viewer', 'open');

    return () => {
      if (previous === null) {
        rootElement.removeAttribute('data-hall-viewer');
      } else {
        rootElement.setAttribute('data-hall-viewer', previous);
      }
    };
  }, [isViewerOpen]);

  // =========================================================
  // THREE.JS SCENE
  // =========================================================

  useEffect(() => {
    const section = root.current;
    const box = host.current;

    if (!section || !box || TOTAL === 0) return;

    let cancelled = false;
    let disposed = false;

    let renderer: ThreeNS.WebGLRenderer | null = null;
    let scene: ThreeNS.Scene | null = null;
    let canvas: HTMLCanvasElement | null = null;
    let animationFrame = 0;
    let loadedTextures: ThreeNS.Texture[] = [];
    let resizeObserver: ResizeObserver | null = null;
    let detachEvents = () => {};
    let api: HallSceneApi | null = null;

    // =======================================================
    // DISPOSE
    // =======================================================

    const dispose = () => {
      if (disposed) return;

      disposed = true;

      cancelAnimationFrame(animationFrame);
      animationFrame = 0;

      resizeObserver?.disconnect();
      resizeObserver = null;

      detachEvents();
      detachEvents = () => {};

      if (scene) {
        const geometries = new Set<ThreeNS.BufferGeometry>();
        const materials = new Set<ThreeNS.Material>();

        scene.traverse((object) => {
          const mesh = object as ThreeNS.Mesh;

          if (!mesh.isMesh) return;

          if (mesh.geometry) geometries.add(mesh.geometry);

          const meshMaterials = Array.isArray(mesh.material)
            ? mesh.material
            : [mesh.material];

          meshMaterials.forEach((material) => {
            if (material) materials.add(material);
          });
        });

        geometries.forEach((geometry) => geometry.dispose());
        materials.forEach((material) => material.dispose());
      }

      loadedTextures.forEach((texture) => texture.dispose());
      loadedTextures = [];

      renderer?.dispose();
      renderer?.forceContextLoss();

      canvas?.remove();

      renderer = null;
      scene = null;
      canvas = null;

      if (sceneApiRef.current === api) {
        sceneApiRef.current = null;
      }
    };

    // =======================================================
    // FALLBACK TEXTURE
    // =======================================================

    const createFallbackTexture = (
      THREE: typeof import('three'),
      index: number
    ) => {
      const asset = galleryFrames[index]?.image;
      const aspect =
        asset?.width && asset?.height
          ? asset.width / asset.height
          : 1.35;

      const textureCanvas = document.createElement('canvas');
      const width = 720;
      const height = Math.max(
        260,
        Math.min(900, Math.round(width / aspect))
      );

      textureCanvas.width = width;
      textureCanvas.height = height;

      const context = textureCanvas.getContext('2d');

      if (context) {
        const gradient = context.createLinearGradient(
          0,
          0,
          width,
          height
        );

        gradient.addColorStop(0, '#8f7858');
        gradient.addColorStop(0.52, '#cbb28d');
        gradient.addColorStop(1, '#4b4337');

        context.fillStyle = gradient;
        context.fillRect(0, 0, width, height);

        const unit = Math.min(width, height);

        context.strokeStyle = 'rgba(247, 239, 226, 0.4)';
        context.lineWidth = 2;
        context.beginPath();
        context.arc(
          width / 2,
          height * 0.44,
          unit * 0.19,
          0,
          Math.PI * 2
        );
        context.stroke();

        context.beginPath();
        context.arc(
          width / 2,
          height * 0.44,
          unit * 0.28,
          0,
          Math.PI * 2
        );
        context.stroke();

        context.fillStyle = 'rgba(246, 239, 227, 0.92)';
        context.font = `600 ${Math.max(
          22,
          Math.round(height * 0.075)
        )}px Georgia, serif`;
        context.textAlign = 'center';
        context.textBaseline = 'middle';

        context.fillText(
          `ARTWORK ${pad(index + 1)}`,
          width / 2,
          height * 0.84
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
              `Exhibition hall: using placeholder for artwork ${index + 1}`,
              error
            );

            return createFallbackTexture(THREE, index);
          }
        })
      );
    };

    // =======================================================
    // INITIALIZE
    // =======================================================

    const start = async () => {
      const THREE = await import('three');

      if (cancelled || disposed) return;

      const textures = await loadTextures(THREE);

      if (cancelled || disposed) {
        textures.forEach((texture) => texture.dispose());
        return;
      }

      loadedTextures = textures;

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
      rendererInstance.outputColorSpace = THREE.SRGBColorSpace;
      rendererInstance.toneMapping = THREE.ACESFilmicToneMapping;
      rendererInstance.toneMappingExposure = 1.18;

      // =====================================================
      // SCENE
      // =====================================================

      const sceneInstance = new THREE.Scene();

      scene = sceneInstance;
      sceneInstance.background = new THREE.Color(0x191a18);

      const corridorLength = Math.max(22, TOTAL * 7 + 14);
      const corridorCenter = -((TOTAL - 1) * 7) / 2;
      const endZ = -((TOTAL - 1) * 7 + 6);

      sceneInstance.fog = new THREE.Fog(
        0x191a18,
        24,
        corridorLength + 28
      );

      // =====================================================
      // CAMERA
      // =====================================================

      const camera = new THREE.PerspectiveCamera(
        GALLERY_FOV,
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

      const baseboardMaterial = new THREE.MeshStandardMaterial({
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

      const darkMetalMaterial = new THREE.MeshStandardMaterial({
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
        material: ThreeNS.Material,
        x: number,
        y: number,
        z: number
      ) => {
        const mesh = new THREE.Mesh(
          new THREE.BoxGeometry(width, height, depth),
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
        new THREE.TorusGeometry(0.93, 0.025, 12, 96),
        metalMaterial
      );

      abstractRing.position.set(0, 0.1, 0.095);
      endFrame.add(abstractRing);

      endFrame.position.set(0, 2.45, endZ + 0.12);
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
              new THREE.BoxGeometry(0.075, 0.45, 0.075),
              darkMetalMaterial
            );

            leg.position.set(legX, 0.225, legZ);
            bench.add(leg);
          });
        });

        bench.position.set(x, 0, z);
        sceneInstance.add(bench);
      };

      for (let i = 0; i < Math.floor(TOTAL / 2); i++) {
        const side = i % 2 === 0 ? -1 : 1;

        addBench(side * 2.75, -(i * 14 + 3.5));
      }

      // =====================================================
      // ARTWORKS + PLAQUES
      // =====================================================

      const prints: ArtworkPrint[] = [];
      const hitAreas: ThreeNS.Mesh[] = [];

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

        const textureImage = texture.image as
          | { width?: number; height?: number }
          | undefined;
        const asset = galleryFrames[index]?.image;
        const imageAspect =
          textureImage?.width && textureImage?.height
            ? textureImage.width / textureImage.height
            : asset?.width && asset?.height
              ? asset.width / asset.height
              : 1.35;

        const maxImageWidth = 2.55;
        const maxImageHeight = 2.0;

        let imageWidth = maxImageWidth;
        let imageHeight = imageWidth / imageAspect;

        if (imageHeight > maxImageHeight) {
          imageHeight = maxImageHeight;
          imageWidth = imageHeight * imageAspect;
        }

        const mountPadding = 0.2;
        const mountWidth = imageWidth + mountPadding * 2;
        const mountHeight = imageHeight + mountPadding * 2;

        const frameWidth = mountWidth + 0.14;
        const frameHeight = mountHeight + 0.14;

        const side = index % 2 === 0 ? -1 : 1;
        const z = -index * 7;

        const frame = new THREE.Group();

        // Frame backing.
        const backing = new THREE.Mesh(
          new THREE.BoxGeometry(frameWidth, frameHeight, 0.1),
          frameMaterial
        );

        frame.add(backing);

        // Paper mount.
        const mount = new THREE.Mesh(
          new THREE.PlaneGeometry(mountWidth, mountHeight),
          paperMaterial
        );

        mount.position.z = 0.055;
        frame.add(mount);

        // Photograph.
        const image = new THREE.Mesh(
          new THREE.PlaneGeometry(imageWidth, imageHeight),
          new THREE.MeshBasicMaterial({
            map: texture,
            toneMapped: false,
            side: THREE.DoubleSide,
          })
        );

        image.position.z = 0.063;
        image.userData.artworkIndex = index;
        frame.add(image);

        // Metallic frame edges.
        const edge = 0.065;
        const top = new THREE.Mesh(
          new THREE.BoxGeometry(frameWidth, edge, 0.12),
          metalMaterial
        );

        top.position.set(0, frameHeight / 2 - edge / 2, 0.066);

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

        frame.position.set(side * 4.08, 2.1, z);
        frame.rotation.y =
          side === -1 ? Math.PI / 2 : -Math.PI / 2;
        sceneInstance.add(frame);

        // Museum plaque directly below the artwork.
        const labelHeight = 0.58;
        const labelGap = 0.14;
        const labelWidth = Math.min(
          Math.max(frameWidth, 1.8),
          2.95
        );

        const labelCanvas = document.createElement('canvas');
        labelCanvas.width = 1200;
        labelCanvas.height = Math.max(
          220,
          Math.round(
            (1200 * labelHeight) / labelWidth
          )
        );

        const labelTexture =
          new THREE.CanvasTexture(labelCanvas);

        labelTexture.colorSpace = THREE.SRGBColorSpace;
        labelTexture.anisotropy = Math.min(
          rendererInstance.capabilities.getMaxAnisotropy(),
          8
        );

        loadedTextures.push(labelTexture);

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

        const labelText = new THREE.Mesh(
          new THREE.PlaneGeometry(
            labelWidth - 0.03,
            labelHeight - 0.03
          ),
          new THREE.MeshBasicMaterial({
            map: labelTexture,
            toneMapped: false,
            side: THREE.DoubleSide,
          })
        );

        labelText.position.z = 0.031;
        labelGroup.add(labelText);

        labelGroup.position.set(
          0,
          -(frameHeight / 2 + labelGap + labelHeight / 2),
          0.09
        );

        // Plaques are always visible, ready to be read while walking.
        labelGroup.visible = true;
        frame.add(labelGroup);

        const initialInfo = getArtworkInfo(
          index,
          copyRef.current.titles[index] ?? '',
          copyRef.current
        );

        drawPlaque(
          labelCanvas,
          initialInfo,
          dirRef.current === 'rtl'
        );

        labelTexture.needsUpdate = true;

        // Hit area includes both the framed photograph and its plaque.
        const contentHeight =
          frameHeight + labelGap + labelHeight;
        const hitWidth =
          Math.max(frameWidth, labelWidth) + 0.28;
        const hitHeight = contentHeight + 0.2;

        const hitArea = new THREE.Mesh(
          new THREE.PlaneGeometry(hitWidth, hitHeight),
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

        prints.push({
          index,
          frame,
          image,
          labelCanvas,
          labelTexture,
          side,
          z,
          width: frameWidth,
          height: frameHeight,
          labelWidth,
          labelHeight,
          labelGap,
        });

        // Individual gallery spotlight.
        const spotlight = new THREE.SpotLight(
          0xffe7c7,
          20,
          12,
          Math.PI / 6,
          0.72,
          1.4
        );

        spotlight.position.set(side * 2.6, 4.35, z + 1.1);
        spotlight.target.position.set(side * 4, 2.05, z);
        sceneInstance.add(spotlight);
        sceneInstance.add(spotlight.target);

        const housing = new THREE.Mesh(
          new THREE.CylinderGeometry(0.07, 0.11, 0.18, 16),
          darkMetalMaterial
        );

        housing.position.set(side * 2.6, 4.34, z + 1.1);
        sceneInstance.add(housing);

        const reflector = new THREE.Mesh(
          new THREE.CylinderGeometry(0.035, 0.06, 0.018, 16),
          ledMaterial
        );

        reflector.position.set(side * 2.6, 4.245, z + 1.1);
        sceneInstance.add(reflector);
      });

      const refreshAllLabels = () => {
        prints.forEach((print) => {
          const info = getArtworkInfo(
            print.index,
            copyRef.current.titles[print.index] ?? '',
            copyRef.current
          );

          drawPlaque(
            print.labelCanvas,
            info,
            dirRef.current === 'rtl'
          );
          print.labelTexture.needsUpdate = true;
        });
      };

      // =====================================================
      // GALLERY CAMERA VIEWS
      //
      // Each gallery view frames the complete artwork and plaque from a
      // slight corridor angle. Framing is solved against each content
      // corner for the current camera aspect, so portrait, landscape and
      // square canvases all keep the artwork intact with breathing room.
      // =====================================================

      const getProjectedFill = (
        eye: ThreeNS.Vector3,
        target: ThreeNS.Vector3,
        fov: number,
        aspect: number,
        corners: readonly ThreeNS.Vector3[]
      ) => {
        const forward = target.clone().sub(eye);
        const distance = forward.length();

        if (distance <= 0.001) return Infinity;

        forward.divideScalar(distance);

        const right = new THREE.Vector3().crossVectors(
          forward,
          new THREE.Vector3(0, 1, 0)
        );

        if (right.lengthSq() < 0.000001) {
          right.set(1, 0, 0);
        } else {
          right.normalize();
        }

        const up = new THREE.Vector3()
          .crossVectors(right, forward)
          .normalize();
        const tan = Math.tan(
          THREE.MathUtils.degToRad(fov) / 2
        );

        let fill = 0;

        for (const corner of corners) {
          const relative = corner.clone().sub(eye);
          const depth = relative.dot(forward);

          if (depth <= 0.05) return Infinity;

          const x =
            Math.abs(relative.dot(right)) /
            (depth * tan * aspect);
          const y =
            Math.abs(relative.dot(up)) /
            (depth * tan);

          fill = Math.max(fill, x, y);
        }

        return fill;
      };

      const getArtworkContentCorners = (
        print: ArtworkPrint
      ) => {
        const halfWidth =
          Math.max(print.width, print.labelWidth) / 2 +
          0.02;
        const top = print.height / 2 + 0.02;
        const bottom =
          -(print.height / 2 + print.labelGap + print.labelHeight) -
          0.02;
        const frontZ = 0.14;

        return [
          new THREE.Vector3(-halfWidth, top, frontZ),
          new THREE.Vector3(halfWidth, top, frontZ),
          new THREE.Vector3(halfWidth, bottom, frontZ),
          new THREE.Vector3(-halfWidth, bottom, frontZ),
        ].map((corner) =>
          print.frame.localToWorld(corner)
        );
      };

      const buildGalleryView = (
        print: ArtworkPrint,
        aspect: number
      ) => {
        const framePosition = new THREE.Vector3();
        const frameQuaternion = new THREE.Quaternion();

        print.frame.getWorldPosition(framePosition);
        print.frame.getWorldQuaternion(frameQuaternion);

        const frontNormal = new THREE.Vector3(0, 0, 1)
          .applyQuaternion(frameQuaternion)
          .normalize();

        const target = framePosition.clone();

        target.y -=
          (print.labelGap + print.labelHeight) / 2;
        target.addScaledVector(frontNormal, 0.08);

        const angle = THREE.MathUtils.degToRad(
          GALLERY_VIEW_ANGLE_DEG
        );
        const direction = frontNormal
          .clone()
          .multiplyScalar(Math.cos(angle));

        // Step back along the corridor (+Z) as well, so the view keeps the
        // hall's perspective while staying mostly frontal to the artwork.
        direction.z += Math.sin(angle);
        direction.y += GALLERY_VIEW_EYE_LIFT;
        direction.normalize();

        const corners = getArtworkContentCorners(print);

        const fits = (distance: number) => {
          const eye = target
            .clone()
            .addScaledVector(direction, distance);

          return (
            getProjectedFill(
              eye,
              target,
              GALLERY_FOV,
              aspect,
              corners
            ) <= GALLERY_VIEW_FILL
          );
        };

        let low = GALLERY_VIEW_MIN_DISTANCE;
        let high = GALLERY_VIEW_MAX_DISTANCE;

        if (fits(high)) {
          for (let step = 0; step < 22; step += 1) {
            const mid = (low + high) / 2;

            if (fits(mid)) {
              high = mid;
            } else {
              low = mid;
            }
          }
        }

        return {
          eye: target
            .clone()
            .addScaledVector(direction, high),
          target,
        };
      };

      let views: {
        eye: ThreeNS.Vector3;
        target: ThreeNS.Vector3;
      }[] = [];

      const rebuildGalleryViews = () => {
        sceneInstance.updateMatrixWorld(true);

        const aspect = Math.max(0.25, camera.aspect);

        views = prints.map((print) =>
          buildGalleryView(print, aspect)
        );
      };

      // =====================================================
      // CAMERA STATE
      // =====================================================

      let openedArtwork: number | null = null;
      let pinnedProgress = 0;
      let cameraTransition: CameraTransition | null = null;

      const currentLookTarget = new THREE.Vector3(
        0,
        1.8,
        0
      );
      const pointer = new THREE.Vector2();
      const raycaster = new THREE.Raycaster();
      let hoveredArtwork: number | null = null;

      // =====================================================
      // SCROLL PROGRESS
      // =====================================================

      const getScrollProgress = () =>
        getHallScrollState(section).progress;

      // =====================================================
      // CAMERA VIEW AT SCROLL POSITION
      // =====================================================

      const getViewAtProgress = (progress: number) => {
        if (views.length === 0) {
          return {
            eye: new THREE.Vector3(0, 1.8, 6),
            target: new THREE.Vector3(0, 1.8, 0),
          };
        }

        const safeProgress = THREE.MathUtils.clamp(
          progress,
          0,
          LAST
        );

        if (LAST === 0) {
          return {
            eye: views[0].eye.clone(),
            target: views[0].target.clone(),
          };
        }

        const segment = Math.min(
          LAST - 1,
          Math.floor(safeProgress)
        );
        const nextSegment = Math.min(segment + 1, LAST);
        const blend = THREE.MathUtils.smoothstep(
          safeProgress - segment,
          0,
          1
        );

        return {
          eye: views[segment].eye
            .clone()
            .lerp(views[nextSegment].eye, blend),
          target: views[segment].target
            .clone()
            .lerp(views[nextSegment].target, blend),
        };
      };

      const applyCameraPose = (
        position: ThreeNS.Vector3,
        target: ThreeNS.Vector3,
        fov: number
      ) => {
        camera.position.copy(position);
        currentLookTarget.copy(target);
        camera.fov = fov;
        camera.updateProjectionMatrix();
        camera.lookAt(currentLookTarget);
        camera.updateMatrixWorld(true);
      };

      const applyGalleryCamera = () => {
        // Pointer interactions can happen while the camera is easing back
        // from the viewer. Snap to the exact gallery pose for the current
        // scroll progress so hover/click raycasting always matches the
        // camera state.
        if (openedArtwork === null) {
          cameraTransition = null;
        }

        const view = getViewAtProgress(getScrollProgress());

        applyCameraPose(view.eye, view.target, GALLERY_FOV);
      };

      // =====================================================
      // FIT CAMERA TO PHOTOGRAPH + PLAQUE
      // =====================================================

      const getFocusView = (print: ArtworkPrint): FocusView => {
        sceneInstance.updateMatrixWorld(true);

        const framePosition = new THREE.Vector3();
        const frameQuaternion = new THREE.Quaternion();

        print.frame.getWorldPosition(framePosition);
        print.frame.getWorldQuaternion(frameQuaternion);

        const frontNormal = new THREE.Vector3(0, 0, 1)
          .applyQuaternion(frameQuaternion)
          .normalize();

        const labelShift =
          print.labelGap + print.labelHeight;
        const totalHeight = print.height + labelShift;
        const totalWidth = Math.max(
          print.width,
          print.labelWidth
        );

        const target = framePosition.clone();

        target.y -= labelShift / 2;
        target.addScaledVector(frontNormal, 0.08);

        const aspect = Math.max(0.25, camera.aspect);

        // Reserve space for the viewer HUD overlays and keep breathing room.
        // The safe fill adapts to the viewport height so short landscape
        // viewports do not let the plaque slip under the bottom controls.
        const viewportHeight = Math.max(
          1,
          box.clientHeight || window.innerHeight || 1
        );
        const hudReserve = Math.min(
          FOCUS_HUD_MAX_RESERVE,
          Math.max(
            FOCUS_HUD_MIN_RESERVE,
            viewportHeight * FOCUS_HUD_RESERVE_RATIO
          )
        );
        const verticalFill = THREE.MathUtils.clamp(
          (1 - hudReserve / viewportHeight) * 0.9,
          FOCUS_VERTICAL_MIN_FILL,
          FOCUS_VERTICAL_MAX_FILL
        );
        const horizontalFill = FOCUS_HORIZONTAL_FILL;

        const halfHeight =
          totalHeight / 2 / verticalFill;
        const halfWidth =
          totalWidth / 2 / horizontalFill;

        const defaultTan = Math.tan(
          THREE.MathUtils.degToRad(GALLERY_FOV) / 2
        );

        let distance = Math.max(
          halfHeight / defaultTan,
          halfWidth / (defaultTan * aspect)
        );
        let fov = GALLERY_FOV;

        if (distance > FOCUS_PREFERRED_DISTANCE) {
          const tanAtPreferred = Math.max(
            halfHeight / FOCUS_PREFERRED_DISTANCE,
            halfWidth /
              (FOCUS_PREFERRED_DISTANCE * aspect)
          );
          const fovAtPreferred =
            THREE.MathUtils.radToDeg(
              2 * Math.atan(tanAtPreferred)
            );

          if (fovAtPreferred <= FOCUS_MAX_FOV) {
            distance = FOCUS_PREFERRED_DISTANCE;
            fov = Math.max(GALLERY_FOV, fovAtPreferred);
          } else {
            const maxTan = Math.tan(
              THREE.MathUtils.degToRad(
                FOCUS_MAX_FOV / 2
              )
            );
            const distanceAtMaxFov = Math.max(
              halfHeight / maxTan,
              halfWidth / (maxTan * aspect)
            );

            distance = Math.min(
              FOCUS_HARD_MAX_DISTANCE,
              distanceAtMaxFov
            );

            const neededTan = Math.max(
              halfHeight / distance,
              halfWidth / (distance * aspect)
            );

            fov = Math.min(
              88,
              Math.max(
                FOCUS_MAX_FOV,
                THREE.MathUtils.radToDeg(
                  2 * Math.atan(neededTan)
                )
              )
            );
          }
        }

        distance = Math.max(FOCUS_MIN_DISTANCE, distance);

        const position = target
          .clone()
          .addScaledVector(frontNormal, distance);

        return { position, target, fov };
      };

      // =====================================================
      // CAMERA ANIMATION
      // =====================================================

      const animateCameraTo = (
        position: ThreeNS.Vector3,
        target: ThreeNS.Vector3,
        fov: number,
        duration: number
      ) => {
        const reducedMotion =
          typeof window.matchMedia === 'function' &&
          window.matchMedia(REDUCED_MOTION_QUERY).matches;

        if (reducedMotion || duration <= 0) {
          cameraTransition = null;
          applyCameraPose(position, target, fov);
          return;
        }

        cameraTransition = {
          startedAt: performance.now(),
          duration,
          fromPosition: camera.position.clone(),
          toPosition: position.clone(),
          fromTarget: currentLookTarget.clone(),
          toTarget: target.clone(),
          fromFov: camera.fov,
          toFov: fov,
        };
      };

      // =====================================================
      // OPEN / CLOSE / STEP ARTWORK
      // =====================================================

      const focusArtwork = (
        index: number,
        preservePinned = false
      ) => {
        if (index < 0 || index >= prints.length) return;

        if (!preservePinned || openedArtwork === null) {
          pinnedProgress = getScrollProgress();
        }

        openedArtwork = index;
        pointer.set(0, 0);
        hoveredArtwork = null;
        rendererInstance.domElement.style.cursor = 'default';

        const focus = getFocusView(prints[index]);

        animateCameraTo(
          focus.position,
          focus.target,
          focus.fov,
          900
        );
      };

      const returnToGallery = () => {
        if (openedArtwork === null) return;

        openedArtwork = null;
        pointer.set(0, 0);
        hoveredArtwork = null;
        rendererInstance.domElement.style.cursor = 'grab';

        setActive(
          Math.min(
            LAST,
            Math.max(0, Math.round(pinnedProgress))
          )
        );

        const view = getViewAtProgress(pinnedProgress);

        animateCameraTo(
          view.eye,
          view.target,
          GALLERY_FOV,
          760
        );
      };

      // =====================================================
      // POINTER / RAYCASTING
      // =====================================================

      const updatePointer = (
        clientX: number,
        clientY: number
      ) => {
        const rect =
          rendererInstance.domElement.getBoundingClientRect();

        if (rect.width <= 0 || rect.height <= 0) {
          pointer.set(0, 0);
          return false;
        }

        pointer.set(
          ((clientX - rect.left) / rect.width) * 2 - 1,
          -(((clientY - rect.top) / rect.height) * 2 - 1)
        );

        return true;
      };

      const pickArtwork = () => {
        camera.updateMatrixWorld(true);
        sceneInstance.updateMatrixWorld(true);
        raycaster.setFromCamera(pointer, camera);

        const intersections = raycaster.intersectObjects(
          hitAreas,
          false
        );

        return intersections[0] ?? null;
      };

      const handlePointerMove = (event: PointerEvent) => {
        if (openedArtwork !== null) {
          return;
        }

        if (!updatePointer(event.clientX, event.clientY)) {
          return;
        }

        applyGalleryCamera();

        const hit = pickArtwork();
        const hitIndex = hit?.object.userData.artworkIndex;
        const index =
          typeof hitIndex === 'number' &&
          Number.isInteger(hitIndex)
            ? hitIndex
            : null;

        if (hoveredArtwork !== index) {
          hoveredArtwork = index;
          rendererInstance.domElement.style.cursor =
            index === null ? 'grab' : 'pointer';
        }
      };

      const handlePointerLeave = () => {
        pointer.set(0, 0);
        hoveredArtwork = null;

        if (openedArtwork === null) {
          rendererInstance.domElement.style.cursor = 'grab';
        }
      };

      const handleCanvasClick = (event: MouseEvent) => {
        if (openedArtwork !== null) {
          return;
        }

        if (!updatePointer(event.clientX, event.clientY)) {
          return;
        }

        event.preventDefault();
        applyGalleryCamera();

        const hit = pickArtwork();
        const hitIndex = hit?.object.userData.artworkIndex;

        if (
          typeof hitIndex !== 'number' ||
          !Number.isInteger(hitIndex)
        ) {
          return;
        }

        focusArtwork(hitIndex, false);
        setOpened(hitIndex);
      };

      // =====================================================
      // RENDER LOOP
      // =====================================================

      const tick = (time: number) => {
        if (cancelled || disposed) return;

        animationFrame = requestAnimationFrame(tick);

        if (cameraTransition) {
          const transition = cameraTransition;
          const elapsed = time - transition.startedAt;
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
            (transition.toFov - transition.fromFov) * eased;
          camera.updateProjectionMatrix();

          if (progress >= 1) {
            camera.position.copy(transition.toPosition);
            currentLookTarget.copy(transition.toTarget);
            camera.fov = transition.toFov;
            camera.updateProjectionMatrix();
            cameraTransition = null;
          }

          camera.lookAt(currentLookTarget);
          camera.updateMatrixWorld(true);
        } else if (openedArtwork === null) {
          const view = getViewAtProgress(
            getScrollProgress()
          );

          camera.position.copy(view.eye);
          currentLookTarget.copy(view.target);
          camera.fov = GALLERY_FOV;
          camera.updateProjectionMatrix();
          camera.lookAt(currentLookTarget);
          camera.updateMatrixWorld(true);
        }

        rendererInstance.render(sceneInstance, camera);
      };

      // =====================================================
      // RESIZE
      // =====================================================

      const resize = () => {
        const width = Math.max(1, box.clientWidth);
        const height = Math.max(1, box.clientHeight);

        rendererInstance.setPixelRatio(
          Math.min(window.devicePixelRatio || 1, 1.5)
        );
        rendererInstance.setSize(width, height, false);

        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        rebuildGalleryViews();

        if (openedArtwork !== null) {
          const focus = getFocusView(
            prints[openedArtwork]
          );

          if (cameraTransition) {
            cameraTransition.toPosition.copy(
              focus.position
            );
            cameraTransition.toTarget.copy(focus.target);
            cameraTransition.toFov = focus.fov;
          } else {
            applyCameraPose(
              focus.position,
              focus.target,
              focus.fov
            );
          }
        } else {
          const view = getViewAtProgress(
            getScrollProgress()
          );

          if (cameraTransition) {
            cameraTransition.toPosition.copy(view.eye);
            cameraTransition.toTarget.copy(view.target);
            cameraTransition.toFov = GALLERY_FOV;
          } else {
            applyCameraPose(
              view.eye,
              view.target,
              GALLERY_FOV
            );
          }
        }
      };

      // =====================================================
      // UPDATE ACTIVE ARTWORK
      // =====================================================

      const updateActive = () => {
        if (openedArtwork !== null) return;

        const index = getHallScrollState(
          section
        ).activeIndex;

        setActive((previous) =>
          previous === index ? previous : index
        );
      };

      // =====================================================
      // MOUNT CANVAS
      // =====================================================

      const canvasElement = rendererInstance.domElement;

      canvas = canvasElement;
      canvasElement.style.display = 'block';
      canvasElement.style.width = '100%';
      canvasElement.style.height = '100%';
      canvasElement.style.cursor = 'grab';
      canvasElement.style.touchAction = 'pan-y';

      box.appendChild(canvasElement);

      // =====================================================
      // EVENTS
      // =====================================================

      canvasElement.addEventListener(
        'pointermove',
        handlePointerMove
      );
      canvasElement.addEventListener(
        'pointerleave',
        handlePointerLeave
      );
      canvasElement.addEventListener(
        'click',
        handleCanvasClick
      );

      window.addEventListener('scroll', updateActive, {
        passive: true,
      });
      window.addEventListener('resize', resize);

      detachEvents = () => {
        canvasElement.removeEventListener(
          'pointermove',
          handlePointerMove
        );
        canvasElement.removeEventListener(
          'pointerleave',
          handlePointerLeave
        );
        canvasElement.removeEventListener(
          'click',
          handleCanvasClick
        );

        window.removeEventListener('scroll', updateActive);
        window.removeEventListener('resize', resize);
      };

      // =====================================================
      // RESIZE OBSERVER + INITIAL STATE
      // =====================================================

      if (typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(() => resize());
        resizeObserver.observe(box);
      }

      resize();
      updateActive();

      // =====================================================
      // EXPOSE SCENE API
      // =====================================================

      api = {
        focus: (index, options) => {
          focusArtwork(
            index,
            Boolean(options?.preservePinned)
          );
        },
        returnToGallery,
        refreshLabels: refreshAllLabels,
      };

      sceneApiRef.current = api;

      // Redraw once webfonts become available so plaques use the
      // correct localized typography.
      if (document.fonts?.ready) {
        document.fonts.ready
          .then(() => {
            if (!cancelled && !disposed) {
              refreshAllLabels();
            }
          })
          .catch(() => {});
      }

      animationFrame = requestAnimationFrame(tick);

      setSceneReady(true);
      onFailRef.current(false);
    };

    // =======================================================
    // ERROR HANDLING
    // =======================================================

    const handleFailure = (error: unknown) => {
      if (cancelled || disposed) return;

      console.error(
        'Exhibition Hall initialization failed:',
        error
      );

      dispose();

      setFallbackMode(true);
      setSceneReady(true);

      // The internal 2D fallback is available.
      onFailRef.current(false);
    };

    start().catch(handleFailure);

    return () => {
      cancelled = true;
      dispose();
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
      index > LAST ||
      opened !== null
    ) {
      return;
    }

    const state = getHallScrollState(section);
    const targetProgress =
      LAST > 0 ? index / LAST : 0;

    window.scrollTo({
      top: state.top + state.distance * targetProgress,
      behavior: 'smooth',
    });
  };

  const openArtwork = (index: number) => {
    if (index < 0 || index >= TOTAL) return;

    if (fallbackMode) {
      setActive(index);
      setOpened(index);
      return;
    }

    sceneApiRef.current?.focus(index, {
      preservePinned: false,
    });
    setOpened(index);
  };

  const showArtwork = (index: number) => {
    if (fallbackMode) {
      setOpened(index);
      return;
    }

    sceneApiRef.current?.focus(index, {
      preservePinned: true,
    });
    setOpened(index);
  };

  const stepOpened = (by: number) => {
    if (opened === null || TOTAL === 0) return;

    const next = (opened + by + TOTAL) % TOTAL;

    showArtwork(next);
  };

  const closeViewer = () => {
    sceneApiRef.current?.returnToGallery();
    setOpened(null);
  };

  // Arrow-key navigation while the viewer is open. Listening on the window
  // keeps navigation working even if focus moves off the close button after a
  // pointer interaction inside the dialog.
  useEffect(() => {
    if (opened === null) return;

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey
      ) {
        return;
      }

      if (
        event.key !== 'ArrowLeft' &&
        event.key !== 'ArrowRight'
      ) {
        return;
      }

      const target = event.target as HTMLElement | null;

      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      event.preventDefault();

      const forward = event.key === 'ArrowRight' ? 1 : -1;
      const step = dir === 'rtl' ? -forward : forward;
      const next = (opened + step + TOTAL) % TOTAL;

      if (fallbackMode) {
        setOpened(next);
        return;
      }

      sceneApiRef.current?.focus(next, {
        preservePinned: true,
      });
      setOpened(next);
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [opened, dir, fallbackMode]);

  // =========================================================
  // DISPLAY INFORMATION
  // =========================================================

  const currentTitle =
    copy.titles[active] ?? copy.galleryTitle;
  const currentCategory =
    copy.categories[active] ?? copy.exhibition;
  const currentProgress =
    TOTAL > 1
      ? ((active + 1) / TOTAL) * 100
      : 100;

  const openedTitle =
    opened !== null
      ? copy.titles[opened] ?? copy.galleryTitle
      : '';
  const openedCategory =
    opened !== null
      ? copy.categories[opened] ?? copy.exhibition
      : '';
  const openedInfo =
    opened !== null
      ? getArtworkInfo(opened, openedTitle, copy)
      : null;
  const openedFrame =
    opened !== null ? galleryFrames[opened] : null;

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
      data-focused={isViewerOpen}
      style={
        {
          '--hall-count': Math.max(1, TOTAL),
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
              aria-label={copy.exhibition}
            />
          )}

          {!fallbackMode && !sceneReady && (
            <div className="hall__loading">
              <span className="hall__loading-spinner" />

              <p>{copy.preparingExhibition}</p>
            </div>
          )}

          {/* STATIC FALLBACK */}

          {fallbackMode && (
            <div className="hall__fallback">
              <div className="hall__fallback-grid">
                {galleryFrames.map((frame, index) => {
                  const title =
                    copy.titles[index] ??
                    `${copy.exhibition} ${pad(index + 1)}`;

                  const info = getArtworkInfo(
                    index,
                    title,
                    copy
                  );

                  return (
                    <button
                      key={`${frame.image.src}-${index}`}
                      type="button"
                      className="hall__fallback-card"
                      onClick={() => openArtwork(index)}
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
                          {getPhotographerLine(info)}
                        </small>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

        </div>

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

              <span>{pad(TOTAL)}</span>
            </div>

            <div className="hall__arrows">
              <button
                type="button"
                className="hall__arrow"
                aria-label={copy.prev}
                disabled={
                  active === 0 || opened !== null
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
                  active === LAST || opened !== null
                }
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
              aria-haspopup="dialog"
              disabled={!sceneReady && !fallbackMode}
              onClick={() => openArtwork(active)}
            >
              {copy.viewFrame}

              <Icon
                name="arrow"
                className="hall__view-icon rtl:rotate-180"
              />
            </button>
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
                  disabled={opened !== null}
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

      {/* MODAL VIEWER / FOCUS MODE */}

      {opened !== null &&
        openedInfo &&
        openedFrame && (
          <Modal
            id="hall-viewer-title"
            close={closeViewer}
            className="hall-viewer"
          >
            <div
              className="hall-viewer__content"
              data-fallback={
                fallbackMode ? 'true' : undefined
              }
            >
              {fallbackMode && (
                <div className="hall-viewer__media">
                  <Photo
                    key={opened}
                    image={openedFrame.image}
                    alt={`${openedInfo.title} — ${openedCategory}`}
                    eager
                    className="hall-viewer__photo"
                  />

                  <div className="hall-viewer__plaque">
                    <span className="hall-viewer__plaque-number">
                      {openedInfo.number}
                    </span>
                    <strong>{openedInfo.title}</strong>
                    <small>
                      {getPhotographerLine(openedInfo)}
                    </small>
                  </div>
                </div>
              )}

              <div className="hall-viewer__top">
                <div className="hall-viewer__heading">
                  <p className="hall-viewer__eyebrow">
                    {openedCategory} ·{' '}
                    <bdi className="numeric">
                      {openedInfo.number}
                    </bdi>{' '}
                    / {pad(TOTAL)}
                  </p>

                  <h2
                    id="hall-viewer-title"
                    className="hall-viewer__title"
                  >
                    {openedInfo.title}
                  </h2>
                </div>

                <button
                  type="button"
                  data-dialog-focus
                  className="hall-viewer__close"
                  aria-label={copy.backToGallery}
                  onClick={closeViewer}
                >
                  <Icon name="close" />
                </button>
              </div>

              <div className="hall-viewer__bottom">
                <button
                  type="button"
                  className="hall-viewer__nav"
                  aria-label={copy.prev}
                  onClick={() => stepOpened(-1)}
                >
                  <Icon
                    name="arrow"
                    className="rotate-180 rtl:rotate-0"
                  />
                </button>

                <p className="hall-viewer__hint">
                  {copy.keyboardHint}
                </p>

                <button
                  type="button"
                  className="hall-viewer__nav"
                  aria-label={copy.next}
                  onClick={() => stepOpened(1)}
                >
                  <Icon
                    name="arrow"
                    className="rtl:rotate-180"
                  />
                </button>
              </div>

              <div
                className="sr-only"
                aria-live="polite"
              >
                {`${openedInfo.number} — ${openedInfo.title} — ${getPhotographerLine(openedInfo)}`}
              </div>
            </div>
          </Modal>
        )}
    </section>
  );
}
