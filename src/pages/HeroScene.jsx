import React, {useEffect, useRef, useState} from 'react';
import {BriefcaseBusiness, CalendarDays, Check, Mail, RotateCcw} from '../components/icons';
import './hero-scene.css';

// Keep pointer and timeline state local to the illustration.
function useHeroMotion(root, viewport, space, light) {
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const bounds = viewport.current;
    let inView = false;
    let started = false;
    let frame = 0;
    let lastTime = 0;
    let pointer = null;
    const position = {x: 0, y: 0};
    const target = {x: 0, y: 0};
    const velocity = {x: 0, y: 0};

    function paint() {
      if (!space.current || !light.current) return;
      space.current.style.transform = `rotateX(${position.x.toFixed(3)}deg) rotateY(${position.y.toFixed(3)}deg)`;
      light.current.style.transform = `translate3d(${(position.y * 4).toFixed(2)}%, ${(-position.x * 5).toFixed(2)}%, 0)`;
    }

    function animate(time) {
      if (pointer) {
        const rect = bounds.getBoundingClientRect();
        const x = Math.max(-1, Math.min(1, (pointer.clientX - rect.left) / rect.width * 2 - 1));
        const y = Math.max(-1, Math.min(1, (pointer.clientY - rect.top) / rect.height * 2 - 1));
        target.x = -y * 6;
        target.y = x * 9;
        pointer = null;
      }
      const delta = lastTime ? Math.min((time - lastTime) / 1000, 0.032) : 1 / 60;
      lastTime = time;
      let moving = false;
      for (const axis of ['x', 'y']) {
        velocity[axis] += ((target[axis] - position[axis]) * 150 - velocity[axis] * 20) * delta;
        position[axis] += velocity[axis] * delta;
        moving ||= Math.abs(target[axis] - position[axis]) > 0.005 || Math.abs(velocity[axis]) > 0.01;
      }
      if (!moving) {
        Object.assign(position, target);
        velocity.x = velocity.y = 0;
      }
      paint();
      frame = moving ? requestAnimationFrame(animate) : 0;
      if (!moving) lastTime = 0;
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(animate);
    }

    function reset(immediate = false) {
      pointer = null;
      target.x = target.y = 0;
      if (immediate) {
        cancelAnimationFrame(frame);
        frame = lastTime = 0;
        position.x = position.y = velocity.x = velocity.y = 0;
        paint();
      } else schedule();
    }

    function move(event) {
      if (!inView || document.hidden || reduced.matches || !finePointer.matches || event.pointerType === 'touch') return;
      pointer = event;
      schedule();
    }

    function visibilityChanged() {
      setVisible(inView && !document.hidden);
      if (document.hidden || !inView) reset(true);
    }

    function preferencesChanged() {
      setReducedMotion(reduced.matches);
      reset(true);
    }

    function leave() { reset(); }

    preferencesChanged();
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting && entry.intersectionRatio >= 0.15;
      if (inView && !started) {
        started = true;
        setPlaying(true);
      }
      visibilityChanged();
    }, {threshold: 0.15});
    observer.observe(root.current);
    bounds.addEventListener('pointermove', move, {passive: true});
    bounds.addEventListener('pointerleave', leave);
    bounds.addEventListener('pointercancel', leave);
    document.addEventListener('visibilitychange', visibilityChanged);
    reduced.addEventListener('change', preferencesChanged);
    finePointer.addEventListener('change', preferencesChanged);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      bounds.removeEventListener('pointermove', move);
      bounds.removeEventListener('pointerleave', leave);
      bounds.removeEventListener('pointercancel', leave);
      document.removeEventListener('visibilitychange', visibilityChanged);
      reduced.removeEventListener('change', preferencesChanged);
      finePointer.removeEventListener('change', preferencesChanged);
    };
  }, [root, viewport, space, light]);

  return {playing, visible, reducedMotion};
}

