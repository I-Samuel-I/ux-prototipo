import {useCallback, useEffect, useRef} from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

const SCROLL_KEYS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ']);

export default function useSmoothScroll() {
  const scroller = useRef(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

    function configure() {
      scroller.current?.destroy();
      scroller.current = null;
      if (reduced.matches) return;

      scroller.current = new Lenis({
        autoRaf: true,
        lerp: .075,
        smoothWheel: true,
        syncTouch: false,
        anchors: true,
        stopInertiaOnNavigate: true,
      });
    }

    function handleKeyboard(event) {
      if (event.defaultPrevented || !SCROLL_KEYS.has(event.key)) return;
      const target = event.target;
      if (target?.isContentEditable || target?.closest?.('input, textarea, select')) return;
      // Let the browser's keyboard scroll interrupt any remaining wheel inertia.
      scroller.current?.reset();
    }

    configure();
    reduced.addEventListener('change', configure);
    window.addEventListener('keydown', handleKeyboard);
    return () => {
      reduced.removeEventListener('change', configure);
      window.removeEventListener('keydown', handleKeyboard);
      scroller.current?.destroy();
      scroller.current = null;
    };
  }, []);

  return useCallback(id => {
    const target = document.getElementById(id);
    if (!target) return;
    if (scroller.current) scroller.current.scrollTo(target, {lerp: 0, duration: 1.35});
    else target.scrollIntoView({behavior: 'instant'});
  }, []);
}
