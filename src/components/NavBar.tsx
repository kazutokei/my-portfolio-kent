import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { EASE_EDITORIAL } from './EditorialPrimitives';

const NAV_LINKS = [
  { label: 'Work', href: '#work', id: 'work' },
  { label: 'Experience', href: '#experience', id: 'experience' },
  { label: 'About', href: '#about', id: 'about' },
  { label: 'Stack', href: '#stack', id: 'stack' },
  { label: 'Contact', href: '#contact', id: 'contact' },
];

interface NavbarProps {
  onNavigate?: (href: string) => void;
}

const Navbar: React.FC<NavbarProps> = ({ onNavigate }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('home');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 48);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const sectionIds = ['home', 'work', 'experience', 'about', 'stack', 'contact'];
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

  return (
    <header className="fixed top-0 inset-x-0 z-50 pointer-events-none px-4 sm:px-6">
      <div
        className={`mx-auto w-full transition-[padding] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isScrolled ? 'pt-4' : 'pt-5'
        }`}
      >
        <motion.nav
          aria-label="Primary"
          initial={false}
          animate={{
            maxWidth: isScrolled ? 760 : 1152,
            borderRadius: isScrolled ? 9999 : 14,
            paddingLeft: isScrolled ? 12 : 4,
            paddingRight: isScrolled ? 10 : 4,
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
            className="flex items-center gap-2.5 text-[15px] font-medium text-[#111111] tracking-[-0.01em] transition-colors hover:text-[#047857] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#047857] rounded-md pl-1"
          >
            <img
              src={`${import.meta.env.BASE_URL}kc-logo.svg`}
              alt=""
              aria-hidden="true"
              className="w-6 h-6 rounded-[6px] shrink-0"
            />
            <span className="whitespace-nowrap">Kent Chavo</span>
          </a>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-1">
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
          </div>

          {/* Right action */}
          <div className="hidden md:flex items-center">
            <motion.div
              initial={false}
              animate={{
                width: isScrolled ? 0 : 'auto',
                opacity: isScrolled ? 0 : 1,
                marginRight: isScrolled ? 0 : 12,
              }}
              transition={{ duration: 0.45, ease: EASE_EDITORIAL }}
              className="overflow-hidden"
            >
              <a
                href={`${import.meta.env.BASE_URL}Kent-Chavo_Resume.pdf`}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={isScrolled ? -1 : 0}
                className="inline-flex items-center gap-1 text-[14px] font-medium text-[#525252] hover:text-[#111111] transition-colors duration-150 px-2 py-1.5 rounded-md whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#047857]"
              >
                Resume
                <ArrowUpRight className="w-3.5 h-3.5 stroke-[1.5]" />
              </a>
            </motion.div>

            <motion.a
              href="#contact"
              onClick={(e) => handleLinkClick(e, '#contact')}
              initial={false}
              animate={{
                borderRadius: isScrolled ? 9999 : 8,
                height: isScrolled ? 34 : 36,
              }}
              transition={{ duration: 0.45, ease: EASE_EDITORIAL }}
              className="inline-flex items-center justify-center px-4 text-[14px] font-medium bg-[#047857] text-white hover:bg-[#065F46] active:scale-[0.98] transition-[background-color,transform] duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#047857]"
            >
              Get in touch
            </motion.a>
          </div>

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
                <a
                  href="#contact"
                  onClick={(e) => handleLinkClick(e, '#contact')}
                  className="mt-1 flex items-center justify-center h-10 rounded-[8px] bg-[#047857] text-white text-[14px] font-medium hover:bg-[#065F46] transition-colors duration-150"
                >
                  Get in touch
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
