import { createElement as h, useEffect, useRef } from 'react';
import { Platform } from 'react-native';

// Pointer dot + soft halo, and a shockwave ring on click. Off-white only, pointer-events: none.
// Only with a fine pointer and without reduced motion; otherwise the native cursor stays and nothing renders.
const HIDE = '@media (pointer: fine){html,body,body *{cursor:none !important}input,textarea{cursor:text !important}}';

export default function Cursor() {
  const dot = useRef(null);
  const halo = useRef(null);
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const ok = window.matchMedia('(pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!ok) return;
    const st = document.createElement('style');
    st.textContent = HIDE; document.head.appendChild(st);
    const d = dot.current, hl = halo.current;
    let x = -100, y = -100, hx = -100, hy = -100, scale = 1, target = 1, id = 0, shown = false;
    const tick = () => {
      hx += (x - hx) * 0.18; hy += (y - hy) * 0.18; scale += (target - scale) * 0.18;
      hl.style.transform = `translate3d(${hx - 22}px, ${hy - 22}px, 0) scale(${scale})`;
      id = Math.hypot(x - hx, y - hy) < 0.1 && Math.abs(target - scale) < 0.005 ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => { if (!id) id = requestAnimationFrame(tick); };
    const move = (e) => {
      if (e.pointerType === 'touch') return;
      x = e.clientX; y = e.clientY;
      d.style.transform = `translate3d(${x - 3}px, ${y - 3}px, 0)`;
      target = e.target.closest?.('[role=button],[role=link],a,button') ? 1.5 : 1;
      if (!shown) { shown = true; hx = x; hy = y; d.style.opacity = hl.style.opacity = '1'; }
      wake();
    };
    const hide = () => { shown = false; d.style.opacity = hl.style.opacity = '0'; };
    const down = (e) => {
      if (e.pointerType === 'touch') return;
      const r = document.createElement('div');
      r.setAttribute('aria-hidden', 'true');
      Object.assign(r.style, { position: 'fixed', left: `${e.clientX}px`, top: `${e.clientY}px`, width: '20px', height: '20px', borderRadius: '50%', boxSizing: 'border-box', pointerEvents: 'none', zIndex: 60, border: '1.5px solid rgba(248,250,252,0.9)', background: 'radial-gradient(circle, rgba(248,250,252,0.2) 0%, transparent 70%)' });
      document.body.appendChild(r);
      const a = r.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: 'translate(-50%,-50%) scale(6.5)', opacity: 0 }], { duration: 650, easing: 'cubic-bezier(0.16,1,0.3,1)' });
      a.onfinish = () => r.remove();
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerdown', down);
    document.documentElement.addEventListener('pointerleave', hide);
    return () => { cancelAnimationFrame(id); st.remove(); window.removeEventListener('pointermove', move); window.removeEventListener('pointerdown', down); document.documentElement.removeEventListener('pointerleave', hide); };
  }, []);
  if (Platform.OS !== 'web') return null;
  const base = { position: 'fixed', top: 0, left: 0, pointerEvents: 'none', opacity: 0, transition: 'opacity 200ms', willChange: 'transform' };
  return h('div', { 'aria-hidden': true },
    h('div', { ref: halo, style: { ...base, zIndex: 50, width: 44, height: 44, borderRadius: '50%', background: 'radial-gradient(circle, rgba(248,250,252,0.22) 0%, rgba(248,250,252,0.08) 50%, rgba(248,250,252,0) 72%)' } }),
    h('div', { ref: dot, style: { ...base, zIndex: 61, width: 6, height: 6, borderRadius: '50%', background: '#F8FAFC' } }));
}
