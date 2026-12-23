import { useEffect, useRef, useState, type ReactNode } from "react";
import { galleryFrames } from "@/data/gallery";
import { useReducedMotion } from "@/animations/hooks/useReducedMotion";

/** Decorative ring of prints. The fallback stays if WebGL or loading fails. */
export function PrintRing({ fallback }: { fallback: ReactNode }) {
  const host = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const box = host.current;
    if (!box || reduced) return;
    let cancelled = false;
    let dispose = () => {};

    const start = async () => {
      const THREE = await import("three");
      const loader = new THREE.TextureLoader();
      const base = `${import.meta.env.BASE_URL}images/`;
      const textures = await Promise.all(
        galleryFrames.map((f) => loader.loadAsync(`${base}${f.image.src}.webp`)),
      );
      if (cancelled) return textures.forEach((t) => t.dispose());

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      const scene = new THREE.Scene();
      const fog = new THREE.Fog(0x0e161b, 10, 20);
      scene.fog = fog;
      const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 60);
      const ring = new THREE.Group();
      scene.add(ring);

      const photo = new THREE.PlaneGeometry(2.8, 2.23);
      const border = new THREE.PlaneGeometry(3, 2.43);
      const paper = new THREE.MeshBasicMaterial({ color: 0xe8eef0, side: THREE.DoubleSide });
      const materials = textures.map((map, i) => {
        map.colorSpace = THREE.SRGBColorSpace;
        const material = new THREE.MeshBasicMaterial({ map });
        const print = new THREE.Group();
        const image = new THREE.Mesh(photo, material);
        image.position.z = 0.01;
        print.add(new THREE.Mesh(border, paper), image);
        const angle = (i / textures.length) * Math.PI * 2;
        print.position.set(
          Math.sin(angle) * 4.3,
          Math.sin(angle * 2) * 0.35,
          Math.cos(angle) * 4.3,
        );
        print.rotation.y = angle;
        ring.add(print);
        return material;
      });

      box.appendChild(renderer.domElement);
      const resize = () => {
        const { clientWidth: w, clientHeight: h } = box;
        if (!w || !h) return;
        renderer.setSize(w, h);
        camera.aspect = w / h;
        const z = Math.min(18, Math.max(7, 9.6 / (0.728 * camera.aspect))) + 4.3;
        camera.position.set(0, 1.6, z);
        camera.lookAt(0, 0, 0);
        camera.updateProjectionMatrix();
        fog.near = z - 3;
        fog.far = z + 8;
      };
      const observer = new ResizeObserver(resize);
      observer.observe(box);
      resize();

      let pointer = 0;
      const move = (e: PointerEvent) => {
        if (e.pointerType === "mouse") pointer = e.clientX / window.innerWidth - 0.5;
      };
      window.addEventListener("pointermove", move, { passive: true });

      const section = box.closest("section")!;
      let frame = 0;
      let turn = 0;
      let drift = 0;
      let last = performance.now();
      const draw = (now: number) => {
        const delta = Math.min(now - last, 50);
        last = now;
        drift += delta * 0.00006;
        const rect = section.getBoundingClientRect();
        const span = Math.max(rect.height - window.innerHeight, window.innerHeight);
        const progress = Math.min(1, Math.max(0, -rect.top / span));
        const target = drift + progress * Math.PI * 1.5 + pointer * 0.35;
        turn += (target - turn) * 0.07;
        ring.rotation.set(0.04, turn, -0.07);
        renderer.render(scene, camera);
        frame = requestAnimationFrame(draw);
      };
      const visibility = new IntersectionObserver(([entry]) => {
        cancelAnimationFrame(frame);
        last = performance.now();
        if (entry.isIntersecting) frame = requestAnimationFrame(draw);
      });
      visibility.observe(box);

      const lost = (e: Event) => {
        e.preventDefault();
        setReady(false);
        renderer.domElement.hidden = true;
      };
      renderer.domElement.addEventListener("webglcontextlost", lost);
      setReady(true);

      dispose = () => {
        cancelAnimationFrame(frame);
        visibility.disconnect();
        observer.disconnect();
        window.removeEventListener("pointermove", move);
        renderer.domElement.removeEventListener("webglcontextlost", lost);
        [photo, border, paper, ...materials, ...textures].forEach((item) => item.dispose());
        renderer.dispose();
        renderer.forceContextLoss();
        renderer.domElement.remove();
      };
    };

    start().catch(() => setReady(false));
    return () => {
      cancelled = true;
      dispose();
      setReady(false);
    };
  }, [reduced]);

  return (
    <div ref={host} className="print-ring" data-ready={ready}>
      <div className="print-ring__fallback">{fallback}</div>
    </div>
  );
}
