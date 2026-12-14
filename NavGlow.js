import { createElement as h, useEffect, useRef } from 'react';
import { Platform } from 'react-native';

// Light inside the nav bar that follows the pointer, with a brighter edge along the bottom line. Web only, ignores clicks.
export default function NavGlow() {
  const ref = useRef(null);
  useEffect(() => {
    if (Platform.OS !== 'web' || window.matchMedia('(hover: none)').matches) return;
    const el = ref.current;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let x = 0, tx = 0, o = 0, to = 0, id = 0;
    const tick = () => {
      const f = reduce ? 1 : 0.16;
      x += (tx - x) * f; o += (to - o) * 0.12;
      el.style.setProperty('--nx', `${x}px`); el.style.opacity = o.toFixed(3);
      id = Math.abs(tx - x) < 0.5 && Math.abs(to - o) < 0.01 ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => { if (!id) id = requestAnimationFrame(tick); };
    const move = (e) => {
      const b = el.getBoundingClientRect();
      const near = e.clientY <= b.bottom + 40;
      tx = e.clientX - b.left; to = near ? 1 : 0;
      if (!o) x = tx;
      wake();
    };
    const leave = () => { to = 0; wake(); };
    window.addEventListener('pointermove', move);
    document.documentElement.addEventListener('pointerleave', leave);
    return () => { cancelAnimationFrame(id); window.removeEventListener('pointermove', move); document.documentElement.removeEventListener('pointerleave', leave); };
  }, []);
  if (Platform.OS !== 'web') return null;
  const spot = 'radial-gradient(220px circle at var(--nx) 50%, rgba(248,250,252,0.12), transparent 70%)';
  const edge = 'radial-gradient(160px circle at var(--nx) 100%, rgba(248,250,252,0.6), transparent 100%)';
  return h('div', { ref, 'aria-hidden': true, style: { position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 0, backgroundImage: `${edge}, ${spot}`, backgroundSize: '100% 1px, 100% 100%', backgroundPosition: 'bottom, 0 0', backgroundRepeat: 'no-repeat' } });
}
