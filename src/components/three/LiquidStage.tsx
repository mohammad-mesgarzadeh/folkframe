import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/animations/hooks/useReducedMotion";

const vertexShader = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

const fragmentShader = `
uniform sampler2D uFrom;
uniform sampler2D uTo;
uniform float uMix;
uniform float uAspect;
varying vec2 vUv;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0)), f.x), f.y);
}

vec3 photo(sampler2D map, vec2 uv, float split) {
  return vec3(texture2D(map, uv + vec2(split, 0.0)).r,
              texture2D(map, uv).g,
              texture2D(map, uv - vec2(split, 0.0)).b);
}

void main() {
  float r = uAspect / 1.253;
  vec2 uv = (vUv - 0.5) * (r > 1.0 ? vec2(1.0, 1.0 / r) : vec2(r, 1.0)) * 0.94 + 0.5;
  float t = smoothstep(0.15, 0.85, uMix);
  float n = valueNoise(vUv * 4.0);
  float wave = sin(t * 3.14159);
  vec2 shift = (vec2(n, valueNoise(vUv * 4.0 + 7.0)) - 0.5) * wave * 0.18;
  float m = smoothstep(n - 0.1, n + 0.1, t * 1.2 - 0.1);
  vec3 from = photo(uFrom, uv + shift * t, 0.012 * wave);
  vec3 to = photo(uTo, uv - shift * (1.0 - t), 0.012 * wave);
  gl_FragColor = vec4(mix(from, to, m), 1.0);
}`;

/** Liquid photo blend driven by the parent section's scroll. */
export function LiquidStage({ sources }: { sources: readonly string[] }) {
  const host = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const box = host.current;
    const section = box?.closest("section");
    if (!box || !section || reduced) return;
    let cancelled = false;
    let started = false;
    let dispose = () => {};

    const start = async () => {
      const THREE = await import("three");
      if (cancelled) return;
      const loader = new THREE.TextureLoader();
      const textures = await Promise.all(sources.map((src) => loader.loadAsync(src)));
      if (cancelled) {
        textures.forEach((texture) => texture.dispose());
        return;
      }

      const renderer = new THREE.WebGLRenderer({ alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 3));
      const anisotropy = renderer.capabilities.getMaxAnisotropy();
      textures.forEach((texture) => {
        texture.minFilter = THREE.LinearMipmapLinearFilter;
        texture.magFilter = THREE.LinearFilter;
        texture.anisotropy = anisotropy;
        texture.needsUpdate = true;
      });
      const uniforms = {
        uFrom: { value: textures[0] },
        uTo: { value: textures[1] },
        uMix: { value: 0 },
        uAspect: { value: 1 },
      };
      const material = new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader });
      const geometry = new THREE.PlaneGeometry(2, 2);
      const scene = new THREE.Scene();
      scene.add(new THREE.Mesh(geometry, material));
      const camera = new THREE.Camera();

      let frame = 0;
      const draw = () => {
        frame = 0;
        const rect = section.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > window.innerHeight) return;
        const span = Math.max(1, rect.height - window.innerHeight);
        const position = Math.min(1, Math.max(0, -rect.top / span)) * (textures.length - 1);
        const index = Math.min(textures.length - 2, Math.floor(position));
        uniforms.uFrom.value = textures[index];
        uniforms.uTo.value = textures[index + 1];
        uniforms.uMix.value = position - index;
        renderer.render(scene, camera);
      };
      const request = () => {
        if (!frame) frame = requestAnimationFrame(draw);
      };
      const observer = new ResizeObserver(() => {
        renderer.setSize(box.clientWidth, box.clientHeight);
        uniforms.uAspect.value = box.clientWidth / Math.max(1, box.clientHeight);
        draw();
      });
      box.appendChild(renderer.domElement);
      observer.observe(box);
      window.addEventListener("scroll", request, { passive: true });

      dispose = () => {
        cancelAnimationFrame(frame);
        observer.disconnect();
        window.removeEventListener("scroll", request);
        [geometry, material, ...textures].forEach((item) => item.dispose());
        renderer.dispose();
        renderer.forceContextLoss();
        renderer.domElement.remove();
      };
    };

    // Defer the high-resolution texture download until the chapter approaches
    // the viewport so the rest of the page keeps its initial load budget.
    let observer: IntersectionObserver | undefined;
    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          if (started || !entries.some((entry) => entry.isIntersecting)) return;
          started = true;
          observer?.disconnect();
          start().catch(() => {});
        },
        { rootMargin: "200% 0px" },
      );
      observer.observe(section);
    } else {
      started = true;
      start().catch(() => {});
    }

    // On failure the <Photo> underneath stays visible.
    return () => {
      cancelled = true;
      observer?.disconnect();
      dispose();
    };
  }, [reduced, sources]);

  return <div ref={host} className="liquid" aria-hidden="true" />;
}
