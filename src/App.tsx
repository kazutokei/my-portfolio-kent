import React, { useEffect, useRef, useCallback } from 'react';
import Lenis from 'lenis';
import { MotionConfig } from 'framer-motion';
import { registerLenis } from './lib/scrollLock';
import IntroCurtain from './components/IntroCurtain';
import Navbar from './components/NavBar';
import Hero from './sections/Hero';
import Craft from './sections/Craft';
import Projects from './sections/Projects';
import Experience from './sections/Experience';
import About from './sections/About';
import TechStack from './sections/TechStack';
import Contact from './sections/Contact';

function App() {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);

    const clearHash = () => {
      if (window.location.hash) {
        window.history.replaceState(
          null,
          '',
          window.location.pathname + window.location.search
        );
      }
    };

    clearHash();
    window.addEventListener('hashchange', clearHash);
    return () => window.removeEventListener('hashchange', clearHash);
  }, []);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;
    registerLenis(lenis);

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      registerLenis(null);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const handleNavigate = useCallback((href: string) => {
    if (!href.startsWith('#')) return;
    const go = (target: HTMLElement) => {
      // Jobs stop just under the timeline that stays above them
      const strip = href.startsWith('#job-') ? target.parentElement?.firstElementChild : null;
      const stuck = strip && getComputedStyle(strip).position === 'sticky';
      const offset = stuck ? -strip.clientHeight : -24;
      if (lenisRef.current) {
        // The page may have just changed height, which Lenis notices only later
        lenisRef.current.resize();
        lenisRef.current.scrollTo(target, { offset });
      } else {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    };

    const target = document.querySelector<HTMLElement>(href);
    if (target) return go(target);
    if (!href.startsWith('#project-')) return;

    // The project is on the Software tab, which has to open first
    window.dispatchEvent(new Event('show-software'));
    const deadline = performance.now() + 1500;
    const wait = () => {
      const project = document.querySelector<HTMLElement>(href);
      if (project) requestAnimationFrame(() => go(project));
      else if (performance.now() < deadline) requestAnimationFrame(wait);
    };
    wait();
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <IntroCurtain />
      <div className="min-h-screen bg-[#FAFAFA] text-[#111111]">
        <Navbar onNavigate={handleNavigate} />
        <main>
          <Hero onNavigate={handleNavigate} />
          <Projects />
          <Craft onNavigate={handleNavigate} />
          <TechStack />
          <Experience onNavigate={handleNavigate} />
          <About />
        </main>
        <Contact onNavigate={handleNavigate} />
      </div>
    </MotionConfig>
  );
}

export default App;
