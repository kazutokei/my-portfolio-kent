import React from 'react';
import { motion } from 'framer-motion';

export const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

export const Reveal: React.FC<RevealProps> = ({
  children,
  className = '',
  delay = 0,
  y = 12,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.45, delay, ease: EASE_EDITORIAL }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface SectionHeaderProps {
  title: string;
  rightSlot?: React.ReactNode;
  /** Leaves out the space below, for content that starts at the line. */
  flush?: boolean;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  rightSlot,
  flush = false,
}) => {
  return (
    <div className={flush ? '' : 'mb-12 md:mb-16'}>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[rgba(17,17,17,0.08)]">
        <h2 className="text-3xl md:text-4xl font-medium text-[#111111] tracking-[-0.02em] leading-[1.12]">
          {title}
        </h2>
        {rightSlot && <div className="shrink-0">{rightSlot}</div>}
      </div>
    </div>
  );
};

interface CornerFrameProps {
  children: React.ReactNode;
  className?: string;
  accent?: boolean;
}

export const CornerFrame: React.FC<CornerFrameProps> = ({
  children,
  className = '',
  accent = true,
}) => {
  const colorClass = accent ? 'border-[#047857]' : 'border-[#111111]/30';
  return (
    <div className={`relative ${className}`}>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -top-px -left-px w-2.5 h-2.5 border-t-2 border-l-2 ${colorClass} z-20`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -top-px -right-px w-2.5 h-2.5 border-t-2 border-r-2 ${colorClass} z-20`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -bottom-px -left-px w-2.5 h-2.5 border-b-2 border-l-2 ${colorClass} z-20`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -bottom-px -right-px w-2.5 h-2.5 border-b-2 border-r-2 ${colorClass} z-20`}
      />
      {children}
    </div>
  );
};