export default function HeroScene() {
  const root = useRef(null);
  const viewport = useRef(null);
  const space = useRef(null);
  const light = useRef(null);
  const [iteration, setIteration] = useState(0);
  const [complete, setComplete] = useState(false);
  const {playing, visible, reducedMotion} = useHeroMotion(root, viewport, space, light);

  return <figure ref={root} className="lp-hero-art lp-hero-journey lp-hero-journey--v2" data-playing={playing} data-visible={visible} data-complete={complete || reducedMotion}>
    <p className="sr-only">Demonstração do Sigo: vagas, mensagens e datas se juntam em um quadro de candidaturas. Uma oportunidade avança até a entrevista e se transforma em um lembrete para amanhã, às 14h.</p>
    <div ref={viewport} className="lp-journey-viewport" aria-hidden="true">
      <div ref={space} key={iteration} className="lp-journey-space" onAnimationEnd={event => {
        if (event.target.classList.contains('lp-journey-reminder')) setComplete(true);
      }}>
        <div className="lp-journey-halo"/>
        <svg className="lp-journey-orbit" viewBox="0 0 720 620" fill="none" focusable="false">
          <path className="lp-journey-orbit-base" d="M79 405C-2 230 145 51 364 74C608 100 740 286 601 460C501 585 214 582 127 459C43 340 214 181 379 192C572 205 635 347 497 426"/>
          <path className="lp-journey-orbit-light" d="M79 405C-2 230 145 51 364 74C608 100 740 286 601 460C501 585 214 582 127 459C43 340 214 181 379 192C572 205 635 347 497 426"/>
          <circle cx="88" cy="179" r="4"/>
          <circle cx="613" cy="434" r="6"/>
          <circle cx="287" cy="552" r="3"/>
        </svg>

        <div className="lp-journey-fragment lp-journey-fragment--vacancy"><span className="lp-journey-fragment-icon"><BriefcaseBusiness size={20}/></span><strong>Uma vaga</strong></div>
        <div className="lp-journey-fragment lp-journey-fragment--email"><span className="lp-journey-fragment-icon"><Mail size={20}/></span><strong>Um e-mail</strong></div>
        <div className="lp-journey-fragment lp-journey-fragment--date"><span className="lp-journey-fragment-icon"><CalendarDays size={20}/></span><strong>Uma data</strong></div>

        <div className="lp-journey-flip">
          <div className="lp-journey-sheet lp-journey-sheet--back"><div ref={light} className="lp-journey-sheet-light"/><i/><i/><i/></div>
          <div className="lp-journey-sheet lp-journey-sheet--middle"><i/><i/><i/></div>
          <div className="lp-journey-flipper">
            <div className="lp-journey-back lp-journey-face">
              <img src="/brand/sigo-logo-clara.svg" alt="" width="205" height="80"/>
              <div className="lp-journey-back-route"><i/><i/><i/></div>
            </div>
            <article className="lp-journey-job lp-journey-face">
              <header className="lp-journey-windowbar"><img src="/brand/sigo-simbolo.svg" alt="" width="24" height="24"/><strong>Candidaturas</strong><div className="lp-journey-window-dots"><i/><i/><i/></div></header>
              <div className="lp-journey-board">
                <div className="lp-journey-column">
                  <div className="lp-journey-column-title"><span>Enviadas</span><b>2</b></div>
                  <article className="lp-journey-mini-card lp-journey-mini-card--one"><span className="lp-journey-mini-logo">n</span><strong>UX Designer</strong></article>
                </div>
                <div className="lp-journey-column">
                  <div className="lp-journey-column-title"><span>Em análise</span><b>1</b></div>
                  <article className="lp-journey-mini-card lp-journey-mini-card--two"><span className="lp-journey-mini-logo">l.</span><strong>Product Designer</strong></article>
                </div>
                <div className="lp-journey-column">
                  <div className="lp-journey-column-title"><span>Entrevista</span><b>1</b></div>
                  <div className="lp-journey-slot"><Check size={19}/></div>
                </div>
                <article className="lp-journey-active-card"><span className="lp-journey-active-logo">ó</span><strong>Designer de produto</strong><span className="lp-journey-active-status"><Check size={12}/>Entrevista</span></article>
              </div>
              <div className="lp-journey-window-progress"><i/><i/><i/></div>
            </article>
          </div>
        </div>

        <aside className="lp-journey-reminder">
          <span className="lp-journey-reminder-icon"><CalendarDays size={26}/></span>
          <div><small>PRÓXIMO PASSO</small><strong>Entrevista</strong><p>Amanhã, 14h</p></div>
          <span className="lp-journey-reminder-check"><Check size={16}/></span>
        </aside>
      </div>
    </div>
    <figcaption className="lp-journey-caption">{!reducedMotion&&<button className="lp-journey-replay" type="button" onClick={() => {setComplete(false); setIteration(value => value + 1);}} aria-label="Rever a animação das candidaturas" title="Rever animação"><RotateCcw size={17}/><span className="sr-only">Rever animação</span></button>}</figcaption>
  </figure>;
}
