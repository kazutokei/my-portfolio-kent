import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { CheckCircle2, Undo2 } from 'lucide-react';
import { EASE_EDITORIAL } from '../EditorialPrimitives';
import PlayToggle from './PlayToggle';
import SiftPreview from './SiftPreview';
import { FILES, FOLDERS, countIn, moveTo, undoLast } from './siftQueue';
import type { FolderKey } from './siftQueue';
import { useDemo } from './useDemo';

const REST_MS = 1600;
const KEY_LIT_MS = 250;
const DONE_MS = 1500;

/** Where the moving card goes (or, after an undo, where it comes back from). */
interface Flight {
  /** Reduced motion: fade in place instead of flying */
  still?: boolean;
  back: boolean;
  x: number;
  y: number;
}

const cardVariants: Variants = {
  enter: ({ still, back, x, y }: Flight) =>
    still ? { opacity: 0 } : back ? { opacity: 0, x, y, scale: 0.2 } : { opacity: 0, x: 0, y: 14, scale: 0.96 },
  rest: { opacity: 1, x: 0, y: 0, scale: 1, transition: { duration: 0.4, ease: EASE_EDITORIAL } },
  exit: ({ still, back, x, y }: Flight) =>
    still || back
      ? { opacity: 0, scale: still ? 1 : 0.96, transition: { duration: 0.2 } }
      : {
          x,
          y,
          scale: 0.2,
          opacity: 0,
          transition: { duration: 0.45, ease: [0.5, 0, 0.3, 1], opacity: { duration: 0.15, delay: 0.3 } },
        },
};

