import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { useReducedMotion } from "@/animations/hooks/useReducedMotion";
import type { ImageAsset } from "@/types";

const vertexShader = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

const fragmentShader = `
uniform sampler2D uMap;
uniform float uP, uAspect, uForce;
uniform vec2 uMouse;
varying vec2 vUv;

void main() {
  vec2 st = (vUv - 0.5) * vec2(uAspect, 1.0);
  float img = 16.0 / 9.0;
  vec2 cover = uAspect > img ? vec2(1.0, img / uAspect) : vec2(uAspect / img, 1.0);
  vec2 uv = (vUv - 0.5) * cover / mix(1.2, 1.02, uP) + 0.5;

  // ذره‌بین
  vec2 d = st - uMouse;
  float r = length(d) / 0.17;
  float loupe = (1.0 - smoothstep(0.98, 1.0, r)) * uForce;
  uv -= d / vec2(uAspect, 1.0) * cover * 0.35 * max(0.0, 1.0 - r * r) * loupe;

  // فوکوس و خطای رنگی
  float sharp = max(smoothstep(0.15, 0.7, uP), loupe);
  float blur = (1.0 - sharp) * 0.028;
  vec2 ca = (vUv - 0.5) * (1.0 - sharp) * 0.02 + d * loupe * r * r * 0.05;
  vec3 color = vec3(0.0);
  for (int i = 0; i < 24; i++) {
    float a = float(i) * 2.39996;
    vec2 o = vec2(cos(a) / uAspect, sin(a)) * sqrt(float(i) / 24.0) * blur;
    color += vec3(
      texture2D(uMap, uv + o + ca).r,
      texture2D(uMap, uv + o).g,
      texture2D(uMap, uv + o - ca).b);
  }
  color /= 24.0;
  color = mix(vec3(dot(color, vec3(0.3, 0.59, 0.11))), color, 0.2 + 0.8 * sharp);

  // تیغه‌های دیافراگم
  float seg = 1.0472;
  float a = atan(st.y, st.x) + uP * 2.2;
  float hex = cos(floor(0.5 + a / seg) * seg - a) * length(st);
  float open = mix(0.2, length(vec2(uAspect, 1.0)) * 0.62, smoothstep(0.0, 0.65, uP));
  float outside = smoothstep(open - 0.003, open + 0.003, hex);
  vec3 blade = vec3(0.035, 0.06, 0.08) + 0.025 * fract(a / seg) ;
  color = mix(color, blade, outside);
  color += vec3(0.55, 0.82, 1.0) * (1.0 - smoothstep(0.0, 0.008, abs(hex - open))) * 0.7;

  // لبه‌ی شیشه
  color += (1.0 - smoothstep(0.0, 0.04, abs(r - 1.0))) * uForce * 0.55;

  gl_FragColor = vec4(color, 1.0);
}`;

export function LensScene({
  image,
  progress,
  fallback,
}: {
  image: ImageAsset;
  progress: RefObject<{ p: number }>;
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
      const map = await new THREE.TextureLoader().loadAsync(
        `${import.meta.env.BASE_URL}images/${image.src}.webp`,
      );
      if (cancelled) return map.dispose();

      const renderer = new THREE.WebGLRenderer();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      const uniforms = {
        uMap: { value: map },
        uP: { value: 0 },
        uAspect: { value: 1 },
        uForce: { value: 0 },
        uMouse: { value: new THREE.Vector2() },
      };
      const geometry = new THREE.PlaneGeometry(2, 2);
      const material = new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader });
      const scene = new THREE.Scene();
      scene.add(new THREE.Mesh(geometry, material));
      const camera = new THREE.Camera();
      box.appendChild(renderer.domElement);

      const resize = () => {
        const { clientWidth: w, clientHeight: h } = box;
        if (!w || !h) return;
        renderer.setSize(w, h);
        uniforms.uAspect.value = w / h;
      };
      const observer = new ResizeObserver(resize);
      observer.observe(box);
      resize();

      const target = new THREE.Vector2();
      let force = 0;
      const move = (e: PointerEvent) => {
        const rect = box.getBoundingClientRect();
        target.set(
          (e.clientX - rect.left - rect.width / 2) / rect.height,
          0.5 - (e.clientY - rect.top) / rect.height,
        );
        force = 1;
      };
      const leave = () => (force = 0);
      const stage = box.parentElement!;
      stage.addEventListener("pointermove", move, { passive: true });
      stage.addEventListener("pointerleave", leave);
      stage.addEventListener("pointercancel", leave);

      let frame = 0;
      const draw = () => {
        uniforms.uP.value = progress.current?.p ?? 1;
        uniforms.uMouse.value.lerp(target, 0.12);
        uniforms.uForce.value += (force - uniforms.uForce.value) * 0.1;
        renderer.render(scene, camera);
        frame = requestAnimationFrame(draw);
      };
      const visibility = new IntersectionObserver(([entry]) => {
        cancelAnimationFrame(frame);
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
        stage.removeEventListener("pointermove", move);
        stage.removeEventListener("pointerleave", leave);
        stage.removeEventListener("pointercancel", leave);
        renderer.domElement.removeEventListener("webglcontextlost", lost);
        [geometry, material, map].forEach((item) => item.dispose());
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
  }, [reduced, image, progress]);

  return (
    <div ref={host} className="lx__scene" data-ready={ready}>
      <div className="lx__fallback">{fallback}</div>
    </div>
  );
}