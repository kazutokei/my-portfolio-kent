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
    const target = document.querySelector(href) as HTMLElement | null;
    if (!target) return;

    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: -24 });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <IntroCurtain />
      <div className="min-h-screen bg-[#FAFAFA] text-[#111111]">
        <Navbar onNavigate={handleNavigate} />
        <main>
          <Hero onNavigate={handleNavigate} />
          <Craft />
          <Projects onNavigate={handleNavigate} />
          <Experience />
          <About />
          <TechStack />
        </main>
        <Contact onNavigate={handleNavigate} />
      </div>
    </MotionConfig>
  );
}

export default App;
