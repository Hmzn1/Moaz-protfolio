import { createElement, useEffect, useRef } from 'react';
import { Platform } from 'react-native';

// Pulls its child toward the pointer when the pointer is within `reach` px of it, and springs back when it leaves.
// Web with a mouse only; elsewhere it renders the child untouched.
export default function Magnet({ children, reach = 28, pull = 0.3, max = 8, block = false }) {
  const ref = useRef(null);
  useEffect(() => {
    if (Platform.OS !== 'web' || window.matchMedia('(hover: none), (prefers-reduced-motion: reduce)').matches) return;
    const el = ref.current;
    let x = 0, y = 0, tx = 0, ty = 0, id = 0;
    const tick = () => {
      x += (tx - x) * 0.18; y += (ty - y) * 0.18;
      el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      id = Math.hypot(tx - x, ty - y) < 0.05 && !tx && !ty ? 0 : requestAnimationFrame(tick);
    };
    let ev = null, q = 0;
    const move = (e) => { ev = e; if (!q) q = requestAnimationFrame(measure); };
    const measure = () => {
      q = 0; const e = ev;
      const b = el.getBoundingClientRect();
      const dx = e.clientX - (b.left + b.width / 2), dy = e.clientY - (b.top + b.height / 2);
      const near = Math.abs(dx) < b.width / 2 + reach && Math.abs(dy) < b.height / 2 + reach;
      const f = (v) => Math.max(-max, Math.min(max, v * pull));
      tx = near ? f(dx) : 0; ty = near ? f(dy) : 0;
      if (!id) id = requestAnimationFrame(tick);
    };
    window.addEventListener('pointermove', move);
    return () => { cancelAnimationFrame(id); cancelAnimationFrame(q); window.removeEventListener('pointermove', move); };
  }, [reach, pull, max]);
  return createElement('div', { ref, style: { display: block ? 'flex' : 'inline-flex', flexDirection: 'column', willChange: 'transform' } }, children);
}
