import {useEffect} from 'react';

const clamp = value => Math.max(0, Math.min(1, value));

// Read the rendered scroll position. Measure first and then paint in one frame.
export default function useLandingMotion(rootRef, setActiveStep) {
  useEffect(() => {
    const root = rootRef.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sections = Object.fromEntries([...root.querySelectorAll('[data-scroll-section]')].map(node => [node.dataset.scrollSection, node]));
    const steps = [...root.querySelectorAll('.lp-story-step')];
    const flowStage = root.querySelector('.lp-flow-sticky');
    const storyVisual = root.querySelector('.lp-story-visual');
    const values = new WeakMap();
    let frame = 0;
    let cancelled = false;
    let activeStep = -1;

    function paint(node, name, value) {
      if (!node) return;
      let previous = values.get(node);
      if (!previous) { previous = new Map(); values.set(node, previous); }
      const next = Number(value.toFixed(4));
      if (previous.get(name) !== next) {
        node.style.setProperty(name, next);
        previous.set(name, next);
      }
    }

    function update() {
      frame = 0;
      if (cancelled || document.hidden) return;
      const height = window.innerHeight;
      const mobile = window.innerWidth <= 680;
      const bounds = Object.fromEntries(Object.entries(sections).map(([name, node]) => [name, node.getBoundingClientRect()]));
      const centers = steps.map(node => { const rect = node.getBoundingClientRect(); return rect.top + rect.height * .5; });
      const flowHeight = flowStage?.getBoundingClientRect().height || height * .76;
      const visualHeight = storyVisual?.getBoundingClientRect().height || 330;
      const scrollRange = Math.max(1, document.documentElement.scrollHeight - height);
      const target = mobile ? Math.min(height - 70, visualHeight + (height - visualHeight) * .55) : height * .53;
      let phase = 0;
      for (let index = 0; index < centers.length - 1; index++) {
        if (target >= centers[index]) phase = index + clamp((target - centers[index]) / Math.max(1, centers[index + 1] - centers[index]));
      }
      const nextStep = Math.round(phase);
      if (nextStep !== activeStep) { activeStep = nextStep; setActiveStep(nextStep); }

      const progress = name => {
        const rect = bounds[name];
        return rect ? clamp((height * .75 - rect.top) / Math.max(height * .5, rect.height - height * .25)) : 0;
      };
      const flow = bounds.flow ? clamp(((height - flowHeight) / 2 - bounds.flow.top) / Math.max(1, bounds.flow.height - flowHeight)) : 0;
      paint(root, '--reading-progress', clamp(window.scrollY / scrollRange));
      paint(sections.flow, '--flow-progress', reduced.matches ? 1 : flow);
      paint(sections.story, '--story-progress', phase / 2);
      paint(sections.story, '--story-lean', reduced.matches ? 0 : Math.sin((phase - nextStep) * Math.PI) * -5);
      paint(sections.people, '--people-progress', reduced.matches ? 1 : progress('people'));
      paint(sections.research, '--research-progress', reduced.matches ? 1 : progress('research'));
      paint(sections.final, '--final-progress', reduced.matches ? 1 : progress('final'));
    }

    function schedule() {
      if (!frame && !cancelled && !document.hidden) frame = requestAnimationFrame(update);
    }

    function preferencesChanged() {
      root.dataset.motion = reduced.matches ? 'reduced' : 'on';
      schedule();
    }

    const reveal = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.dataset.revealed = 'true'; reveal.unobserve(entry.target); }
      });
    }, {threshold: .12, rootMargin: '0px 0px -5% 0px'});
    root.querySelectorAll('[data-reveal]').forEach(node => reveal.observe(node));
    const resize = new ResizeObserver(schedule);
    resize.observe(root);
    window.addEventListener('scroll', schedule, {passive: true});
    window.addEventListener('resize', schedule, {passive: true});
    document.addEventListener('visibilitychange', schedule);
    reduced.addEventListener('change', preferencesChanged);
    document.fonts.ready.then(() => { if (!cancelled) schedule(); });
    preferencesChanged();

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      reveal.disconnect();
      resize.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      document.removeEventListener('visibilitychange', schedule);
      reduced.removeEventListener('change', preferencesChanged);
      delete root.dataset.motion;
    };
  }, [rootRef, setActiveStep]);
}
