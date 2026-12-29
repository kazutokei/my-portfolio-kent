import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { EASE_EDITORIAL } from './EditorialPrimitives';

const NAV_LINKS = [
  { label: 'Work', href: '#work', id: 'work' },
  { label: 'Stack', href: '#stack', id: 'stack' },
  { label: 'Experience', href: '#experience', id: 'experience' },
  { label: 'About', href: '#about', id: 'about' },
  { label: 'Contact', href: '#contact', id: 'contact' },
];

interface NavbarProps {
  onNavigate?: (href: string) => void;
}

const Navbar: React.FC<NavbarProps> = ({ onNavigate }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('home');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [heroActionsGone, setHeroActionsGone] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 48);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // The hero has its own resume button, so the menu's waits until that one is out of view
  useEffect(() => {
    const actions = document.querySelector('[data-hero-actions]');
    if (!actions) return;
    const observer = new IntersectionObserver(([entry]) =>
      setHeroActionsGone(!entry.isIntersecting && entry.boundingClientRect.top < 0)
    );
    observer.observe(actions);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const sectionIds = ['home', 'work', 'stack', 'experience', 'about', 'contact'];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-35% 0px -50% 0px', threshold: [0, 0.25, 0.5] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    setMobileOpen(false);
    if (onNavigate && href.startsWith('#')) {
      e.preventDefault();
      onNavigate(href);
    }
  };

  const showResume = isScrolled && heroActionsGone;

  return (
    <header data-nav className="fixed top-0 inset-x-0 z-50 pointer-events-none px-4 sm:px-6">
      <div
        className={`mx-auto w-full transition-[padding] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isScrolled ? 'pt-4' : 'pt-5'
        }`}
      >
        <motion.nav
          aria-label="Primary"
          initial={false}
          animate={{
            maxWidth: isScrolled ? 760 : 1154,
            borderRadius: isScrolled ? 9999 : 14,
            paddingLeft: isScrolled ? 12 : 0,
            paddingRight: isScrolled ? 10 : 0,
            paddingTop: isScrolled ? 6 : 4,
            paddingBottom: isScrolled ? 6 : 4,
            backgroundColor: isScrolled
              ? 'rgba(255, 255, 255, 0.92)'
              : 'rgba(255, 255, 255, 0)',
            borderColor: isScrolled
              ? 'rgba(17, 17, 17, 0.1)'
              : 'rgba(17, 17, 17, 0)',
            boxShadow: isScrolled
              ? '0 10px 28px rgba(0, 0, 0, 0.06)'
              : '0 0px 0px rgba(0, 0, 0, 0)',
          }}
          transition={{ duration: 0.55, ease: EASE_EDITORIAL }}
          className={`pointer-events-auto mx-auto w-full border flex items-center justify-between gap-4 ${
            isScrolled ? 'backdrop-blur-md' : ''
          }`}
        >
          {/* Wordmark */}
          <a
            href="#home"
            onClick={(e) => handleLinkClick(e, '#home')}
            className={`flex items-center gap-2.5 text-[15px] font-medium text-[#111111] tracking-[-0.01em] transition-colors hover:text-[#047857] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#047857] rounded-md ${
              isScrolled ? '' : 'max-sm:ml-[7px]'
            }`}
          >
            <img
              data-nav-logo
              src={`${import.meta.env.BASE_URL}kc-logo.svg`}
              alt=""
              aria-hidden="true"
              className="w-6 h-6 rounded-[6px] shrink-0"
            />
            <span className="whitespace-nowrap">Kent Chavo</span>
          </a>

          {/* Desktop nav links. At the top, the last word ends where the page does. */}
          <motion.div
            initial={false}
            animate={{ marginRight: isScrolled ? 0 : -18 }}
            transition={{ duration: 0.55, ease: EASE_EDITORIAL }}
            className="hidden md:flex items-center gap-1"
          >
            {NAV_LINKS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => handleLinkClick(e, item.href)}
                  className={`relative px-3.5 py-1.5 text-[14px] font-medium rounded-full transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#047857] ${
                    isActive ? 'text-[#111111]' : 'text-[#525252] hover:text-[#111111]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeNavIndicator"
                      transition={{ duration: 0.32, ease: EASE_EDITORIAL }}
                      className="absolute inset-0 rounded-full bg-[#F4F4F5] border border-[rgba(17,17,17,0.08)] -z-10"
                    />
                  )}
                  {item.label}
                </a>
              );
            })}
            <motion.div
              initial={false}
              animate={{
                width: showResume ? 'auto' : 0,
                opacity: showResume ? 1 : 0,
                marginLeft: showResume ? 10 : 0,
              }}
              transition={{ duration: 0.45, ease: EASE_EDITORIAL }}
              className="overflow-hidden"
              inert={!showResume}
            >
              <a
                href={`${import.meta.env.BASE_URL}Kent-Chavo_Resume.pdf`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-[34px] items-center gap-1 rounded-full bg-[#047857] px-4 text-[14px] font-medium text-white whitespace-nowrap hover:bg-[#065F46] active:scale-[0.98] transition-[background-color,transform] duration-150 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
              >
                Resume
                <ArrowUpRight className="w-3.5 h-3.5 stroke-[1.5]" />
              </a>
            </motion.div>
          </motion.div>

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-full text-[#111111] hover:bg-[#F4F4F5] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#047857]"
          >
            {mobileOpen ? (
              <X className="w-4 h-4 stroke-[1.5]" />
            ) : (
              <Menu className="w-4 h-4 stroke-[1.5]" />
            )}
          </button>
        </motion.nav>

        {/* Mobile dropdown */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: EASE_EDITORIAL }}
              className="pointer-events-auto md:hidden mt-2 mx-auto max-w-[760px] bg-white border border-[rgba(17,17,17,0.1)] rounded-[14px] shadow-[0_8px_24px_rgba(0,0,0,0.08)] p-3"
            >
              <div className="flex flex-col gap-1">
                {NAV_LINKS.map((item) => {
                  const isActive = activeSection === item.id;
                  return (
                    <a
                      key={item.id}
                      href={item.href}
                      onClick={(e) => handleLinkClick(e, item.href)}
                      className={`px-3 py-2.5 rounded-[8px] text-[15px] font-medium transition-colors duration-150 ${
                        isActive
                          ? 'bg-[#ECFDF5] text-[#047857]'
                          : 'text-[#111111] hover:bg-[#F4F4F5]'
                      }`}
                    >
                      {item.label}
                    </a>
                  );
                })}
                <div className="my-2 border-t border-[rgba(17,17,17,0.08)]" />
                <a
                  href={`${import.meta.env.BASE_URL}Kent-Chavo_Resume.pdf`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between px-3 py-2.5 rounded-[8px] text-[15px] font-medium text-[#525252] hover:bg-[#F4F4F5] hover:text-[#111111] transition-colors duration-150"
                >
                  <span>View resume</span>
                  <ArrowUpRight className="w-4 h-4 stroke-[1.5]" />
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
};

export default Navbar;
