import React from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { CornerFrame } from '../components/EditorialPrimitives';
import HeroLoop from '../components/HeroLoop';
import PortraitSelect from '../components/PortraitSelect';
import { socialLinks } from '../data/portfolioData';

interface HeroProps {
  onNavigate?: (href: string) => void;
}

const Hero: React.FC<HeroProps> = ({ onNavigate }) => {
  const handleAnchor = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (onNavigate && href.startsWith('#')) {
      e.preventDefault();
      onNavigate(href);
    }
  };

  return (
    <section
      id="home"
      className="relative w-full min-h-[calc(100vh-16px)] flex flex-col justify-between pt-20 md:pt-24 pb-6 px-6"
    >
      <div className="max-w-6xl w-full mx-auto flex-1 flex items-center py-4 md:py-6">
        <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-8 lg:gap-12 items-center">
          {/* Left column — Editorial intro */}
          <div className="md:col-span-7 flex flex-col items-start">
            <div
              className="animate-hero-in flex flex-wrap items-center gap-x-2.5 gap-y-1 whitespace-nowrap font-mono text-xs text-[#525252] mb-6"
            >
              <span className="w-2 h-2 rounded-full bg-[#047857]" aria-hidden="true" />
              <span>Cagayan de Oro, Philippines</span>
              <span className="text-[#737373]" aria-hidden="true">/</span>
              <span className="text-[#047857]">Available for work</span>
            </div>

            <h1
              data-hero-name
              style={{ animationDelay: '0.06s' }}
              className="animate-hero-in text-[40px] sm:text-[56px] md:text-[48px] lg:text-[68px] font-medium text-[#111111] leading-[1.03] tracking-[-0.03em] mb-5"
            >
              Kent John Chavo
            </h1>

            <p
              style={{ animationDelay: '0.12s' }}
              className="animate-hero-in text-xl sm:text-2xl md:text-xl lg:text-2xl text-[#525252] leading-[1.4] max-w-lg mb-4"
            >
              I'm a Computer Science student who builds software and designs how it looks.
            </p>

            <p
              style={{ animationDelay: '0.16s' }}
              className="animate-hero-in text-[15px] lg:text-base text-[#666666] leading-[1.65] max-w-lg mb-8"
            >
              I enjoy making things that people find useful, from the first idea to the finished product. Outside of code, I also do graphic design and video editing.
            </p>

            {/* Primary + Secondary CTA */}
            <div
              data-hero-actions
              style={{ animationDelay: '0.2s' }}
              className="animate-hero-in flex flex-wrap items-center gap-3 mb-8"
            >
              <a
                href="#contact"
                onClick={(e) => handleAnchor(e, '#contact')}
                className="group inline-flex items-center gap-2 h-11 px-5 rounded-[8px] bg-[#047857] text-white text-[15px] font-medium hover:bg-[#065F46] active:scale-[0.98] transition-[background-color,transform] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#047857]"
              >
                Get in touch
                <ArrowRight className="w-4 h-4 stroke-[1.5] transition-transform duration-150 group-hover:translate-x-0.5" />
              </a>
              <a
                href={`${import.meta.env.BASE_URL}Kent-Chavo_Resume.pdf`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 h-11 px-5 rounded-[8px] bg-white text-[#111111] border border-[rgba(17,17,17,0.12)] text-[15px] font-medium hover:bg-[#F4F4F5] active:scale-[0.98] transition-[background-color,transform] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#047857]"
              >
                View resume
                <ArrowUpRight className="w-4 h-4 stroke-[1.5] text-[#525252]" />
              </a>
            </div>

            {/* Minimal social icons */}
            <div
              style={{ animationDelay: '0.26s' }}
              className="animate-hero-in flex items-center gap-2"
            >
              {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.name}
                  title={social.name}
                  className="inline-flex items-center justify-center w-9 h-9 rounded-[8px] border border-[rgba(17,17,17,0.08)] bg-white text-[#525252] hover:text-[#047857] hover:border-[#047857]/40 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#047857]"
                >
                  <social.icon className="w-4 h-4 stroke-[1.5]" />
                </a>
              ))}
            </div>
          </div>

          {/* Right column — Framed editorial portrait */}
          <div
            style={{ animationDelay: '0.14s' }}
            className="animate-hero-in md:col-span-5 flex justify-center md:justify-end"
          >
            <CornerFrame className="w-full max-w-[380px] bg-white border border-[rgba(17,17,17,0.08)] p-3 shadow-[0_8px_24px_rgba(0,0,0,0.04)]">
              <div data-portrait className="relative">
                <div className="aspect-[4/5] w-full overflow-hidden rounded-[8px] bg-[#F4F4F5] bg-architectural-grid">
                  <img
                    src={`${import.meta.env.BASE_URL}me.webp`}
                    srcSet={`${import.meta.env.BASE_URL}me-800.webp 800w, ${import.meta.env.BASE_URL}me.webp 1100w`}
                    sizes="(min-width: 640px) 1100px, 260px"
                    fetchPriority="high"
                    alt="Kent John Chavo"
                    className="w-full h-full object-cover object-center scale-[1.55] origin-[50%_54%]"
                  />
                </div>
                <PortraitSelect />
              </div>
              <div className="mt-3 pt-3 border-t border-[rgba(17,17,17,0.08)] flex items-center justify-between gap-2 px-1">
                <p className="text-[13px] font-medium text-[#111111]">BS Computer Science</p>
                <span className="font-mono text-[11px] text-[#047857] bg-[#ECFDF5] px-2.5 py-1 rounded-[6px] tabular-nums">
                  USTP CDO
                </span>
              </div>
            </CornerFrame>
          </div>
        </div>
      </div>

      <div
        style={{ animationDelay: '0.28s' }}
        className="animate-hero-in mt-4"
      >
        <HeroLoop />
      </div>
    </section>
  );
};

export default Hero;
