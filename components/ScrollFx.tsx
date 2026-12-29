'use client';
import { useEffect } from 'react';

/**
 * Smooth wheel scrolling (desktop mouse only) plus scroll variables for the CSS:
 * --sy scroll offset in px, --v smoothed scroll speed (-1..1), --p page progress (0..1).
 * Does nothing with "reduce motion". Touch devices keep native inertial scrolling.
 */
export default function ScrollFx() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const root = document.documentElement;
    const fine = matchMedia('(pointer: fine)').matches;
    let target = window.scrollY;
    let cur = target;
    let last = target;
    let v = 0;
    let smoothing = false;
    let running = false;
    let raf = 0;

    const max = () => Math.max(0, root.scrollHeight - window.innerHeight);

    const tick = () => {
      if (smoothing) {
        cur += (target - cur) * 0.12;
        if (Math.abs(target - cur) < 0.5) { cur = target; smoothing = false; }
        window.scrollTo(0, cur);
      } else {
        cur = window.scrollY;
      }
      const dv = cur - last;
      last = cur;
      v += (Math.max(-1, Math.min(1, dv / 50)) - v) * 0.18;
      root.style.setProperty('--sy', cur.toFixed(1));
      root.style.setProperty('--v', v.toFixed(3));
      const m = max();
      root.style.setProperty('--p', (m > 0 ? cur / m : 0).toFixed(4));
      if (smoothing || Math.abs(v) > 0.002 || dv !== 0) {
        raf = requestAnimationFrame(tick);
      } else {
        running = false;
        root.style.setProperty('--v', '0');
      }
    };
    const start = () => { if (!running) { running = true; raf = requestAnimationFrame(tick); } };

    const onWheel = (e: WheelEvent) => {
      if (!fine || e.ctrlKey || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      let el = e.target as HTMLElement | null;
      while (el && el !== document.body && el !== root) {
        const o = getComputedStyle(el).overflowY;
        if ((o === 'auto' || o === 'scroll') && el.scrollHeight > el.clientHeight) return;
        el = el.parentElement;
      }
      e.preventDefault();
      if (!smoothing) target = window.scrollY;
      const unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? window.innerHeight : 1;
      target = Math.max(0, Math.min(max(), target + e.deltaY * unit));
      smoothing = true;
      start();
    };
    const onKey = () => { smoothing = false; };

    window.addEventListener('scroll', start, { passive: true });
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKey);
    window.addEventListener('touchstart', onKey, { passive: true });
    start();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', start);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('touchstart', onKey);
      ['--sy', '--v', '--p'].forEach((k) => root.style.removeProperty(k));
    };
  }, []);
  return null;
}
