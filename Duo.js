import { useEffect, useRef } from 'react';
import { Image, Platform, View } from 'react-native';
import { Asset } from 'expo-asset';

// Black-and-white portrait with the colour version revealed inside a soft circle that follows the cursor.
// `ring` draws a circle behind the figure; the head and shoulders stay in front of it, so the head breaks out of the top.
const uri = (m) => Asset.fromModule(m).uri;
const R = 150;
const MASK = 'radial-gradient(circle closest-side, #000 0%, #000 45%, transparent 100%)';

const RING_FILL = 'rgba(248,250,252,0.05)';
const RING_EDGE = 'rgba(248,250,252,0.35)';

export default function Duo({ bw, color, width, ring }) {
  const height = (width * 4) / 3;
  const top = useRef(null);
  const st = useRef({ x: 0, y: 0, tx: 0, ty: 0, r: 0, tr: 0, vr: 0, raf: 0, on: false });

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const s = st.current;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const paint = () => {
      const r = Math.max(s.r, 0.01), el = top.current;
      if (!el) return;
      el.style.maskSize = el.style.webkitMaskSize = `${2 * r}px ${2 * r}px`;
      el.style.maskPosition = el.style.webkitMaskPosition = `${s.x - r}px ${s.y - r}px`;
    };
    const tick = () => {
      s.x += (s.tx - s.x) * 0.2; s.y += (s.ty - s.y) * 0.2;
      s.vr += (s.tr - s.r) * 0.12; s.vr *= 0.78; s.r += s.vr; // spring radius
      if (reduce) s.r = s.tr;
      paint();
      const settled = Math.abs(s.tr - s.r) < 0.4 && Math.abs(s.vr) < 0.1 && Math.hypot(s.tx - s.x, s.ty - s.y) < 0.5;
      s.raf = settled ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => { if (!s.raf) s.raf = requestAnimationFrame(tick); };
    s.move = (e) => {
      const b = e.currentTarget.getBoundingClientRect();
      s.tx = e.clientX - b.left; s.ty = e.clientY - b.top;
      if (!s.on) { s.x = s.tx; s.y = s.ty; s.on = true; }
      s.tr = R; wake();
    };
    s.leave = () => { s.on = false; s.tr = 0; wake(); };
    paint();
    return () => cancelAnimationFrame(s.raf);
  }, []);

  if (Platform.OS !== 'web') {
    return <Image accessibilityLabel="Portrait of Moaz" source={color} style={{ width, height }} resizeMode="contain" />;
  }
  const fill = { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', objectFit: 'contain', userSelect: 'none', WebkitUserDrag: 'none' };
  const d = width * 0.86;
  // With a ring, the figure is cut along the circle below its centre line, so the legs end on the curve; the left hand (left 32%) is left whole, hanging outside it.
  const cy = height * 0.3 + d / 2;
  const cut = ring ? `linear-gradient(#000,#000) 0 0 / 100% ${cy}px no-repeat, linear-gradient(#000,#000) 0 0 / 32% 100% no-repeat, radial-gradient(circle ${d / 2}px at 50% ${cy}px, #000 calc(100% - 1px), transparent 100%)` : undefined;
  return (
    <View style={{ width, height }}>
      <div
        role="img"
        aria-label="Portrait of Moaz. Move the cursor over it to bring the colour in."
        onPointerMove={(e) => st.current.move?.(e)}
        onPointerLeave={() => st.current.leave?.()}
        onPointerCancel={() => st.current.leave?.()}
        style={{ position: 'relative', width, height, touchAction: 'pan-y' }}
      >
        {ring && <div style={{ position: 'absolute', left: (width - d) / 2, top: height * 0.3, width: d, height: d, borderRadius: '50%', background: RING_FILL, border: `2px solid ${RING_EDGE}` }} />}
        <div style={{ position: 'absolute', inset: 0, WebkitMask: cut, mask: cut }}>
        <img alt="" draggable={false} decoding="async" src={uri(bw)} style={fill} />
        <img ref={top} alt="" draggable={false} decoding="async" src={uri(color)} style={{ ...fill, pointerEvents: 'none', WebkitMaskImage: MASK, maskImage: MASK, WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat', maskSize: '0.02px 0.02px', WebkitMaskSize: '0.02px 0.02px' }} />
        </div>
      </div>
    </View>
  );
}
