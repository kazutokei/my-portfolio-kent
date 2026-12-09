import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';

export interface DriftWallItem {
  id?: string | number;
  image: string;
  title?: string;
  category?: string;
  href?: string;
}

export interface DriftWallProps {
  items?: DriftWallItem[];
  columns?: number;
  tileWidth?: number;
  tileHeight?: number;
  gap?: number;
  radius?: number;
  tilt?: number;
  turn?: number;
  roll?: number;
  perspective?: number;
  depth?: number;
  speed?: number;
  direction?: 'up' | 'down';
  variance?: number;
  parallax?: number;
  pauseOnHover?: boolean;
  lift?: number;
  fade?: number;
  dim?: number;
  grayscale?: boolean;
  overlayColor?: string;
  onSelect?: (item: DriftWallItem) => void;
  className?: string;
  style?: CSSProperties;
}

interface SlotData {
  row: number;
  item: DriftWallItem;
}

interface QueueEntry {
  item: DriftWallItem;
  lastCol: number;
}

const SLOTS_PER_COL = 8;
const HALF_SLOTS = SLOTS_PER_COL / 2;

const cx = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join(' ');

const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const prefersSaveData = (): boolean => {
  if (typeof navigator === 'undefined') return false;
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return Boolean(conn?.saveData);
};

const columnFactor = (index: number, variance: number): number => {
  const pseudo = ((index * 0.6180339887 + 0.35) % 1) * 2 - 1;
  return 1 + variance * pseudo;
};

const buildInitialPool = (items: DriftWallItem[], columns: number) => {
  if (items.length === 0) {
    return { slots: [] as SlotData[][], queue: [] as QueueEntry[] };
  }

  const slots: SlotData[][] = Array.from({ length: columns }, () => []);
  let cursor = 0;

  // Fill center-out row by row so every column starts with distinct items
  for (let s = 0; s < SLOTS_PER_COL; s++) {
    const row = s - HALF_SLOTS;
    for (let c = 0; c < columns; c++) {
      slots[c].push({
        row,
        item: items[cursor % items.length],
      });
      cursor += 1;
    }
  }

  // Remaining items enter the shared cross-column recycle queue
  const queue: QueueEntry[] = [];
  if (items.length > cursor) {
    for (let i = cursor; i < items.length; i++) {
      queue.push({ item: items[i], lastCol: -1 });
    }
  } else {
    // When item count <= total visible slots, seed queue with a staggered copy
    const minQueue = Math.max(columns * 2, items.length);
    for (let i = 0; i < minQueue; i++) {
      queue.push({ item: items[(cursor + i) % items.length], lastCol: -1 });
    }
  }

  return { slots, queue };
};

