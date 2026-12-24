import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { galleryFrames } from "@/data/gallery";
import { useReducedMotion } from "@/animations/hooks/useReducedMotion";

const vertexShader = `
uniform float uSpeed;
varying vec2 vUv;
varying float vDepth;
void main() {
  vUv = uv;
  vec3 p = position;
  p.z += sin(uv.x * 3.14159) * sin(uv.y * 3.14159) * uSpeed * 0.7;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vDepth = -mv.z;
  gl_Position = projectionMatrix * mv;
}`;

const fragmentShader = `
uniform sampler2D uMap;
uniform float uSpeed;
varying vec2 vUv;
varying float vDepth;
void main() {
  vec2 shift = (vUv - 0.5) * uSpeed * 0.07;
  vec3 color = vec3(
    texture2D(uMap, vUv - shift).r,
    texture2D(uMap, vUv).g,
    texture2D(uMap, vUv + shift).b);
  // Valid range [0, 1]; keep smoothstep edges ascending per GLSL ES rules.
  float fade = 1.0 - smoothstep(8.0, 34.0, vDepth);
  gl_FragColor = vec4(mix(vec3(0.055, 0.086, 0.106), color, fade), 1.0);
}`;

export function PhotoTunnel({
  meter,
  fallback,
}: {
  meter: RefObject<HTMLElement | null>;
  fallback: ReactNode;
}) {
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
      const textures = await Promise.all(
        galleryFrames.map((f) =>
          loader.loadAsync(`${import.meta.env.BASE_URL}images/${f.image.src}.webp`),
        ),
      );
      if (cancelled) return textures.forEach((t) => t.dispose());

      const renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.setClearColor(0x0e161b);
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(65, 1, 0.1, 60);
      const speed = { value: 0 };

      const geometry = new THREE.PlaneGeometry(3.2, 2.55, 16, 16);
      const materials = textures.map(
        (map) =>
          new THREE.ShaderMaterial({
            uniforms: { uMap: { value: map }, uSpeed: speed },
            vertexShader,
            fragmentShader,
          }),
      );
      const prints = Array.from({ length: 32 }, (_, i) => {
        const mesh = new THREE.Mesh(geometry, materials[(i * 3) % materials.length]);
        const side = i % 4;
        if (side < 2) mesh.rotation.y = side === 0 ? Math.PI / 2 : -Math.PI / 2;
        else mesh.rotation.x = side === 2 ? Math.PI / 2 : -Math.PI / 2;
        scene.add(mesh);
        return mesh;
      });

      // خطوط نور
      const streaks = Array.from({ length: 160 }, () => [
        (Math.random() - 0.5) * 9,
        (Math.random() - 0.5) * 6,
        Math.random() * 35,
      ]);
      const points = new Float32Array(streaks.length * 6);
      const lineGeometry = new THREE.BufferGeometry();
      const attribute = new THREE.BufferAttribute(points, 3);
      lineGeometry.setAttribute("position", attribute);
      const lineMaterial = new THREE.LineBasicMaterial({
        color: 0x9fdcff,
        transparent: true,
        opacity: 0.6,
      });
      const lines = new THREE.LineSegments(lineGeometry, lineMaterial);
      lines.frustumCulled = false;
      scene.add(lines);
      box.appendChild(renderer.domElement);

      let halfWidth = 5;
      const resize = () => {
        const { clientWidth: w, clientHeight: h } = box;
        if (!w || !h) return;
        renderer.setSize(w, h);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        halfWidth = Math.min(6.5, Math.max(2.4, camera.aspect * 3.6));
      };
      const observer = new ResizeObserver(resize);
      observer.observe(box);
      resize();

      const section = box.closest("section")!;
      const stage = box.parentElement!;
      let holding = false;
      let mouseX = 0;
      let mouseY = 0;

      const down = (e: PointerEvent) => {
        const control = (e.target as Element).closest("a, button");
        if (e.button === 0 && (!control || control.hasAttribute("data-warp"))) holding = true;
      };
      const up = () => (holding = false);
      const move = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        mouseX = e.clientX / window.innerWidth - 0.5;
        mouseY = e.clientY / window.innerHeight - 0.5;
      };
      const key = (e: KeyboardEvent) => {
        const onWarp = (e.target as Element).hasAttribute("data-warp");
        if (onWarp && (e.key === " " || e.key === "Enter")) {
          e.preventDefault();
          holding = e.type === "keydown";
        }
      };
      stage.addEventListener("pointerdown", down);
      stage.addEventListener("keydown", key);
      stage.addEventListener("keyup", key);
      window.addEventListener("pointerup", up);
      window.addEventListener("pointercancel", up);
      window.addEventListener("blur", up);
      window.addEventListener("pointermove", move, { passive: true });

      let frame = 0;
      let travel = 0;
      let last = performance.now();
      let lastScroll = window.scrollY;
      const draw = (now: number) => {
        const delta = Math.min(now - last, 50) / 1000;
        last = now;
        const scrolled = Math.abs(window.scrollY - lastScroll);
        lastScroll = window.scrollY;
        const goal = holding ? 1 : Math.min(1, scrolled / 60);
        speed.value += (goal - speed.value) * 0.06;
        travel += delta * (1.4 + speed.value * 22);

        prints.forEach((mesh, i) => {
          const side = i % 4;
          const z = (((i >> 2) * 4.4 + side * 1.1 + travel) % 35.2) - 32.2;
          mesh.position.set(
            side === 0 ? -halfWidth : side === 1 ? halfWidth : 0,
            side === 2 ? 3.6 : side === 3 ? -3.6 : 0,
            z,
          );
        });
        streaks.forEach(([x, y, offset], i) => {
          const z = ((offset + travel * 1.6) % 35) - 33;
          points.set([x, y, z, x, y, z - 0.03 - speed.value * 4], i * 6);
        });
        attribute.needsUpdate = true;

        camera.rotation.y += (-mouseX * 0.3 - camera.rotation.y) * 0.05;
        camera.rotation.x += (-mouseY * 0.2 - camera.rotation.x) * 0.05;
        camera.rotation.z = Math.sin(travel * 0.08) * 0.04;
        camera.fov = 65 + speed.value * 25;
        camera.updateProjectionMatrix();

        if (meter.current) {
          meter.current.textContent = `1/${Math.round(30 + speed.value * 3970)}`;
        }
        renderer.render(scene, camera);
        frame = requestAnimationFrame(draw);
      };
      const visibility = new IntersectionObserver(([entry]) => {
        cancelAnimationFrame(frame);
        last = performance.now();
        if (entry.isIntersecting) frame = requestAnimationFrame(draw);
      });
      visibility.observe(section);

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
        stage.removeEventListener("pointerdown", down);
        stage.removeEventListener("keydown", key);
        stage.removeEventListener("keyup", key);
        window.removeEventListener("pointerup", up);
        window.removeEventListener("pointercancel", up);
        window.removeEventListener("blur", up);
        window.removeEventListener("pointermove", move);
        renderer.domElement.removeEventListener("webglcontextlost", lost);
        [geometry, lineGeometry, lineMaterial, ...materials, ...textures].forEach((item) =>
          item.dispose(),
        );
        renderer.dispose();
        renderer.forceContextLoss();
        renderer.domElement.remove();
      };
    };

    start().catch((error: unknown) => {
      if (cancelled) return;
      console.error(
        "FolkFrame: Hero WebGL animation failed to initialize; showing static fallback.",
        error,
      );
      setReady(false);
    });
    return () => {
      cancelled = true;
      dispose();
      setReady(false);
    };
  }, [reduced, meter]);

  return (
    <div ref={host} className="hz__scene" data-ready={ready} aria-hidden="true">
      <div className="hz__fallback">{fallback}</div>
    </div>
  );
}
