import React, { useRef, useState, useEffect } from 'react';
import { motion, useTransform, useInView, MotionValue, useReducedMotion } from 'framer-motion';
import { EASE_EDITORIAL } from '../EditorialPrimitives';

const useIsDesktop = (): boolean => {
  const [isDesktop, setIsDesktop] = useState<boolean>(
    () => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches
  );
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return isDesktop;
};

export interface ProcessStep {
  number: string;
  title: string;
  description: string;
  tilt: number;
}

interface ProcessFolderProps {
  steps: ProcessStep[];
  progress: MotionValue<number>;
}

const FolderBackPlate: React.FC<{ tabLabel?: string }> = ({ tabLabel = 'My Process' }) => (
  <div className="relative w-full h-full">
    {/* Top folder tab */}
    <div
      className="absolute -top-[26px] right-4 h-[34px] px-4 rounded-t-[13px] bg-[#065F46] flex items-center justify-center shadow-[inset_0_1px_0_rgba(167,243,208,0.28)]"
      style={{
        clipPath: 'polygon(10% 0%, 90% 0%, 100% 100%, 0% 100%)',
      }}
    >
      <span className="font-mono text-[11px] font-medium text-[#ECFDF5] tracking-[0.02em] px-2 -mt-0.5">
        {tabLabel}
      </span>
    </div>

    {/* Back panel */}
    <div className="absolute inset-0 rounded-[20px] bg-gradient-to-b from-[#065F46] to-[#064E3B] border border-[#047857]/40 shadow-[0_24px_56px_-18px_rgba(4,120,87,0.34)]" />
  </div>
);

