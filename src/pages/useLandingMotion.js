import {useEffect} from 'react';

const clamp = value => Math.max(0, Math.min(1, value));

export default function useLandingMotion(rootRef, setActiveStep) {
  useEffect(() => {
    const root = rootRef.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sections = Object.fromEntries([...root.querySelectorAll('[data-scroll-section]')].map(node => [node.dataset.scrollSection, node]));
    const steps = [...root.querySelectorAll('.lp-story-step')];
    const flowStage = root.querySelector('.lp-flow-sticky');
    const storyVisual = root.querySelector('.lp-story-visual');
    const readingBar = root.querySelector('.lp-reading-progress > span');
    const storyCanvas = root.querySelector('.lp-story-canvas');
    const storySteps = root.querySelector('.lp-story-steps');
    const values = new WeakMap();
    let metrics;
    let frame = 0;
    let cancelled = false;
    let activeStep = -1;

    function paint(node, name, value) {
      const next = Number(value.toFixed(4));
      if (values.get(node) !== next) {
        node.style.setProperty(name, next);
        values.set(node, next);
      }
    }

    // Cache document coordinates so scrolling only needs the current scroll position.
    function measure(scrollY) {
      const height = window.innerHeight;
      const bounds = Object.fromEntries(Object.entries(sections).map(([name, node]) => {
        const rect = node.getBoundingClientRect();
        return [name, {top: rect.top + scrollY, height: rect.height}];
      }));
      const centers = steps.map(node => {
        const rect = node.getBoundingClientRect();
        return rect.top + scrollY + rect.height * .5;
      });
      const flowHeight = flowStage.offsetHeight;
      const visualHeight = storyVisual.offsetHeight;
      const scrollRange = Math.max(1, document.documentElement.scrollHeight - height);
      const stepAnchor = window.innerWidth <= 680 ? Math.min(height - 70, visualHeight + (height - visualHeight) * .55) : height * .53;
      return {height, bounds, centers, flowHeight, scrollRange, stepAnchor};
    }

    function update() {
      frame = 0;
      if (cancelled || document.hidden) return;
      const scrollY = window.scrollY;
      metrics ??= measure(scrollY);
      const {height, bounds, centers, flowHeight, scrollRange, stepAnchor} = metrics;
      const target = scrollY + stepAnchor;
      let phase = 0;
      for (let index = 0; index < centers.length - 1; index++) {
        if (target >= centers[index]) phase = index + clamp((target - centers[index]) / Math.max(1, centers[index + 1] - centers[index]));
      }
      const nextStep = Math.round(phase);
      if (nextStep !== activeStep) { activeStep = nextStep; setActiveStep(nextStep); }

      const progress = ({top, height: sectionHeight}) => clamp((scrollY + height * .75 - top) / Math.max(height * .5, sectionHeight - height * .25));
      const flow = clamp((scrollY + (height - flowHeight) / 2 - bounds.flow.top) / Math.max(1, bounds.flow.height - flowHeight));
      paint(readingBar, '--reading-progress', clamp(scrollY / scrollRange));
      paint(sections.flow, '--flow-progress', reduced.matches ? 1 : flow);
      paint(storySteps, '--story-progress', phase / 2);
      paint(storyCanvas, '--story-lean', reduced.matches ? 0 : Math.sin((phase - nextStep) * Math.PI) * -5);
      paint(sections.people, '--people-progress', reduced.matches ? 1 : progress(bounds.people));
      paint(sections.research, '--research-progress', reduced.matches ? 1 : progress(bounds.research));
      paint(sections.final, '--final-progress', reduced.matches ? 1 : progress(bounds.final));
    }

    function schedule() {
      if (!frame && !cancelled && !document.hidden) frame = requestAnimationFrame(update);
    }

    function invalidate() {
      metrics = null;
      schedule();
    }

    function preferencesChanged() {
      root.dataset.motion = reduced.matches ? 'reduced' : 'on';
      invalidate();
    }

    const reveal = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.dataset.revealed = 'true'; reveal.unobserve(entry.target); }
      });
    }, {threshold: .12, rootMargin: '0px 0px -5% 0px'});
    root.querySelectorAll('[data-reveal]').forEach(node => reveal.observe(node));
    const resize = new ResizeObserver(invalidate);
    [root, ...Object.values(sections), flowStage, storyVisual, ...steps].forEach(node => resize.observe(node));
    window.addEventListener('scroll', schedule, {passive: true});
    window.addEventListener('resize', invalidate, {passive: true});
    document.addEventListener('visibilitychange', invalidate);
    reduced.addEventListener('change', preferencesChanged);
    document.fonts.ready.then(invalidate);
    preferencesChanged();

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      reveal.disconnect();
      resize.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', invalidate);
      document.removeEventListener('visibilitychange', invalidate);
      reduced.removeEventListener('change', preferencesChanged);
      delete root.dataset.motion;
    };
  }, [rootRef, setActiveStep]);
}
