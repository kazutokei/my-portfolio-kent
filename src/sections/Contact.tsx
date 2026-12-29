import React, { useState, useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  Mail,
  Copy,
  Check,
  ArrowUp,
  ArrowUpRight,
} from 'lucide-react';
import {
  Reveal,
  SectionHeader,
} from '../components/EditorialPrimitives';
import FooterName from '../components/FooterName';
import { socialLinks } from '../data/portfolioData';

const EMAIL = 'chavo.kentjohn@gmail.com';

interface ContactProps {
  onNavigate?: (href: string) => void;
}

const Contact: React.FC<ContactProps> = ({ onNavigate }) => {
  const [copied, setCopied] = useState(false);
  const emailRef = useRef<HTMLAnchorElement>(null);
  const { scrollYProgress } = useScroll({
    target: emailRef,
    // Waits until the email is well into view
    offset: ['end 82%', 'end 60%'],
  });
  // Very tall screens run out of page first, so the last stretch of it finishes the frame too
  const { scrollYProgress: pageProgress } = useScroll();
  const drawn = useTransform(() =>
    Math.max(scrollYProgress.get(), (pageProgress.get() - 0.99) / 0.01)
  );

  const boxScale = useTransform(drawn, [0.15, 0.85], [0, 1]);
  const boxOpacity = useTransform(drawn, [0.12, 0.25], [0, 1]);
  const cursorLeft = useTransform(drawn, [0.15, 0.85], ['0%', '100%']);
  const cursorTop = useTransform(drawn, [0.15, 0.85], ['0%', '100%']);
  const cursorOpacity = useTransform(drawn, [0.08, 0.22], [0, 1]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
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
          <SectionHeader title="Contact" />
        </Reveal>

        <div className="mb-16 md:mb-20">
          <div>
            <h3 className="max-w-[24em] text-xl sm:text-2xl md:text-[26px] font-normal leading-[1.5] tracking-[-0.015em] text-[#111111] text-balance">
              If you're hiring or have a project in mind, I'd be glad to hear from you.
            </h3>

            {/* The email itself, selected by the cursor as it scrolls into view */}
            <a
              ref={emailRef}
              href={`mailto:${EMAIL}`}
              className="relative mt-8 md:mt-10 inline-block px-2.5 py-2 sm:px-4 text-[clamp(17px,5.4vw,64px)] font-medium leading-[1.15] tracking-[-0.035em] text-[#047857] hover:text-[#065F46] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#047857]"
            >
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
              <span className="relative z-10">{EMAIL}</span>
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
            </a>

            <div className="mt-10 md:mt-12 flex flex-wrap items-center gap-3">
              <a
                href={`mailto:${EMAIL}`}
                className="inline-flex items-center gap-2 h-11 px-5 rounded-[8px] text-[15px] font-medium active:scale-[0.98] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#047857] bg-[#047857] text-white hover:bg-[#065F46] transition-[background-color,transform]"
              >
                <Mail className="w-4 h-4 stroke-[1.75]" />
                Send an email
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                aria-label={copied ? 'Email address copied' : 'Copy email address'}
                className="inline-flex items-center gap-2 h-11 px-5 rounded-[8px] text-[15px] font-medium active:scale-[0.98] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#047857] bg-white border border-[rgba(17,17,17,0.12)] text-[#111111] hover:bg-[#F4F4F5] transition-[background-color,transform] cursor-pointer"
              >
                {copied ? (
                  <Check className="w-4 h-4 stroke-[1.75] text-[#047857]" />
                ) : (
                  <Copy className="w-4 h-4 stroke-[1.5] text-[#525252]" />
                )}
                {copied ? 'Copied' : 'Copy'}
              </button>
              <a
                href={`${import.meta.env.BASE_URL}Kent-Chavo_Resume.pdf`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 h-11 px-5 rounded-[8px] text-[15px] font-medium active:scale-[0.98] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#047857] bg-white border border-[rgba(17,17,17,0.12)] text-[#111111] hover:bg-[#F4F4F5] transition-[background-color,transform]"
              >
                View resume
                <ArrowUpRight className="w-4 h-4 stroke-[1.5] text-[#525252]" />
              </a>
            </div>
          </div>

          <div className="mt-14 md:mt-16 pt-5 border-t border-[rgba(17,17,17,0.08)] flex flex-col lg:flex-row lg:items-center justify-between gap-x-8 gap-y-3">
            <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[14px] text-[#525252]">
              <span className="w-2 h-2 rounded-full bg-[#047857]" aria-hidden="true" />
              <span className="font-medium text-[#111111]">Open for roles, projects & freelance</span>
              <span>Cagayan de Oro, Philippines (GMT+8)</span>
            </p>
            <ul data-links className="-mx-2 flex flex-wrap">
              {socialLinks.map((social) => (
                <li key={social.name}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex h-11 items-center gap-1 px-2 text-[14px] font-medium text-[#111111] hover:text-[#047857] transition-colors duration-150 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#047857]"
                  >
                    {social.label ?? social.name}
                    <ArrowUpRight className="w-3.5 h-3.5 stroke-[1.5] text-[#737373] group-hover:text-[#047857] transition-colors" />
                  </a>
                </li>
              ))}
            </ul>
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

      <FooterName />
    </footer>
  );
};

export default Contact;
