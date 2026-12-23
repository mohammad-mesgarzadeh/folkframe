import { useEffect, useRef } from 'react';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import '@/styles/chrome.css';

const MAGNETIC =
  '.hero__actions a, .icon-button, .hall__view, .closing__content a, .community__body > a';

export function PointerFX() {
  const ref = useRef<HTMLDivElement>(null);
  const enabled = useMediaQuery('(pointer: fine) and (prefers-reduced-motion: no-preference)');

  useEffect(() => {
    const ring = ref.current;
    if (!enabled || !ring) return;
    let held: HTMLElement | null = null;

    const release = () => {
      if (held) held.style.translate = '';
      held = null;
    };
    const move = (e: PointerEvent) => {
      const target = e.target instanceof Element ? e.target : null;
      ring.style.translate = `${e.clientX}px ${e.clientY}px`;
      ring.dataset.visible = 'true';
      ring.dataset.active = String(Boolean(target?.closest('a, button')));

      const next = target?.closest<HTMLElement>(MAGNETIC) ?? null;
      if (next !== held) release();
      held = next;
      if (!held) return;
      const box = held.getBoundingClientRect();
      const x = (e.clientX - box.left - box.width / 2) * 0.2;
      const y = (e.clientY - box.top - box.height / 2) * 0.2;
      held.style.translate = `${x}px ${y}px`;
    };
    const leave = () => {
      ring.dataset.visible = 'false';
      release();
    };

    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    return () => {
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', leave);
      leave();
    };
  }, [enabled]);

  return enabled ? <div ref={ref} className="cursor-ring" aria-hidden="true" /> : null;
}