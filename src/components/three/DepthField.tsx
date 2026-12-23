import { useEffect, useRef } from 'react';
import { useReducedMotion } from '@/animations/hooks/useReducedMotion';

/** Page-wide backdrop. Renders only while the camera is moving. */
export function DepthField() {
  const host = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const box = host.current;
    if (!box || reduced) return;
    let cancelled = false;
    let dispose = () => {};

    const start = async () => {
      const THREE = await import('three');
      if (cancelled) return;
      const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
      const scene = new THREE.Scene();
      scene.fog = new THREE.Fog(0x0e161b, 4, 28);
      const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 40);

      const corners = [[-2, -1.4], [2, -1.4], [2, 1.4], [-2, 1.4]].map(
        ([x, y]) => new THREE.Vector3(x, y, 0),
      );
      const frameGeometry = new THREE.BufferGeometry().setFromPoints(corners);
      const amber = new THREE.LineBasicMaterial({ color: 0xf2b705, transparent: true, opacity: 0.45 });
      const white = new THREE.LineBasicMaterial({ color: 0xe8eef0, transparent: true, opacity: 0.18 });
      for (let i = 0; i < 30; i += 1) {
        const frame = new THREE.LineLoop(frameGeometry, i % 4 === 0 ? amber : white);
        frame.position.set(Math.sin(i * 2.4) * 4, Math.cos(i * 1.7) * 2.2, -i * 3);
        frame.rotation.z = Math.sin(i) * 0.3;
        scene.add(frame);
      }

      const positions = new Float32Array(500 * 3);
      for (let i = 0; i < positions.length; i += 3) {
        positions[i] = (Math.random() - 0.5) * 18;
        positions[i + 1] = (Math.random() - 0.5) * 12;
        positions[i + 2] = -Math.random() * 90;
      }
      const dustGeometry = new THREE.BufferGeometry();
      dustGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const dust = new THREE.PointsMaterial({ color: 0xf2b705, size: 0.04 });
      scene.add(new THREE.Points(dustGeometry, dust));

      box.appendChild(renderer.domElement);
      let current = 0;
      let frameId = 0;
      const draw = () => {
        frameId = 0;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const target = max > 0 ? window.scrollY / max : 0;
        current += (target - current) * 0.08;
        camera.position.z = 6 - current * 75;
        camera.rotation.z = current * Math.PI * 0.5;
        renderer.render(scene, camera);
        if (Math.abs(target - current) > 0.0002) request();
      };
      const request = () => {
        if (!frameId) frameId = requestAnimationFrame(draw);
      };
      const resize = () => {
        renderer.setSize(window.innerWidth, window.innerHeight);
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        request();
      };
      window.addEventListener('scroll', request, { passive: true });
      window.addEventListener('resize', resize);
      resize();

      dispose = () => {
        cancelAnimationFrame(frameId);
        window.removeEventListener('scroll', request);
        window.removeEventListener('resize', resize);
        [frameGeometry, dustGeometry, amber, white, dust].forEach(item => item.dispose());
        renderer.dispose();
        renderer.forceContextLoss();
        renderer.domElement.remove();
      };
    };

    // Decorative only: without WebGL the flat background remains.
    start().catch(() => {});
    return () => {
      cancelled = true;
      dispose();
    };
  }, [reduced]);

  return <div ref={host} className="depth-field" aria-hidden="true" />;
}