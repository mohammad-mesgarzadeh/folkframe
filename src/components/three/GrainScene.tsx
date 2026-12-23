import { useEffect, useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "@/animations/hooks/useReducedMotion";
import type { ImageAsset } from "@/types";

const vertexShader = `
uniform sampler2D uA, uB;
uniform vec2 uRes, uCover, uMouse;
uniform float uMix, uIntro, uScroll, uForce, uTime, uSize;
varying vec3 vColor;
varying float vMove;

void main() {
  vec2 uvp = position.xy;
  float r = position.z;
  float t = smoothstep(0.0, 1.0, clamp(uMix * 1.6 - uvp.x * 0.4 - r * 0.2, 0.0, 1.0));
  float s = smoothstep(0.0, 1.0, clamp(uIntro * 1.6 - r * 0.6, 0.0, 1.0));
  float burst = sin(t * 3.14159);
  vColor = mix(texture2D(uA, uvp).rgb, texture2D(uB, uvp).rgb, t);

  vec3 p = vec3((uvp - 0.5) * uCover, 0.0);
  vec3 dir = vec3(
    sin(r * 91.0 + uvp.y * 9.0 + uTime),
    cos(r * 57.0 + uvp.x * 9.0 + uTime),
    sin(r * 33.0 + uTime * 0.5));
  p += dir * (burst * 150.0 + (1.0 - s) * 700.0 + uScroll * uScroll * 600.0 * r);

  vec2 d = p.xy - uMouse;
  float push = smoothstep(150.0, 0.0, length(d)) * uForce;
  p.xy += normalize(d + 0.001) * push * 55.0;
  p.z += push * 160.0 + sin(uTime + uvp.x * 6.0 + uvp.y * 4.0) * 8.0;

  float k = 1.0 / (1.0 - clamp(p.z / 1000.0, -0.8, 0.6));
  vMove = clamp(burst + push + uScroll + 1.0 - s, 0.0, 1.0);
  gl_Position = vec4(p.xy * k / (uRes * 0.5), 0.0, 1.0);
  gl_PointSize = uSize * k * (1.0 - vMove * 0.4);
}`;

const fragmentShader = `
uniform float uScroll;
varying vec3 vColor;
varying float vMove;

void main() {
  if (vMove > 0.08 && length(gl_PointCoord - 0.5) > 0.5) discard;
  gl_FragColor = vec4(vColor * (1.0 + vMove * 0.35), 1.0 - uScroll * 0.85);
}`;

export function GrainScene({
  frames,
  index,
  fallback,
}: {
  frames: readonly ImageAsset[];
  index: number;
  fallback: ReactNode;
}) {
  const host = useRef<HTMLDivElement>(null);
  const wanted = useRef(index);
  const reduced = useReducedMotion();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    wanted.current = index;
  }, [index]);

  useEffect(() => {
    const box = host.current;
    if (!box || reduced) return;
    let cancelled = false;
    let dispose = () => {};

    const start = async () => {
      const THREE = await import("three");
      const loader = new THREE.TextureLoader();
      const textures = await Promise.all(
        frames.map((f) => loader.loadAsync(`${import.meta.env.BASE_URL}images/${f.src}.webp`)),
      );
      if (cancelled) return textures.forEach((t) => t.dispose());

      const renderer = new THREE.WebGLRenderer({ alpha: true, powerPreference: "high-performance" });
      const dpr = Math.min(window.devicePixelRatio, 1.5);
      renderer.setPixelRatio(dpr);

      const cols = window.innerWidth < 700 ? 220 : 360;
      const rows = Math.round((cols * 9) / 16);
      const points = new Float32Array(cols * rows * 3);
      for (let i = 0; i < cols * rows; i++) {
        points.set(
          [((i % cols) + 0.5) / cols, (Math.floor(i / cols) + 0.5) / rows, Math.random()],
          i * 3,
        );
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.BufferAttribute(points, 3));

      let shown = wanted.current;
      const u = {
        uA: { value: textures[shown] },
        uB: { value: textures[shown] },
        uRes: { value: new THREE.Vector2(1, 1) },
        uCover: { value: new THREE.Vector2(1, 1) },
        uMouse: { value: new THREE.Vector2(9999, 9999) },
        uMix: { value: 0 },
        uIntro: { value: 0 },
        uScroll: { value: 0 },
        uForce: { value: 0 },
        uTime: { value: 0 },
        uSize: { value: 4 },
      };
      const material = new THREE.ShaderMaterial({
        uniforms: u,
        vertexShader,
        fragmentShader,
        transparent: true,
        depthTest: false,
      });
      const mesh = new THREE.Points(geometry, material);
      mesh.frustumCulled = false;
      const scene = new THREE.Scene();
      scene.add(mesh);
      const camera = new THREE.Camera();
      box.appendChild(renderer.domElement);

      const resize = () => {
        const { clientWidth: w, clientHeight: h } = box;
        if (!w || !h) return;
        renderer.setSize(w, h);
        const width = Math.max(w, (h * 16) / 9) * 1.04;
        u.uRes.value.set(w, h);
        u.uCover.value.set(width, (width * 9) / 16);
        u.uSize.value = (width / cols) * dpr * 1.2;
      };
      const observer = new ResizeObserver(resize);
      observer.observe(box);
      resize();

      const target = new THREE.Vector2(9999, 9999);
      let force = 0;
      const move = (e: PointerEvent) => {
        const rect = box.getBoundingClientRect();
        target.set(e.clientX - rect.left - rect.width / 2, rect.height / 2 - (e.clientY - rect.top));
        force = 1;
      };
      const leave = () => (force = 0);
      window.addEventListener("pointermove", move, { passive: true });
      window.addEventListener("pointerup", leave);
      document.documentElement.addEventListener("pointerleave", leave);

      const section = box.closest("section")!;
      let frame = 0;
      let last = performance.now();
      let next = shown;
      const draw = (now: number) => {
        const delta = Math.min(now - last, 50) / 1000;
        last = now;
        u.uTime.value += delta;
        u.uIntro.value = Math.min(1, u.uIntro.value + delta / 2.4);

        if (next === shown && wanted.current !== shown) {
          next = wanted.current;
          u.uB.value = textures[next];
        }
        if (next !== shown) {
          u.uMix.value = Math.min(1, u.uMix.value + delta / 1.8);
          if (u.uMix.value === 1) {
            shown = next;
            u.uA.value = textures[shown];
            u.uMix.value = 0;
          }
        }

        const rect = section.getBoundingClientRect();
        const span = Math.max(1, rect.height - window.innerHeight);
        u.uScroll.value = Math.min(1, Math.max(0, -rect.top / span));
        u.uMouse.value.lerp(target, 0.12);
        u.uForce.value += (force - u.uForce.value) * 0.08;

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
        window.removeEventListener("pointerup", leave);
        document.documentElement.removeEventListener("pointerleave", leave);
        renderer.domElement.removeEventListener("webglcontextlost", lost);
        [geometry, material, ...textures].forEach((item) => item.dispose());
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
  }, [reduced, frames]);

  return (
    <div ref={host} className="hx__scene" data-ready={ready} aria-hidden="true">
      <div className="hx__fallback">{fallback}</div>
    </div>
  );
}