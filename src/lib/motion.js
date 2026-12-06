import { useEffect, useRef } from 'react';
import Lenis from 'lenis';

let lenis = null;

export function startSmoothScroll() {
  if (lenis) return () => {};
  lenis = new Lenis({ lerp: 0.1 });
  let id = requestAnimationFrame(function raf(t) {
    lenis.raf(t);
    id = requestAnimationFrame(raf);
  });
  return () => {
    cancelAnimationFrame(id);
    lenis.destroy();
    lenis = null;
  };
}

export function scrollToId(id, { instant = false } = {}) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis && !instant) lenis.scrollTo(el, { offset: id === 'home' ? 0 : -72 });
  else el.scrollIntoView({ behavior: instant ? 'auto' : 'smooth' });
}

export function lockScroll(locked) {
  if (lenis) locked ? lenis.stop() : lenis.start();
}

/** Calls fn on every scroll/resize, at most once per frame. */
export function useScrollFrame(fn) {
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => {
    let id = 0;
    const tick = () => {
      id = 0;
      ref.current();
    };
    const on = () => {
      if (!id) id = requestAnimationFrame(tick);
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => {
      window.removeEventListener('scroll', on);
      window.removeEventListener('resize', on);
      cancelAnimationFrame(id);
    };
  }, []);
}

/**
 * Parallax: every [data-parallax="0.15"] inside root shifts by speed × its distance
 * from the screen centre. Uses the CSS `translate` property, so hover transforms still work.
 */
export function useParallax(rootRef) {
  useScrollFrame(() => {
    const mid = window.innerHeight / 2;
    rootRef.current?.querySelectorAll('[data-parallax]').forEach((el) => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -200 || r.top > window.innerHeight + 200) return;
      const y = (r.top + r.height / 2 - mid) * -Number(el.dataset.parallax);
      el.style.translate = `0 ${y.toFixed(1)}px`;
    });
  });
}

/** Adds .is-in to every [data-reveal] inside root (now and later) once it scrolls into view. */
export function useRevealAll(rootRef, dep) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: '0px 0px -10% 0px' }
    );
    const watch = (scope) => scope.querySelectorAll?.('[data-reveal]:not(.is-in)').forEach((el) => io.observe(el));
    watch(root);
    const mo = new MutationObserver((muts) =>
      muts.forEach((m) => m.addedNodes.forEach((n) => n.nodeType === 1 && watch(n.parentElement || n)))
    );
    mo.observe(root, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [rootRef, dep]);
}
