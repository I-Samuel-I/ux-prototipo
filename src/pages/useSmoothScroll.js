import {useCallback, useEffect, useRef} from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

const SCROLL_KEYS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ']);

export default function useSmoothScroll() {
  const scrollToTarget = useRef(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let scroller;
    let frame = 0;

    function advance(time) {
      frame = 0;
      if (scroller.isScrolling !== 'smooth') return;
      scroller.raf(time);
      if (scroller.isScrolling === 'smooth') frame = requestAnimationFrame(advance);
    }

    function wake() {
      if (frame) return;
      // Exclude idle time from the first frame of a new gesture.
      scroller.time = performance.now();
      frame = requestAnimationFrame(advance);
    }

    function dispose() {
      cancelAnimationFrame(frame);
      frame = 0;
      scroller?.destroy();
      scroller = null;
      scrollToTarget.current = null;
    }

    function configure() {
      dispose();
      if (reduced.matches) return;

      scroller = new Lenis({
        autoRaf: false,
        lerp: .075,
        smoothWheel: true,
        syncTouch: false,
        anchors: {onStart: wake},
        stopInertiaOnNavigate: true,
      });
      scroller.on('virtual-scroll', ({event}) => {
        if (event.type === 'wheel' && !event.ctrlKey) wake();
      });
      scrollToTarget.current = target => scroller.scrollTo(target, {lerp: 0, duration: 1.35, onStart: wake});
    }

    function handleKeyboard(event) {
      if (event.defaultPrevented || !SCROLL_KEYS.has(event.key)) return;
      const target = event.target;
      if (target?.isContentEditable || target?.closest?.('input, textarea, select')) return;
      // Let the browser's keyboard scroll interrupt any remaining wheel inertia.
      scroller?.reset();
    }

    configure();
    reduced.addEventListener('change', configure);
    window.addEventListener('keydown', handleKeyboard);
    return () => {
      reduced.removeEventListener('change', configure);
      window.removeEventListener('keydown', handleKeyboard);
      dispose();
    };
  }, []);

  return useCallback(id => {
    const target = document.getElementById(id);
    if (!target) return;
    if (scrollToTarget.current) scrollToTarget.current(target);
    else target.scrollIntoView({behavior: 'instant'});
  }, []);
}
