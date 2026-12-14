import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';

// Opening screen (web only): a ring that fills with a live counter, MOAZ rising letter by letter, corner brackets;
// when the page is ready the two navy halves slide apart. Navy and off-white only.
const CSS = `
.ld{position:fixed;inset:0;z-index:100;display:grid;place-items:center;font-family:Lato,system-ui,sans-serif;color:#F8FAFC;overflow:hidden}
.ld-p{position:absolute;left:0;right:0;height:50.6%;background:#0B132B;transition:transform .85s cubic-bezier(.76,0,.24,1)}
.ld-t{top:0}.ld-b{bottom:0}
.ld-out .ld-t{transform:translateY(-101%)}.ld-out .ld-b{transform:translateY(101%)}
.ld::before{content:"";position:absolute;inset:0;z-index:1;background:radial-gradient(circle at 50% 50%,rgba(248,250,252,.08),transparent 45%);pointer-events:none}
.ld-c{position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;gap:30px;transition:opacity .35s,transform .6s cubic-bezier(.76,0,.24,1)}
.ld-out .ld-c{opacity:0;transform:scale(.94)}
.ld-ring{position:relative;width:150px;height:150px}
.ld-ring svg{position:absolute;inset:0;width:100%;height:100%}
.ld-dash{transform-origin:50% 50%;animation:ldSpin 14s linear infinite}
.ld-num{position:absolute;inset:0;display:grid;place-items:center;font-size:30px;font-weight:900;font-variant-numeric:tabular-nums;letter-spacing:.02em}
.ld-word{display:flex;gap:.28em;font-size:46px;font-weight:900;letter-spacing:.12em;line-height:1.1;overflow:hidden;padding:2px 0}
.ld-l{display:inline-block;transform:translateY(115%);opacity:0;animation:ldUp .8s cubic-bezier(.16,1,.3,1) forwards}
.ld-sub{font-size:13px;letter-spacing:.42em;opacity:0;color:rgba(248,250,252,.6);animation:ldFade .8s ease 1s forwards}
.ld-k{position:absolute;z-index:2;width:30px;height:30px;border:0 solid #F8FAFC;opacity:0;animation:ldFade .8s ease .2s forwards;transition:opacity .3s}
.ld-out .ld-k{opacity:0!important}
.ld-k1{top:24px;left:24px;border-top-width:2px;border-left-width:2px}.ld-k2{top:24px;right:24px;border-top-width:2px;border-right-width:2px}
.ld-k3{bottom:24px;left:24px;border-bottom-width:2px;border-left-width:2px}.ld-k4{bottom:24px;right:24px;border-bottom-width:2px;border-right-width:2px}
@keyframes ldSpin{to{transform:rotate(360deg)}}
@keyframes ldUp{to{transform:translateY(0);opacity:1}}
@keyframes ldFade{to{opacity:1}}
@media (prefers-reduced-motion:reduce){
.ld-dash{animation:none}.ld-l,.ld-sub,.ld-k{animation:none;transform:none;opacity:1}.ld-sub{opacity:.6}
.ld-p{transition:opacity .4s}.ld-out .ld-t,.ld-out .ld-b{transform:none;opacity:0}.ld-out .ld-c{transform:none}
}
`;
const C = 2 * Math.PI * 62; // ring length
const MIN = 600;            // shortest time the screen stays up, ms
const KEY = 'loader-seen';  // sessionStorage: shown once per visit (per tab session)
const seen = () => { try { return sessionStorage.getItem(KEY) === '1'; } catch { return false; } };

export default function Loader() {
  const [gone, setGone] = useState(() => Platform.OS !== 'web' || seen());
  const [out, setOut] = useState(false);
  const arc = useRef(null);
  const num = useRef(null);

  useEffect(() => {
    if (Platform.OS !== 'web' || seen()) return;
    if (!document.getElementById('ld-style')) {
      const s = document.createElement('style'); s.id = 'ld-style'; s.textContent = CSS; document.head.appendChild(s);
    }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let ready = false, raf = 0, dead = false, t0 = performance.now();
    const loaded = new Promise((r) => (document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true })));
    // Page ready = window loaded and fonts in; never wait past 5 s.
    Promise.race([Promise.all([loaded, new Promise((r) => setTimeout(r, 400)).then(() => document.fonts?.ready)]), new Promise((r) => setTimeout(r, 5000))]).then(() => { ready = true; });
    const tick = (now) => {
      const k = Math.min(1, (now - t0) / (reduce ? 300 : MIN));
      let p = 1 - Math.pow(1 - k, 3);
      if (!ready) p = Math.min(p, 0.99);
      arc.current?.setAttribute('stroke-dashoffset', String(C * (1 - p)));
      if (num.current) num.current.textContent = String(Math.floor(p * 100)).padStart(2, '0');
      if (dead) return;
      if (p >= 1) { try { sessionStorage.setItem(KEY, '1'); } catch {} setOut(true); setTimeout(() => { delete document.documentElement.dataset.loading; dispatchEvent(new Event('loader-done')); }, reduce ? 0 : 450); setTimeout(() => !dead && setGone(true), reduce ? 450 : 1000); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { dead = true; cancelAnimationFrame(raf); };
  }, []);

  if (gone) return null;
  const letters = 'MOAZ'.split('');
  return (
    <div className={`ld${out ? ' ld-out' : ''}`} role="status" aria-live="polite" aria-label="Loading">
      <div className="ld-p ld-t" /><div className="ld-p ld-b" />
      <i className="ld-k ld-k1" /><i className="ld-k ld-k2" /><i className="ld-k ld-k3" /><i className="ld-k ld-k4" />
      <div className="ld-c" aria-hidden="true">
        <div className="ld-ring">
          <svg viewBox="0 0 150 150">
            <circle className="ld-dash" cx="75" cy="75" r="72" fill="none" stroke="rgba(248,250,252,0.3)" strokeWidth="1" strokeDasharray="2 7" />
            <circle cx="75" cy="75" r="62" fill="none" stroke="rgba(248,250,252,0.12)" strokeWidth="2" />
            <circle ref={arc} cx="75" cy="75" r="62" fill="none" stroke="#F8FAFC" strokeWidth="2" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C} transform="rotate(-90 75 75)" />
          </svg>
          <div className="ld-num" ref={num}>00</div>
        </div>
        <div className="ld-word">{letters.map((l, i) => <span key={i} className="ld-l" style={{ animationDelay: `${0.25 + i * 0.12}s` }}>{l}</span>)}</div>
        <div className="ld-sub">WEB DEVELOPER</div>
      </div>
    </div>
  );
}
