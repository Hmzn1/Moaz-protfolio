import { createElement as h, useEffect, useRef } from 'react';
import { Platform } from 'react-native';

// Page background (web only): navy gradient, 64px hairline grid and a spotlight that follow the pointer, two travelling hairlines.
// Fixed and pointer-events: none, so it sits behind everything and never takes a click. Off-white at low opacity only.
const CSS = `
.bg-layer{position:fixed;inset:0;z-index:0;overflow:hidden;pointer-events:none;background:linear-gradient(135deg,#0B132B 0%,#2B3350 100%)}
.bg-grid,.bg-hot{position:absolute;background-image:linear-gradient(to right,rgba(248,250,252,.09) 1px,transparent 1px),linear-gradient(to bottom,rgba(248,250,252,.09) 1px,transparent 1px);background-size:64px 64px}
.bg-grid{inset:0;opacity:.3}
.bg-hot{top:0;left:0;width:340px;height:340px;will-change:transform;-webkit-mask-image:radial-gradient(closest-side,#000 15%,transparent 80%);mask-image:radial-gradient(closest-side,#000 15%,transparent 80%)}
.bg-spot{top:0;left:0;width:520px;height:520px;position:absolute;will-change:transform;background:radial-gradient(closest-side,rgba(248,250,252,.06),transparent 70%);transition:opacity .4s}
.bg-h,.bg-v{position:absolute;opacity:0}
.bg-h{top:256px;left:0;width:220px;height:1px;background:linear-gradient(90deg,transparent,rgba(248,250,252,.45),transparent);animation:bgH 7.5s cubic-bezier(.4,0,.2,1) infinite}
.bg-v{top:0;left:512px;width:1px;height:200px;background:linear-gradient(180deg,transparent,rgba(248,250,252,.38),transparent);animation:bgV 8.5s cubic-bezier(.4,0,.2,1) infinite 1.8s}
@keyframes bgH{0%{transform:translateX(-240px);opacity:0}15%,85%{opacity:1}100%{transform:translateX(100vw);opacity:0}}
@keyframes bgV{0%{transform:translateY(-220px);opacity:0}15%,85%{opacity:1}100%{transform:translateY(100vh);opacity:0}}
@media (prefers-reduced-motion:reduce){.bg-h,.bg-v{animation:none;display:none}}
`;

export default function Background() {
  const ref = useRef(null);
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    if (!document.getElementById('bg-style')) {
      const st = document.createElement('style');
      st.id = 'bg-style'; st.textContent = CSS; document.head.appendChild(st);
    }
    const el = ref.current;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y, id = 0;
    const spot = el.querySelector('.bg-spot'), hot = el.querySelector('.bg-hot');
    const paint = () => {
      spot.style.transform = `translate3d(${x - 260}px, ${y - 260}px, 0)`;
      hot.style.transform = `translate3d(${x - 170}px, ${y - 170}px, 0)`;
      hot.style.backgroundPosition = `${170 - x}px ${170 - y}px`;
    };
    const tick = () => {
      const f = reduce ? 1 : 0.14;
      x += (tx - x) * f; y += (ty - y) * f; paint();
      id = Math.hypot(tx - x, ty - y) < 0.5 ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => { if (!id) id = requestAnimationFrame(tick); };
    const move = (e) => { tx = e.clientX; ty = e.clientY; spot.style.opacity = '1'; wake(); };
    const leave = () => { tx = innerWidth / 2; ty = innerHeight / 2; spot.style.opacity = '0'; wake(); };
    paint();
    addEventListener('pointermove', move);
    document.documentElement.addEventListener('pointerleave', leave);
    return () => { cancelAnimationFrame(id); removeEventListener('pointermove', move); document.documentElement.removeEventListener('pointerleave', leave); };
  }, []);
  if (Platform.OS !== 'web') return null;
  return h('div', { ref, 'aria-hidden': true, className: 'bg-layer' },
    h('div', { className: 'bg-grid' }), h('div', { className: 'bg-hot' }), h('div', { className: 'bg-spot' }), h('div', { className: 'bg-h' }), h('div', { className: 'bg-v' }));
}
