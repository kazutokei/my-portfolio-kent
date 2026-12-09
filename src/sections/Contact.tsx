import React, { useState, useRef, useMemo } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  Mail,
  Copy,
  Check,
  ArrowUp,
  ArrowUpRight,
  Github,
  Facebook,
  Instagram,
  Award,
  MessageCircle,
} from 'lucide-react';
import {
  CornerFrame,
  Reveal,
  SectionHeader,
} from '../components/EditorialPrimitives';
import CircularGallery from '../components/bits/CircularGallery';
import { milestonesData } from '../data/portfolioData';

const resolveUrl = (url: string) =>
  url.startsWith('/') ? `${import.meta.env.BASE_URL}${url.slice(1)}` : url;

const SOCIAL_LINKS = [
  { name: 'GitHub', url: 'https://github.com/kazutokei', icon: Github },
  { name: 'WhatsApp', url: 'https://wa.me/qr/J64AU4ZTQBA2N1', icon: MessageCircle },
  { name: 'Facebook', url: 'https://www.facebook.com/kent.johnn.79', icon: Facebook },
  { name: 'Instagram', url: 'https://www.instagram.com/e.knnt/', icon: Instagram },
  { name: 'ORCID iD', url: 'https://orcid.org/0009-0007-8788-664X', icon: Award },
];

interface ContactProps {
  onNavigate?: (href: string) => void;
}