const FolderFrontFlap: React.FC<{ flapRotateX?: MotionValue<number>; open?: boolean }> = ({
  flapRotateX,
  open = false,
}) => (
  <motion.div
    aria-hidden="true"
    style={{
      ...(flapRotateX ? { rotateX: flapRotateX } : { transformPerspective: 900 }),
      transformOrigin: 'bottom center',
      backfaceVisibility: 'hidden',
    }}
    animate={flapRotateX ? undefined : { rotateX: open ? -48 : 0 }}
    transition={{ duration: 0.65, ease: EASE_EDITORIAL }}
    className="pointer-events-none absolute inset-x-0 bottom-0 h-[156px] sm:h-[166px] rounded-[20px] bg-gradient-to-b from-[#059669] via-[#047857] to-[#065F46] border-t border-[#6EE7B7]/45 shadow-[0_12px_26px_-10px_rgba(4,120,87,0.36)] lg:shadow-[0_18px_38px_-12px_rgba(4,120,87,0.42),inset_0_1px_0_rgba(255,255,255,0.24)]"
  >
    {/* Subtle embossed architectural detail on front flap */}
    <div className="absolute inset-x-5 top-4 flex items-center justify-between">
      <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-[#ECFDF5]/80">
        <span className="w-1.5 h-1.5 rounded-full bg-[#A7F3D0]" />
        WORKFLOW · 01–03
      </span>
      <span className="font-mono text-[10px] text-[#ECFDF5]/60">KC / STUDIO</span>
    </div>
    <div className="absolute inset-x-5 bottom-4 h-px bg-white/15" />
  </motion.div>
);

const FolderVisual: React.FC<{
  open: boolean;
  tabLabel?: string;
  children?: React.ReactNode;
}> = ({ open, tabLabel = 'My Process', children }) => {
  return (
    <div className="relative w-[290px] sm:w-[320px] h-[206px] sm:h-[220px] select-none">
      <div className="absolute inset-0 z-10">
        <FolderBackPlate tabLabel={tabLabel} />
      </div>
      <div className="absolute inset-0 z-20 flex items-center justify-center overflow-visible">
        {children}
      </div>
      <div className="pointer-events-none absolute inset-0 z-30" style={{ perspective: '1100px' }}>
        <FolderFrontFlap open={open} />
      </div>
    </div>
  );
};

interface DesktopCardProps {
  step: ProcessStep;
  index: number;
  progress: MotionValue<number>;
}

const DesktopProcessCard: React.FC<DesktopCardProps> = ({ step, index, progress }) => {
  // Initial tucked-in-folder state -> fully fanned out horizontal 3-card spread clear above the folder
  const tuckedX = index === 0 ? -20 : index === 1 ? 0 : 20;
  const targetX = index === 0 ? -316 : index === 1 ? 0 : 316;

  const tuckedY = index === 1 ? 14 : 22;
  const targetY = index === 1 ? -74 : -58;

  const tuckedRotate = index === 0 ? -6 : index === 1 ? 1.2 : 6;
  const targetRotate = step.tilt;

  const x = useTransform(progress, [0.16, 0.76], [tuckedX, targetX]);
  const y = useTransform(progress, [0.06, 0.74], [tuckedY, targetY]);
  const rotate = useTransform(progress, [0.16, 0.76], [tuckedRotate, targetRotate]);
  const scale = useTransform(progress, [0.12, 0.74], [0.62, 1]);
  const bodyOpacity = useTransform(progress, [0.24, 0.6], [0.25, 1]);

  return (
    <motion.div
      style={{ x, y, rotate, scale }}
      className={`absolute w-[292px] xl:w-[304px] ${index === 1 ? 'z-20' : 'z-[19]'}`}
    >
      {/* Pure CSS hover on child element so scroll MotionValues (y/rotate) are never overwritten or reset */}
      <article className="w-full min-h-[252px] bg-white border border-[rgba(17,17,17,0.09)] rounded-[20px] p-7 flex flex-col justify-between shadow-[0_18px_44px_rgba(0,0,0,0.09)] transition-[transform,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:border-[#047857]/40 hover:shadow-[0_22px_50px_rgba(4,120,87,0.14)]">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-3xl font-medium text-[#111111] tabular-nums tracking-[-0.03em]">
            {step.number}
          </span>
          <span className="font-mono text-[10.5px] px-2 py-0.5 rounded-[5px] bg-[#ECFDF5] text-[#047857]">
            Step {step.number}
          </span>
        </div>

        <motion.div style={{ opacity: bodyOpacity }} className="mt-8 space-y-2.5">
          <h3 className="text-xl font-medium text-[#111111] tracking-[-0.015em]">
            {step.title}
          </h3>
          <p className="text-[14px] text-[#525252] leading-relaxed">
            {step.description}
          </p>
        </motion.div>
      </article>
    </motion.div>
  );
};

const MobileProcessFolder: React.FC<{ steps: ProcessStep[] }> = ({ steps }) => {
  const mobileRef = useRef<HTMLDivElement>(null);
  const inView = useInView(mobileRef, { once: true, amount: 0.25 });
  const sheetTransition = { duration: 0.65, ease: EASE_EDITORIAL };

  return (
    <div ref={mobileRef} className="relative lg:hidden flex flex-col items-center gap-10 pt-8">
      <FolderVisual open={inView} tabLabel="My Process">
        {/* Decorative peeking sheets inside the mobile folder (one-shot GPU tween, no scroll scrubbing) */}
        <motion.div
          aria-hidden="true"
          initial={{ y: -10 }}
          animate={{ y: inView ? -34 : -10 }}
          transition={sheetTransition}
          style={{ x: -34, rotate: -7 }}
          className="absolute w-[176px] h-[120px] rounded-[14px] bg-white border border-[rgba(17,17,17,0.08)] shadow-sm p-3"
        >
          <span className="font-mono text-[11px] font-medium text-[#047857]">01</span>
          <p className="text-[12px] font-medium text-[#111111] mt-0.5">Discover</p>
        </motion.div>
        <motion.div
          aria-hidden="true"
          initial={{ y: -16 }}
          animate={{ y: inView ? -46 : -16 }}
          transition={sheetTransition}
          style={{ x: 0, rotate: 0 }}
          className="absolute z-10 w-[184px] h-[126px] rounded-[14px] bg-white border border-[rgba(17,17,17,0.08)] shadow-md p-3"
        >
          <span className="font-mono text-[11px] font-medium text-[#047857]">02</span>
          <p className="text-[12px] font-medium text-[#111111] mt-0.5">Design &amp; Build</p>
        </motion.div>
        <motion.div
          aria-hidden="true"
          initial={{ y: -10 }}
          animate={{ y: inView ? -34 : -10 }}
          transition={sheetTransition}
          style={{ x: 34, rotate: 7 }}
          className="absolute w-[176px] h-[120px] rounded-[14px] bg-white border border-[rgba(17,17,17,0.08)] shadow-sm p-3"
        >
          <span className="font-mono text-[11px] font-medium text-[#047857]">03</span>
          <p className="text-[12px] font-medium text-[#111111] mt-0.5">Deliver</p>
        </motion.div>
      </FolderVisual>

      <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-4">
        {steps.map((step, idx) => (
          <motion.article
            key={step.number}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, delay: idx * 0.08, ease: EASE_EDITORIAL }}
            className="bg-white border border-[rgba(17,17,17,0.08)] rounded-[18px] p-6 flex flex-col justify-between shadow-[0_12px_30px_rgba(0,0,0,0.06)]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-2xl font-medium text-[#111111] tabular-nums">
                {step.number}
              </span>
              <span className="font-mono text-[10px] px-2 py-0.5 rounded-[5px] bg-[#ECFDF5] text-[#047857]">
                Step {step.number}
              </span>
            </div>
            <div className="mt-6 space-y-2">
              <h3 className="text-lg font-medium text-[#111111] tracking-[-0.015em]">
                {step.title}
              </h3>
              <p className="text-[13.5px] text-[#525252] leading-relaxed">
                {step.description}
              </p>
            </div>
          </motion.article>
        ))}
      </div>
    </div>
  );
};