const SiftDemo: React.FC = () => {
  const stageRef = useRef<HTMLDivElement>(null);
  const folderRefs = useRef<Partial<Record<FolderKey, HTMLButtonElement | null>>>({});

  const reducedMotion = Boolean(useReducedMotion());
  const [moves, setMoves] = useState<FolderKey[]>([]);
  const [flight, setFlight] = useState<Flight>({ back: false, x: 0, y: 0 });
  const [lit, setLit] = useState<FolderKey | null>(null);
  const [message, setMessage] = useState('');

  const file = FILES[moves.length];

  const flightTo = useCallback((folder: FolderKey, back: boolean): Flight => {
    const stage = stageRef.current?.getBoundingClientRect();
    const target = folderRefs.current[folder]?.getBoundingClientRect();
    if (reducedMotion || !stage || !target) return { still: reducedMotion, back, x: 0, y: 0 };
    return {
      back,
      x: target.left + target.width / 2 - (stage.left + stage.width / 2),
      y: target.top + target.height / 2 - (stage.top + stage.height / 2),
    };
  }, [reducedMotion]);

  const send = useCallback(
    (folder: FolderKey) => {
      setFlight(flightTo(folder, false));
      setMoves((current) => moveTo(current, folder));
      setLit(null);
    },
    [flightTo]
  );

  const restart = useCallback(() => {
    setFlight({ back: false, x: 0, y: 0 });
    setMoves([]);
    setLit(null);
    setMessage('');
  }, []);

  const { rootRef, takenOver, autoplaying, running, takeOver, togglePlay } = useDemo(restart);

  useEffect(() => {
    if (!running) return;
    const next = FILES[moves.length];
    if (!next) {
      const timer = setTimeout(restart, DONE_MS);
      return () => clearTimeout(timer);
    }
    const press = setTimeout(() => setLit(next.auto), REST_MS - KEY_LIT_MS);
    const go = setTimeout(() => send(next.auto), REST_MS);
    return () => {
      clearTimeout(press);
      clearTimeout(go);
    };
  }, [running, moves, send, restart]);

  const interrupt = () => {
    takeOver();
    setLit(null);
  };

  const moveByHand = (folder: FolderKey) => {
    interrupt();
    if (!file) return;
    send(folder);
    const left = FILES.length - moves.length - 1;
    const name = FOLDERS.find((f) => f.key === folder)?.name;
    setMessage(`${file.name} moved to ${name}. ${left ? `${left} left.` : 'Folder sorted.'}`);
  };

  const undoByHand = () => {
    interrupt();
    const last = moves.at(-1);
    if (!last) return;
    setFlight(flightTo(last, true));
    setMoves(undoLast);
    setMessage(`${FILES[moves.length - 1].name} is back in Downloads.`);
  };

  const startAgain = () => {
    takeOver();
    restart();
    // The button is about to disappear, so keep the keys working
    rootRef.current?.focus({ preventScroll: true });
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      undoByHand();
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    const folder = FOLDERS.find((f) => String(f.key) === e.key);
    if (folder) {
      e.preventDefault();
      moveByHand(folder.key);
    }
  };

  const focusRing =
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e5a93c]';

  return (
    <div
      ref={rootRef}
      role="group"
      aria-label="Sift demo: sort six sample files into folders"
      tabIndex={-1}
      onClick={interrupt}
      onKeyDown={onKeyDown}
      className="relative flex h-full w-full flex-col overflow-hidden rounded-[8px] bg-[#141415] text-[#ededed] outline-none select-none"
    >
      {/* Top bar */}
      <div className="flex h-11 shrink-0 items-center gap-2.5 border-b border-white/[0.08] bg-[#0f0f10] pl-3.5 pr-1.5 text-[12px]">
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true">
          <rect x="1" y="2" width="14" height="3" rx="1.5" fill="#ededed" />
          <rect x="3.5" y="6.5" width="9" height="3" rx="1.5" fill="#ededed" />
          <rect x="6" y="11" width="4" height="3" rx="1.5" fill="#e5a93c" />
        </svg>
        <span className="font-medium">Sift</span>
        <span className="hidden rounded-[6px] border border-white/[0.08] bg-[#19191b] px-2 py-1 text-[11px] text-[#a1a1a6] sm:inline">
          Downloads
        </span>
        <span className="ml-auto font-mono text-[11px] tabular-nums text-[#a1a1a6]">
          {FILES.length - moves.length} left
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            undoByHand();
          }}
          aria-disabled={moves.length === 0}
          className={`inline-flex h-11 items-center gap-1.5 rounded-[6px] px-2 text-[12px] transition-colors duration-150 cursor-pointer aria-disabled:cursor-default aria-disabled:opacity-40 hover:text-white ${focusRing} -outline-offset-4`}
        >
          <Undo2 className="h-3.5 w-3.5 stroke-[1.5]" />
          Undo
        </button>
        <PlayToggle
          autoplaying={autoplaying}
          onToggle={() => {
            setLit(null);
            setMessage('');
            togglePlay();
          }}
          className={`text-[#a1a1a6] hover:text-white ${focusRing}`}
        />
      </div>

      {/* Current file */}
      <div ref={stageRef} className="relative z-10 min-h-0 flex-1">
        <AnimatePresence custom={flight} initial={false}>
          {file ? (
            <motion.div
              key={file.name}
              custom={flight}
              variants={cardVariants}
              initial="enter"
              animate="rest"
              exit="exit"
              className="absolute inset-x-0 inset-y-4 mx-auto flex w-[76%] max-w-[300px] flex-col overflow-hidden rounded-[10px] border border-white/[0.14] bg-[#19191b] shadow-[0_16px_40px_rgba(0,0,0,0.45)] sm:w-[52%]"
            >
              <div className="min-h-0 flex-1">
                <SiftPreview kind={file.kind} />
              </div>
              <div className="flex shrink-0 items-center justify-between gap-3 border-t border-white/[0.08] px-3 py-2.5">
                <span className="truncate text-[13px] font-medium">{file.name}</span>
                <span className="shrink-0 font-mono text-[11px] text-[#a1a1a6]">{file.size}</span>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="done"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1, transition: { duration: 0.3, delay: 0.25 } }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
              className="absolute inset-0 flex flex-col items-center justify-center gap-3"
            >
              <CheckCircle2 className="h-8 w-8 stroke-[1.5] text-[#4cc38a]" />
              <p className="text-[16px] font-medium">Folder sorted</p>
              {takenOver && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    startAgain();
                  }}
                  className={`h-11 rounded-[8px] bg-[#ededed] px-4 text-[13px] font-medium text-[#141415] transition-colors duration-150 cursor-pointer hover:bg-white ${focusRing}`}
                >
                  Start again
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Folders */}
      <div className="grid shrink-0 grid-cols-3 gap-2 px-3">
        {FOLDERS.map((folder) => {
          const count = countIn(moves, folder.key);
          const active = lit === folder.key;
          return (
            <button
              key={folder.key}
              ref={(el) => {
                folderRefs.current[folder.key] = el;
              }}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                moveByHand(folder.key);
              }}
              aria-label={`Move to ${folder.name}, ${count} inside`}
              className={`flex min-h-[56px] flex-col justify-center gap-1.5 rounded-[8px] border px-2.5 py-2 text-left transition-colors duration-150 cursor-pointer active:bg-[#232325] ${focusRing} ${
                active
                  ? 'border-[#e5a93c] bg-[#232325]'
                  : 'border-white/[0.08] bg-[#19191b] hover:border-white/[0.2] hover:bg-[#232325]'
              }`}
            >
              <span className="flex w-full items-center justify-between">
                <span
                  className={`inline-flex h-5 min-w-5 items-center justify-center rounded-[4px] border font-mono text-[10px] transition-colors duration-150 ${
                    active
                      ? 'border-[#e5a93c] bg-[#e5a93c] text-[#141415]'
                      : 'border-white/[0.14] text-[#a1a1a6]'
                  }`}
                >
                  {folder.key}
                </span>
                <motion.span
                  key={count}
                  initial={{ scale: 1.5, color: '#e5a93c' }}
                  animate={{ scale: 1, color: '#a1a1a6' }}
                  transition={{ duration: 0.4, delay: count ? 0.35 : 0 }}
                  className="font-mono text-[11px] tabular-nums"
                >
                  {count}
                </motion.span>
              </span>
              <span className="text-[12px] font-medium">{folder.name}</span>
            </button>
          );
        })}
      </div>

      <p
        aria-hidden="true"
        className={`flex h-9 shrink-0 items-center justify-center text-[11px] text-[#a1a1a6] transition-opacity duration-200 ${
          takenOver && moves.length > 0 ? 'opacity-0' : ''
        }`}
      >
        <span className="pointer-coarse:hidden">
          {takenOver ? 'Press 1, 2 or 3' : 'Click to try it yourself'}
        </span>
        <span className="hidden pointer-coarse:inline">Tap a folder to try it</span>
      </p>
      <p className="sr-only" aria-live="polite">
        {message}
      </p>
    </div>
  );
};

export default SiftDemo;