const DriftWall: React.FC<DriftWallProps> = ({
  items = [],
  columns = 6,
  tileWidth = 192,
  tileHeight = 192,
  gap = 16,
  radius = 14,
  tilt = 14,
  turn = -12,
  roll = 0,
  perspective = 1200,
  depth = 96,
  speed = 32,
  direction = 'up',
  variance = 0.38,
  parallax = 0.5,
  pauseOnHover = false,
  lift = 54,
  fade = 0.5,
  dim = 0.88,
  grayscale = false,
  overlayColor = '#FAFAFA',
  onSelect,
  className = '',
  style,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const planeRef = useRef<HTMLDivElement>(null);
  const trackRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rafRef = useRef<number | null>(null);

  const unit = tileHeight + gap;
  const halfSpan = HALF_SLOTS * unit;

  const initialPool = useMemo(() => buildInitialPool(items, columns), [items, columns]);
  const [columnSlots, setColumnSlots] = useState<SlotData[][]>(() => initialPool.slots);
  const slotsRef = useRef<SlotData[][]>(initialPool.slots);
  const queueRef = useRef<QueueEntry[]>(initialPool.queue);
  const preloadedRef = useRef<Set<string>>(new Set());

  const [prevPool, setPrevPool] = useState(initialPool);
  if (prevPool !== initialPool) {
    setPrevPool(initialPool);
    setColumnSlots(initialPool.slots);
  }

  // Monotonically advancing per-column scroll offsets (never wrap -> zero frame-sync tear)
  const offsetsRef = useRef<number[]>(
    Array.from({ length: columns }, (_, c) => ((c * 0.37) % 1) * unit)
  );
  const velocitiesRef = useRef<number[]>(Array.from({ length: columns }, () => 0));
  const hoveredColRef = useRef<number>(-1);
  const wallHoveredRef = useRef<boolean>(false);
  const pointerRef = useRef({ x: 0, y: 0 });
  const pointerDampedRef = useRef({ x: 0, y: 0 });
  const lastTsRef = useRef<number | null>(null);
  const visibleRef = useRef<boolean>(true);

  const [activeId, setActiveId] = useState<string | null>(null);
  const activeIdRef = useRef<string | null>(null);
  const [reduced, setReduced] = useState(() => prefersReducedMotion());

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const preloadUpcoming = useCallback(() => {
    if (prefersSaveData()) return;
    const queue = queueRef.current;
    const limit = Math.min(6, queue.length);
    for (let i = 0; i < limit; i++) {
      const src = queue[i]?.item.image;
      if (!src || preloadedRef.current.has(src)) continue;
      preloadedRef.current.add(src);
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
    }
  }, []);

  useEffect(() => {
    slotsRef.current = initialPool.slots;
    queueRef.current = initialPool.queue;
    offsetsRef.current = Array.from({ length: columns }, (_, c) => ((c * 0.37) % 1) * unit);
    velocitiesRef.current = Array.from({ length: columns }, () => 0);
    hoveredColRef.current = -1;
    activeIdRef.current = null;
    preloadUpcoming();
  }, [initialPool, columns, unit, preloadUpcoming]);

  const baseVelocities = useMemo<number[]>(() => {
    const dirSign = direction === 'up' ? 1 : -1;
    return Array.from({ length: columns }, (_, c) => {
      const altSign = c % 2 === 0 ? 1 : -1;
      return speed * columnFactor(c, variance) * dirSign * altSign;
    });
  }, [columns, speed, direction, variance]);

  const applyPlaneTransform = useCallback(
    (px: number, py: number) => {
      const plane = planeRef.current;
      if (!plane) return;
      plane.style.transform =
        `translate(-50%, 0) scale(1.16) ` +
        `rotateX(${tilt + py}deg) rotateY(${turn + px}deg) rotateZ(${roll}deg) ` +
        `translateZ(${-depth}px)`;
    },
    [tilt, turn, roll, depth]
  );

  // Pull next item for column `colIndex`, promoting edge-column items into interior visible columns
  const swapWithQueue = useCallback(
    (oldItem: DriftWallItem, colIndex: number): DriftWallItem => {
      const queue = queueRef.current;
      queue.push({ item: oldItem, lastCol: colIndex });

      const isEdge = colIndex === 0 || colIndex === columns - 1;
      const searchWindow = Math.min(queue.length, 16);
      let pickIdx = -1;

      if (!isEdge && columns > 2) {
        // Interior visible column: prioritize items that just left an edge column (0 or columns - 1)
        for (let i = 0; i < searchWindow; i++) {
          const last = queue[i].lastCol;
          if (last === 0 || last === columns - 1) {
            pickIdx = i;
            break;
          }
        }
      } else if (isEdge && columns > 2) {
        // Edge column: prefer items that were previously shown in an interior column or unseen (-1)
        for (let i = 0; i < searchWindow; i++) {
          const last = queue[i].lastCol;
          if (last !== 0 && last !== columns - 1) {
            pickIdx = i;
            break;
          }
        }
      }

      if (pickIdx === -1) {
        for (let i = 0; i < searchWindow; i++) {
          if (queue[i].lastCol !== colIndex) {
            pickIdx = i;
            break;
          }
        }
      }

      if (pickIdx === -1) pickIdx = 0;
      const [picked] = queue.splice(pickIdx, 1);
      preloadUpcoming();
      return picked ? picked.item : oldItem;
    },
    [columns, preloadUpcoming]
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const applyTracks = () => {
      for (let c = 0; c < columns; c++) {
        const el = trackRefs.current[c];
        if (el) {
          el.style.transform = `translate3d(0, ${-(offsetsRef.current[c] ?? 0)}px, 0)`;
        }
      }
    };

    const stop = () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      lastTsRef.current = null;
    };

    const animate = (ts: number) => {
      if (!visibleRef.current || document.hidden) {
        stop();
        return;
      }

      if (lastTsRef.current === null) lastTsRef.current = ts;
      const dt = Math.min(0.05, Math.max(0, ts - lastTsRef.current) / 1000);
      lastTsRef.current = ts;

      const maxTilt = parallax * 7;
      const targetX = pointerRef.current.x * maxTilt;
      const targetY = -pointerRef.current.y * maxTilt;
      const damp = 1 - Math.exp(-dt / 0.12);
      pointerDampedRef.current.x += (targetX - pointerDampedRef.current.x) * damp;
      pointerDampedRef.current.y += (targetY - pointerDampedRef.current.y) * damp;
      applyPlaneTransform(pointerDampedRef.current.x, pointerDampedRef.current.y);

      if (!reduced && slotsRef.current.length === columns) {
        let recycledAny = false;
        let nextSlots: SlotData[][] | null = null;

        for (let c = 0; c < columns; c++) {
          const paused = wallHoveredRef.current && pauseOnHover;
          const factor = paused || hoveredColRef.current === c ? 0 : 1;
          const target = baseVelocities[c] * factor;

          const ease = 1 - Math.exp(-dt / (target === 0 ? 0.16 : 0.28));
          velocitiesRef.current[c] = (velocitiesRef.current[c] ?? 0) + (target - (velocitiesRef.current[c] ?? 0)) * ease;
          const nextOffset = (offsetsRef.current[c] ?? 0) + velocitiesRef.current[c] * dt;
          offsetsRef.current[c] = nextOffset;

          const el = trackRefs.current[c];
          if (el) el.style.transform = `translate3d(0, ${-nextOffset}px, 0)`;

          // Recycle any offscreen slot past +/-halfSpan into the opposite end with a cross-column queued item
          const colSlots = slotsRef.current[c];
          if (!colSlots) continue;
          for (let s = 0; s < colSlots.length; s++) {
            const slot = colSlots[s];
            const slotCenterY = (slot.row + 0.5) * unit - nextOffset;
            if (slotCenterY < -halfSpan) {
              if (!nextSlots) nextSlots = slotsRef.current.map((col) => col.slice());
              const nextItem = swapWithQueue(slot.item, c);
              nextSlots[c][s] = { row: slot.row + SLOTS_PER_COL, item: nextItem };
              recycledAny = true;
            } else if (slotCenterY > halfSpan) {
              if (!nextSlots) nextSlots = slotsRef.current.map((col) => col.slice());
              const nextItem = swapWithQueue(slot.item, c);
              nextSlots[c][s] = { row: slot.row - SLOTS_PER_COL, item: nextItem };
              recycledAny = true;
            }
          }
        }

        if (recycledAny && nextSlots) {
          slotsRef.current = nextSlots;
          setColumnSlots(nextSlots);
        }
      } else {
        applyTracks();
      }

      rafRef.current = requestAnimationFrame(animate);
    };

    const start = () => {
      if (rafRef.current !== null || !visibleRef.current || document.hidden) return;
      lastTsRef.current = null;
      rafRef.current = requestAnimationFrame(animate);
    };

    applyPlaneTransform(pointerDampedRef.current.x, pointerDampedRef.current.y);
    applyTracks();

    const io = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
        if (entry.isIntersecting) start();
        else stop();
      },
      { rootMargin: '120px 0px' }
    );
    io.observe(container);

    const onVisibilityChange = () => {
      if (document.hidden) stop();
      else start();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    start();

    return () => {
      stop();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [columns, unit, halfSpan, baseVelocities, pauseOnHover, parallax, reduced, applyPlaneTransform, swapWithQueue]);

  const activate = useCallback((id: string, index: number): void => {
    if (activeIdRef.current === id) return;
    activeIdRef.current = id;
    hoveredColRef.current = index;
    setActiveId(id);
  }, []);

  const release = useCallback((): void => {
    activeIdRef.current = null;
    hoveredColRef.current = -1;
    setActiveId(null);
  }, []);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType === 'touch' || parallax <= 0 || reduced) return;
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      pointerRef.current = {
        x: (e.clientX - rect.left) / rect.width - 0.5,
        y: (e.clientY - rect.top) / rect.height - 0.5,
      };
    },
    [parallax, reduced]
  );

  const handlePointerLeaveWall = useCallback((): void => {
    wallHoveredRef.current = false;
    pointerRef.current = { x: 0, y: 0 };
    release();
  }, [release]);

  const cssVars = useMemo<CSSProperties>(
    () =>
      ({
        '--dw-tile-w': `${tileWidth}px`,
        '--dw-tile-h': `${tileHeight}px`,
        '--dw-gap': `${gap}px`,
        '--dw-radius': `${radius}px`,
        '--dw-lift': `${lift}px`,
        '--dw-dim': dim,
        perspective: `${perspective}px`,
        perspectiveOrigin: '50% 50%',
        ...style,
      }) as CSSProperties,
    [tileWidth, tileHeight, gap, radius, lift, dim, perspective, style]
  );

  const tileClass = cx(
    'group/tile absolute left-0 right-0 top-0 block cursor-pointer outline-none',
    'h-[calc(var(--dw-tile-h)+var(--dw-gap))] [transform-style:preserve-3d]'
  );

  const innerClass = cx(
    'pointer-events-none absolute inset-[calc(var(--dw-gap)/2)] block overflow-hidden bg-white',
    'border border-[rgba(17,17,17,0.08)] shadow-[0_6px_18px_rgba(0,0,0,0.05)]',
    'rounded-[var(--dw-radius)] opacity-[var(--dw-dim)] [transform:translateZ(0)]',
    'transition-[transform,opacity,box-shadow,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
    'group-[.is-active]/tile:opacity-100 group-[.is-active]/tile:border-[#047857]/70 group-[.is-active]/tile:[transform:translateZ(var(--dw-lift))]',
    'group-[.is-active]/tile:shadow-[0_22px_48px_-14px_rgba(4,120,87,0.28),0_0_0_1.5px_rgba(4,120,87,0.45)]',
    'group-focus-visible/tile:opacity-100 group-focus-visible/tile:[transform:translateZ(var(--dw-lift))]',
    'group-focus-visible/tile:shadow-[0_22px_48px_-14px_rgba(4,120,87,0.28),0_0_0_2px_#047857]'
  );

  const imgClass = cx(
    'block h-full w-full select-none object-cover',
    grayscale && 'grayscale group-[.is-active]/tile:grayscale-0 group-focus-visible/tile:grayscale-0 transition-[filter] duration-300'
  );

  const fadeStop = Math.round(Math.max(10, Math.min(30, fade * 34)));

  const renderSlot = (slot: SlotData, colIndex: number, slotIndex: number) => {
    const id = `${colIndex}-${slotIndex}`;
    const item = slot.item;
    const inner = (
      <span className={innerClass}>
        <img
          src={item.image}
          alt={item.title ?? ''}
          decoding="async"
          draggable={false}
          className={imgClass}
        />
        {(item.title || item.category) && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-2 bottom-2 rounded-[8px] bg-white/95 border border-[rgba(17,17,17,0.08)] px-2.5 py-1.5 opacity-0 translate-y-1.5 transition-[opacity,transform] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] group-[.is-active]/tile:opacity-100 group-[.is-active]/tile:translate-y-0 group-focus-visible/tile:opacity-100 group-focus-visible/tile:translate-y-0"
          >
            {item.category && (
              <span className="block font-mono text-[9px] text-[#047857] truncate leading-tight">
                {item.category}
              </span>
            )}
            {item.title && (
              <span className="block text-[11px] font-medium text-[#111111] truncate leading-tight mt-0.5">
                {item.title}
              </span>
            )}
          </span>
        )}
      </span>
    );

    const commonProps = {
      className: cx(tileClass, activeId === id && 'is-active'),
      style: { transform: `translate3d(0, ${slot.row * unit}px, 0)` } as CSSProperties,
      'data-tile-id': id,
      'data-col': colIndex,
      onPointerEnter: (e: React.PointerEvent) => {
        if (e.pointerType !== 'touch') activate(id, colIndex);
      },
      onFocus: () => activate(id, colIndex),
      onBlur: release,
      onClick: () => onSelect?.(item),
      onKeyDown: (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect?.(item);
        }
      },
    };

    if (item.href && !onSelect) {
      return (
        <a key={id} href={item.href} target="_blank" rel="noreferrer noopener" {...commonProps}>
          {inner}
        </a>
      );
    }

    return (
      <div key={id} tabIndex={0} role="button" aria-label={item.title ?? 'Graphic artwork'} {...commonProps}>
        {inner}
      </div>
    );
  };

  return (
    <div
      ref={containerRef}
      className={cx('relative h-full w-full overflow-hidden', className)}
      style={cssVars}
      onPointerMove={handlePointerMove}
      onPointerEnter={(e) => {
        if (e.pointerType !== 'touch') wallHoveredRef.current = true;
      }}
      onPointerLeave={handlePointerLeaveWall}
      onContextMenu={(e) => e.preventDefault()}
      role="group"
      aria-label="Drifting wall of graphic design works"
    >
      {/* Zero-height centered 3D plane so every column's vertical origin is strictly y = 0 */}
      <div
        ref={planeRef}
        className="absolute left-1/2 top-1/2 h-0 flex items-start cursor-pointer flex-row [transform-style:preserve-3d] [transform-origin:50%_0%] will-change-transform"
      >
        {columnSlots.map((col, c) => (
          <div
            className="relative w-[calc(var(--dw-tile-w)+var(--dw-gap))] h-0 [transform-style:preserve-3d]"
            key={`col-${c}`}
          >
            <div
              className="relative w-full h-0 [transform-style:preserve-3d] will-change-transform"
              ref={(el) => {
                trackRefs.current[c] = el;
              }}
            >
              {col.map((slot, s) => renderSlot(slot, c, s))}
            </div>
          </div>
        ))}
      </div>

      {/* Lightweight static edge-fade overlays */}
      {fade > 0 && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-20"
            style={{
              height: `${fadeStop}%`,
              background: `linear-gradient(to bottom, ${overlayColor}, transparent)`,
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-20"
            style={{
              height: `${fadeStop}%`,
              background: `linear-gradient(to top, ${overlayColor}, transparent)`,
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-20"
            style={{
              width: `${Math.round(fadeStop * 0.7)}%`,
              background: `linear-gradient(to right, ${overlayColor}, transparent)`,
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-20"
            style={{
              width: `${Math.round(fadeStop * 0.7)}%`,
              background: `linear-gradient(to left, ${overlayColor}, transparent)`,
            }}
          />
        </>
      )}
    </div>
  );
};

export default DriftWall;