const Contact: React.FC<ContactProps> = ({ onNavigate }) => {
  const [copied, setCopied] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const saveData = useMemo(() => {
    if (typeof navigator === 'undefined') return false;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    return Boolean(conn?.saveData);
  }, []);

  const galleryItems = useMemo(
    () =>
      milestonesData.map((item) => ({
        ...item,
        image: resolveUrl(item.image),
      })),
    []
  );

  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ['start 92%', 'end 96%'],
  });

  const boxScale = useTransform(scrollYProgress, [0.15, 0.85], [0, 1]);
  const boxOpacity = useTransform(scrollYProgress, [0.12, 0.25], [0, 1]);
  const cursorLeft = useTransform(scrollYProgress, [0.15, 0.85], ['0%', '100%']);
  const cursorTop = useTransform(scrollYProgress, [0.15, 0.85], ['0%', '100%']);
  const cursorOpacity = useTransform(scrollYProgress, [0.08, 0.22], [0, 1]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText('chavo.kentjohn@gmail.com');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback if clipboard API is unavailable
    }
  };

  const handleBackToTop = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate('#home');
    }
  };

  return (
    <footer
      id="contact"
      className="relative pt-20 md:pt-28 pb-0 px-6 border-t border-[rgba(17,17,17,0.08)] overflow-hidden"
    >
      <div className="max-w-6xl mx-auto">
        <Reveal>
          <SectionHeader index="05" subtitle="Start a conversation" title="Contact" />
        </Reveal>

        {/* Asymmetric studio inquiry panel */}
        <div ref={cardRef} className="relative mb-16 md:mb-20">
          <CornerFrame className="bg-white border border-[rgba(17,17,17,0.08)] shadow-[0_12px_32px_rgba(0,0,0,0.03)]">
            <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[rgba(17,17,17,0.08)]">
              {/* Left 7 cols — Headline with scroll-scrubbed cursor selection + Gmail CTA */}
              <div className="lg:col-span-7 p-7 sm:p-10 md:p-12 flex flex-col justify-between gap-8">
                <div className="space-y-5">
                  <h2 className="text-3xl sm:text-4xl md:text-[46px] font-medium text-[#111111] tracking-[-0.03em] leading-[1.15]">
                    Got an idea worth{' '}
                    <span className="relative inline-block px-2.5 py-0.5 mx-0.5 text-[#047857]">
                      {/* Scroll-scrubbed selection frame dragged by cursor */}
                      <motion.span
                        aria-hidden="true"
                        style={{
                          scaleX: boxScale,
                          scaleY: boxScale,
                          opacity: boxOpacity,
                        }}
                        className="pointer-events-none absolute inset-0 origin-top-left border-[1.5px] border-[#047857] bg-[#ECFDF5]/70"
                      >
                        <span className="absolute -top-1 -left-1 w-2 h-2 bg-white border-[1.5px] border-[#047857]" />
                        <span className="absolute -top-1 -right-1 w-2 h-2 bg-white border-[1.5px] border-[#047857]" />
                        <span className="absolute -bottom-1 -left-1 w-2 h-2 bg-white border-[1.5px] border-[#047857]" />
                        <span className="absolute -bottom-1 -right-1 w-2 h-2 bg-white border-[1.5px] border-[#047857]" />
                      </motion.span>

                      <span className="relative z-10">building</span>

                      {/* Scroll-scrubbed pointer cursor with mini name tag */}
                      <motion.span
                        aria-hidden="true"
                        style={{
                          left: cursorLeft,
                          top: cursorTop,
                          opacity: cursorOpacity,
                        }}
                        className="pointer-events-none absolute z-20 -translate-x-1 -translate-y-1 flex items-start"
                      >
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          className="drop-shadow-[0_2px_6px_rgba(0,0,0,0.18)] shrink-0"
                        >
                          <path
                            d="M4.5 3.5L19.5 11.2L12.6 13.4L10.2 20.5L4.5 3.5Z"
                            fill="#047857"
                            stroke="#FFFFFF"
                            strokeWidth="1.75"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <span className="mt-3 -ml-1 px-1.5 py-0.5 rounded-[4px] bg-[#047857] text-white font-mono text-[10px] leading-none tracking-normal">
                          Kent
                        </span>
                      </motion.span>
                    </span>{' '}
                    together?
                  </h2>

                  <p className="text-[15px] text-[#525252] leading-relaxed max-w-lg">
                    From full-stack web and mobile apps to visual branding and creative direction—send an email directly to discuss scope, timeline, or collaboration.
                  </p>
                </div>

                {/* Direct Gmail button + Copy */}
                <div className="flex flex-wrap items-center gap-2.5 pt-2">
                  <a
                    href="mailto:chavo.kentjohn@gmail.com"
                    className="group inline-flex items-center gap-2.5 h-11 px-5 rounded-[8px] bg-[#047857] text-white text-[14px] sm:text-[15px] font-medium hover:bg-[#065F46] active:scale-[0.98] transition-[background-color,transform] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#047857]"
                  >
                    <Mail className="w-4 h-4 stroke-[1.75]" />
                    <span>chavo.kentjohn@gmail.com</span>
                    <ArrowUpRight className="w-4 h-4 stroke-[1.75] opacity-80 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label="Copy email address"
                    className="inline-flex items-center gap-1.5 h-11 px-4 rounded-[8px] bg-[#FAFAFA] border border-[rgba(17,17,17,0.1)] text-[14px] font-medium text-[#525252] hover:text-[#047857] hover:border-[#047857]/40 active:scale-[0.98] transition-[color,border-color,transform] duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#047857]"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4 stroke-[1.75] text-[#047857]" />
                        <span className="text-[#047857]">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 stroke-[1.5]" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Right 5 cols — Studio directory metadata + social channels */}
              <div className="lg:col-span-5 p-7 sm:p-10 bg-[#FAFAFA]/60 flex flex-col justify-between gap-7">
                <div className="divide-y divide-[rgba(17,17,17,0.08)]">
                  <div className="pb-4">
                    <p className="font-mono text-[11px] text-[#737373] mb-1.5">
                      Availability
                    </p>
                    <p className="inline-flex items-center gap-2 text-[14px] font-medium text-[#111111]">
                      <span className="w-2 h-2 rounded-full bg-[#047857]" aria-hidden="true" />
                      <span>Open for freelance, projects & roles</span>
                    </p>
                  </div>

                  <div className="py-4">
                    <p className="font-mono text-[11px] text-[#737373] mb-1.5">
                      Based in
                    </p>
                    <p className="text-[14px] font-medium text-[#111111]">
                      Cagayan de Oro, Philippines{' '}
                      <span className="font-mono text-xs text-[#737373] font-normal">
                        (GMT+8)
                      </span>
                    </p>
                  </div>

                  <div className="pt-4">
                    <p className="font-mono text-[11px] text-[#737373] mb-3">
                      Direct channels
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {SOCIAL_LINKS.map((social) => {
                        const Icon = social.icon;
                        return (
                          <a
                            key={social.name}
                            href={social.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group flex items-center justify-between gap-2 px-3 py-2.5 rounded-[8px] bg-white border border-[rgba(17,17,17,0.08)] text-[13.5px] font-medium text-[#111111] hover:border-[#047857]/40 hover:text-[#047857] transition-colors duration-150"
                          >
                            <span className="inline-flex items-center gap-2 min-w-0">
                              <Icon className="w-4 h-4 stroke-[1.5] text-[#525252] group-hover:text-[#047857] shrink-0 transition-colors" />
                              <span className="truncate">{social.name}</span>
                            </span>
                            <ArrowUpRight className="w-3.5 h-3.5 stroke-[1.5] text-[#737373] group-hover:text-[#047857] shrink-0 transition-colors" />
                          </a>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CornerFrame>
        </div>

        {/* Milestones & Selected Moments — Circular Gallery */}
        <div id="moments" className="relative pt-8 pb-16 md:pt-12 md:pb-20">
          <Reveal>
            <SectionHeader
              index="06"
              subtitle="Moments & milestones"
              title="Journey & selected moments"
              rightSlot={
                <span className="font-mono text-[11px] text-[#737373]">
                  Drag to explore · Click any card to expand
                </span>
              }
            />
          </Reveal>

          <div
            onContextMenu={(e) => e.preventDefault()}
            className="relative -mx-6 sm:mx-0"
          >
            <div className="relative h-[470px] sm:h-[540px] md:h-[600px] w-full">
              <CircularGallery
                items={galleryItems}
                bend={2.0}
                textColor="#111111"
                borderRadius={0.06}
                font='500 20px "Instrument Sans", -apple-system, BlinkMacSystemFont, sans-serif'
                scrollSpeed={2}
                scrollEase={0.06}
                itemSize={0.94}
                itemAspect={1.18}
                gap={0.24}
                wave={0.85}
                fadeEdges={0.18}
                shadow={0.35}
                showTitles={true}
                autoScroll={saveData ? 0 : 0.35}
                openOnClick={true}
              />
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="py-6 border-t border-[rgba(17,17,17,0.08)] flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px] text-[#737373]">
          <p>© {new Date().getFullYear()} Kent John Chavo</p>
          <a
            href="#home"
            onClick={handleBackToTop}
            className="inline-flex items-center gap-1.5 font-medium text-[#525252] hover:text-[#047857] transition-colors"
          >
            <span>Back to top</span>
            <ArrowUp className="w-3.5 h-3.5 stroke-[1.5]" />
          </a>
        </div>
      </div>

      {/* Oversized Deep Emerald brand lockup */}
      <div
        aria-hidden="true"
        className="max-w-6xl mx-auto pt-4 select-none pointer-events-none overflow-hidden"
      >
        <div className="flex items-center justify-center gap-[0.2em] text-[clamp(2rem,8.4vw,7.5rem)] font-medium leading-[0.88] tracking-[-0.04em] text-[#047857] whitespace-nowrap translate-y-[8%]">
          <img
            src={`${import.meta.env.BASE_URL}kc-logo.svg`}
            alt=""
            className="w-[0.92em] h-[0.92em] rounded-[0.2em] shrink-0"
          />
          <span>Kent John Chavo</span>
        </div>
      </div>
    </footer>
  );
};

export default Contact;