const DesktopProcessFolder: React.FC<ProcessFolderProps> = ({ steps, progress }) => {
  const flapRotateX = useTransform(progress, [0.02, 0.34], [0, -58]);
  const folderY = useTransform(progress, [0.16, 0.76], [16, 168]);
  const folderScale = useTransform(progress, [0.2, 0.76], [1, 0.86]);

  return (
    <div className="flex relative w-full h-[520px] items-center justify-center select-none">
      {/* Layer 1 (z-10): Folder back plate + tab */}
      <motion.div
        style={{ y: folderY, scale: folderScale }}
        className="pointer-events-none absolute z-10 w-[320px] h-[220px]"
      >
        <FolderBackPlate tabLabel="My Process" />
      </motion.div>

      {/* Layer 2 (z-20): Independent full-scale process cards */}
      {steps.map((step, idx) => (
        <DesktopProcessCard key={step.number} step={step} index={idx} progress={progress} />
      ))}

      {/* Layer 3 (z-30): Folder 3D hinged front flap */}
      <motion.div
        style={{ y: folderY, scale: folderScale, perspective: '1100px' }}
        className="pointer-events-none absolute z-30 w-[320px] h-[220px]"
      >
        <FolderFrontFlap flapRotateX={flapRotateX} />
      </motion.div>
    </div>
  );
};

const ProcessFolder: React.FC<ProcessFolderProps> = ({ steps, progress }) => {
  const prefersReduced = useReducedMotion();
  const isDesktop = useIsDesktop();

  if (prefersReduced) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
        {steps.map((step) => (
          <article
            key={step.number}
            className="bg-white border border-[rgba(17,17,17,0.08)] rounded-[20px] p-7 min-h-[255px] flex flex-col justify-between shadow-[0_14px_36px_rgba(0,0,0,0.07)]"
          >
            <span className="font-mono text-3xl font-medium text-[#111111] tabular-nums">
              {step.number}
            </span>
            <div className="mt-8 space-y-2">
              <h3 className="text-xl font-medium text-[#111111]">{step.title}</h3>
              <p className="text-[14px] text-[#525252] leading-relaxed">{step.description}</p>
            </div>
          </article>
        ))}
      </div>
    );
  }

  return isDesktop ? (
    <DesktopProcessFolder steps={steps} progress={progress} />
  ) : (
    <MobileProcessFolder steps={steps} />
  );
};

export default ProcessFolder;
