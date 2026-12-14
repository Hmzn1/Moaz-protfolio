import { createElement as h, useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';

// Background music with one small toggle. Web only. Starts silent: the first click or key press anywhere
// (except on the toggle) fades it in. The track is not loaded until then. If public/audio/ambient.mp3 is missing, renders nothing.
const SRC = 'audio/ambient.mp3';
const KEY = 'ambient-muted';
const VOLUME = 0.1;
const CSS = `
.ambient-toggle{position:fixed;bottom:24px;right:24px;z-index:40;display:inline-flex;align-items:center;gap:8px;height:32px;padding:0 14px;border-radius:999px;border:1px solid rgba(248,250,252,.15);background:#0B132B;color:#F8FAFC;font:500 12px/1 inherit;letter-spacing:.08em;cursor:pointer}
.ambient-toggle:hover{background:rgba(248,250,252,.10)}
.ambient-toggle:focus-visible{outline:2px solid #F8FAFC;outline-offset:2px}
.ambient-dot{width:6px;height:6px;border-radius:50%;background:#F8FAFC;opacity:.4}
.ambient-toggle[aria-pressed=true] .ambient-dot{opacity:1}
`;
const store = {
  get: () => { try { return localStorage.getItem(KEY); } catch { return null; } },
  set: (v) => { try { localStorage.setItem(KEY, v); } catch {} },
};

export default function AmbientAudio() {
  const audio = useRef(null);
  const fade = useRef(0);
  const wasPlaying = useRef(false);
  const [exists, setExists] = useState(false);
  const [on, setOn] = useState(false);
  const onRef = useRef(false);
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const ramp = useCallback((to, ms, done) => {
    cancelAnimationFrame(fade.current);
    const a = audio.current;
    if (!a) return;
    if (reduced() || !ms) { a.volume = to; done?.(); return; }
    const from = a.volume, t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - t0) / ms);
      a.volume = from + (to - from) * k;
      if (k < 1) fade.current = requestAnimationFrame(step); else done?.();
    };
    fade.current = requestAnimationFrame(step);
  }, []);

  const play = useCallback(async () => {
    const a = audio.current;
    if (!a) return false;
    try {
      a.volume = 0;
      await a.play();
      ramp(VOLUME, 1500);
      onRef.current = true; setOn(true); store.set('0');
      return true;
    } catch { return false; } // autoplay refused or file not playable: stay off, no message
  }, [ramp]);

  const stop = useCallback(() => {
    onRef.current = false; setOn(false); store.set('1');
    ramp(0, 600, () => audio.current?.pause());
  }, [ramp]);

  // Does the file exist? A cheap HEAD request; the dev server answers 200 with a page for unknown paths, so check the type too.
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    let dead = false;
    fetch(SRC, { method: 'HEAD' })
      .then((r) => { if (!dead) { if (r.ok && (r.headers.get('content-type') || '').startsWith('audio')) setExists(true); else console.warn('AmbientAudio: public/audio/ambient.mp3 not found, sound button hidden.'); } })
      .catch(() => { if (!dead) console.warn('AmbientAudio: public/audio/ambient.mp3 not found, sound button hidden.'); });
    return () => { dead = true; };
  }, []);

  useEffect(() => {
    if (!exists) return;
    if (!document.getElementById('ambient-style')) {
      const s = document.createElement('style'); s.id = 'ambient-style'; s.textContent = CSS; document.head.appendChild(s);
    }
    const unlock = async (e) => {
      if (e.target.closest?.('[data-audio-toggle]')) return;
      if (await play()) { removeEventListener('pointerdown', unlock, true); removeEventListener('keydown', unlock, true); }
    };
    if (store.get() !== '1') { addEventListener('pointerdown', unlock, true); addEventListener('keydown', unlock, true); }
    const vis = () => {
      const a = audio.current;
      if (!a) return;
      if (document.hidden) { wasPlaying.current = onRef.current; if (onRef.current) a.pause(); }
      else if (wasPlaying.current && onRef.current) a.play().catch(() => {});
    };
    document.addEventListener('visibilitychange', vis);
    return () => {
      removeEventListener('pointerdown', unlock, true); removeEventListener('keydown', unlock, true);
      document.removeEventListener('visibilitychange', vis);
      cancelAnimationFrame(fade.current); audio.current?.pause();
    };
  }, [exists, play]);

  if (Platform.OS !== 'web' || !exists) return null;
  return h('div', null,
    h('audio', { ref: audio, src: SRC, loop: true, preload: 'none' }),
    h('button', { type: 'button', 'data-audio-toggle': '', 'aria-pressed': on, 'aria-label': 'Toggle background music', className: 'ambient-toggle', onClick: () => (on ? stop() : play()) },
      h('span', { className: 'ambient-dot', 'aria-hidden': true }), on ? 'SOUND ON' : 'SOUND OFF'));
}
