import { useEffect, useRef } from 'react';
import { Platform, View } from 'react-native';

// Scroll-in animation (web). Each wrapped block fades and slides in once, the first time it enters the view.
// Off for reduced motion and where IntersectionObserver is missing: the content just shows.
// While the opening loader is up (html[data-loading]) reveals wait for it, so the hero plays after the curtain opens.
const CSS = `
[data-rv]{transition:opacity .85s cubic-bezier(.16,1,.3,1),transform .85s cubic-bezier(.16,1,.3,1);will-change:opacity,transform}
[data-rv="0"]{opacity:0;transform:translate3d(0,32px,0)}
[data-rv="0"][data-from="left"]{transform:translate3d(-40px,0,0)}
[data-rv="0"][data-from="right"]{transform:translate3d(40px,0,0)}
[data-rv="0"][data-from="scale"]{transform:scale(.92)}
[data-rv="1"]{opacity:1;transform:none;will-change:auto}
`;
const on = () => Platform.OS === 'web' && typeof IntersectionObserver !== 'undefined' && !matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function Reveal({ children, delay = 0, from, style }) {
  const ref = useRef(null);
  const enabled = useRef(on()).current;

  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el) return;
    if (!document.getElementById('rv-style')) {
      const s = document.createElement('style'); s.id = 'rv-style'; s.textContent = CSS; document.head.appendChild(s);
    }
    el.style.transitionDelay = `${delay}ms`;
    let timer = 0, done = false;
    const show = () => {
      if (done) return; done = true; el.dataset.rv = '1';
      setTimeout(() => { el.style.transitionDelay = ''; }, 1400 + delay);
    };
    const whenReady = () => {
      if (!document.documentElement.dataset.loading) return show();
      addEventListener('loader-done', show, { once: true });
      timer = setTimeout(show, 7000); // never stay hidden if the loader fails
    };
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); whenReady(); } }, { threshold: 0.05, rootMargin: '0px 0px -6% 0px' });
    io.observe(el);
    return () => { io.disconnect(); clearTimeout(timer); removeEventListener('loader-done', show); };
  }, []);

  return <View ref={ref} dataSet={enabled ? { rv: '0', from } : undefined} style={style}>{children}</View>;
}
