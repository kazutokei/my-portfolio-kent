import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Github, Facebook, Instagram, Award, MessageCircle } from 'lucide-react';
import { CornerFrame, EASE_EDITORIAL } from '../components/EditorialPrimitives';

const STATS = [
  { value: '2+', label: 'Years experience' },
  { value: '6+', label: 'Software projects' },
  { value: '100+', label: 'Design works' },
  { value: '2+', label: 'Client systems' },
];

const SOCIALS = [
  { name: 'GitHub', href: 'https://github.com/kazutokei', icon: Github },
  { name: 'WhatsApp', href: 'https://wa.me/qr/J64AU4ZTQBA2N1', icon: MessageCircle },
  { name: 'Facebook', href: 'https://www.facebook.com/kent.johnn.79', icon: Facebook },
  { name: 'Instagram', href: 'https://www.instagram.com/e.knnt/', icon: Instagram },
  { name: 'ORCID', href: 'https://orcid.org/0009-0007-8788-664X', icon: Award },
];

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
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-12 items-center">
          {/* Left column — Editorial intro */}
          <div className="lg:col-span-7 flex flex-col items-start">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE_EDITORIAL }}
              className="inline-flex items-center gap-2.5 font-mono text-xs text-[#525252] mb-6"
            >
              <span className="w-2 h-2 rounded-full bg-[#047857]" aria-hidden="true" />
              <span>Cagayan de Oro, Philippines</span>
              <span className="text-[#737373]" aria-hidden="true">/</span>
              <span className="text-[#047857]">Available for work</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.06, ease: EASE_EDITORIAL }}
              className="text-[40px] sm:text-[56px] lg:text-[68px] font-medium text-[#111111] leading-[1.03] tracking-[-0.03em] mb-5"
            >
              Kent John Chavo
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.12, ease: EASE_EDITORIAL }}
              className="text-lg sm:text-xl text-[#525252] leading-[1.45] max-w-xl mb-4"
            >
              Computer Science undergraduate bridging full-stack development and visual design.
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.16, ease: EASE_EDITORIAL }}
              className="text-[15px] text-[#737373] leading-[1.65] max-w-lg mb-8"
            >
              I build dependable web and desktop applications alongside brand systems and video work, balancing clear architecture with practical execution.
            </motion.p>

            {/* Primary + Secondary CTA */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2, ease: EASE_EDITORIAL }}
              className="flex flex-wrap items-center gap-3 mb-8"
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
            </motion.div>

            {/* Minimal social icons */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.26, ease: EASE_EDITORIAL }}
              className="flex items-center gap-2"
            >
              {SOCIALS.map((social) => (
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
            </motion.div>
          </div>

          {/* Right column — Framed editorial portrait */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.14, ease: EASE_EDITORIAL }}
            className="lg:col-span-5 flex justify-center lg:justify-end"
          >
            <CornerFrame className="w-full max-w-[380px] bg-white border border-[rgba(17,17,17,0.08)] p-3 shadow-[0_8px_24px_rgba(0,0,0,0.04)]">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[8px] bg-[#F4F4F5] bg-architectural-grid">
                <img
                  src={`${import.meta.env.BASE_URL}me.webp`}
                  alt="Kent John Chavo"
                  className="w-full h-full object-cover object-center scale-[1.55] origin-[50%_54%]"
                />
              </div>
              <div className="mt-3 pt-3 border-t border-[rgba(17,17,17,0.08)] flex items-center justify-between gap-2 px-1">
                <div>
                  <p className="text-[13px] font-medium text-[#111111]">Full-Stack & Visual Design</p>
                  <p className="text-[12px] text-[#737373]">BS Computer Science</p>
                </div>
                <span className="font-mono text-[11px] text-[#047857] bg-[#ECFDF5] px-2.5 py-1 rounded-[6px] tabular-nums">
                  USTP CDO
                </span>
              </div>
            </CornerFrame>
          </motion.div>
        </div>
      </div>

      {/* Bottom 4-column hairline stats strip */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.28, ease: EASE_EDITORIAL }}
        className="max-w-6xl w-full mx-auto mt-4"
      >
        <div className="grid grid-cols-2 md:grid-cols-4 border-y border-[rgba(17,17,17,0.08)] divide-y md:divide-y-0 md:divide-x divide-[rgba(17,17,17,0.08)]">
          {STATS.map((stat) => (
            <div key={stat.label} className="py-5 px-4 md:px-6 flex flex-col gap-1">
              <span className="font-mono text-2xl sm:text-3xl font-medium text-[#111111] tabular-nums tracking-[-0.02em]">
                {stat.value}
              </span>
              <span className="text-[13px] text-[#737373]">{stat.label}</span>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
};

export default Hero;
