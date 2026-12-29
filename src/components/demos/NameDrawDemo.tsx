import React, { useCallback, useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Gift } from 'lucide-react';
import { EASE_EDITORIAL } from '../EditorialPrimitives';
import PlayToggle from './PlayToggle';
import { AVATARS } from './nameDrawAvatars';
import { FRIENDS, OCCASIONS, PLAYERS, WISHES, YOU, friendPicks, hasPicked, isDrawn, matches, newRound, pickGift, takenBy, youPick } from './nameDraw';
import type { Occasion, Round } from './nameDraw';
import { useDemo } from './useDemo';

const FIRST_PICK_MS = 1100;
const FRIEND_MS = 850;
const YOUR_PICK_MS = 1400;
const RUSH_MS = 450;
const REVEAL_MS = 5200;
/** Friends who pick before autoplay picks for you */
const FRIENDS_FIRST = 2;

const COLUMNS = 3;
/** How long the gifts gather and open before the name appears */
const UNWRAP_S = 1.25;

/** One simple, still motif per occasion. */
const Backdrop: React.FC<{ occasion: Occasion }> = ({ occasion }) => (
  <div aria-hidden="true" className="absolute inset-0" style={{ background: occasion.sky }}>
    <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" className="h-full w-full" fill="none">
      {occasion.id === 'christmas' && (
        <>
          <circle cx="294" cy="52" r="14" fill="#fbf1d3" />
          <path d="M0 176Q80 146 160 172T320 164V200H0Z" fill="#eef3fb" fillOpacity=".9" />
          <path d="M14 172l11-30 11 30zM290 168l12-34 12 34z" fill="#0a1530" fillOpacity=".55" />
          <g fill="#fff" fillOpacity=".75">
            {[[20, 40], [48, 92], [10, 122], [300, 78], [284, 112], [308, 128], [70, 20], [230, 18]].map(([x, y]) => (
              <circle key={x} cx={x} cy={y} r="1.8" />
            ))}
          </g>
        </>
      )}
      {occasion.id === 'newyear' &&
        // The last two are for phones, where the card hides the rest
        [[34, 52, '#ffd166'], [288, 44, '#f0abfc'], [296, 142, '#ffd166'], [22, 150, '#a5b4fc'], [100, 186, '#f0abfc'], [222, 184, '#ffd166']].map(([x, y, color]) => (
          <g key={x} className={Number(y) > 180 ? 'sm:hidden' : undefined} stroke={color as string} strokeWidth="1.8" strokeLinecap="round" transform={`translate(${x} ${y})`}>
            {[0, 45, 90, 135, 180, 225, 270, 315].map((turn) => (
              <path key={turn} d="M0-7V-17" transform={`rotate(${turn})`} />
            ))}
          </g>
        ))}
      {occasion.id === 'eid' && (
        <>
          <path d="M296 22a17 17 0 1 0 10 28 14 14 0 1 1-10-28z" fill="#f4c05a" />
          {[[24, 44], [44, 26], [300, 0]].map(([x, drop]) => (
            <g key={x} transform={`translate(${x} ${drop ? 0 : 90})`}>
              {drop > 0 && <path d={`M0 0V${drop}`} stroke="#f4c05a" />}
              <path d={`M-6 ${drop + 4}L0 ${drop}l6 4v13l-6 5-6-5z`} fill="#f4c05a" fillOpacity=".9" />
            </g>
          ))}
          <path d="M0 200V172h34q0-20 14-28 14 8 14 28h196q0-24 18-34 18 10 18 34h26v28Z" fill="#04201f" fillOpacity=".6" />
        </>
      )}
      {occasion.id === 'valentine' &&
        [[28, 46, 1.4], [292, 58, 1.8], [18, 140, 0.9], [300, 150, 1.1], [100, 184, 0.9], [220, 188, 0.7]].map(([x, y, size]) => (
          <path key={x} className={y > 180 ? 'sm:hidden' : undefined} transform={`translate(${x} ${y}) scale(${size})`} d="M0 8C-14-2-8-12 0-5 8-12 14-2 0 8Z" fill="#ffc2d1" fillOpacity=".75" />
        ))}
    </svg>
  </div>
);

const NameDrawDemo: React.FC = () => {
  const reducedMotion = Boolean(useReducedMotion());
  const [index, setIndex] = useState(0);
  const [round, setRound] = useState<Round>(() => newRound(0));
  const [message, setMessage] = useState('');

  const start = useCallback((next: number) => {
    setIndex(next % OCCASIONS.length);
    setRound(newRound(next));
    setMessage('');
  }, []);
  const reset = useCallback(() => start(0), [start]);
  const { rootRef, takenOver, autoplaying, visible, running, takeOver, togglePlay } = useDemo(reset);

  const { occasion, picks } = round;
  const youPicked = hasPicked(round, YOU);
  const drawn = isDrawn(round);
  const match = drawn ? FRIENDS[matches(round)[YOU]] : null;

  useEffect(() => {
    if (drawn) {
      if (!running) return;
      const timer = setTimeout(() => start(index + 1), REVEAL_MS);
      return () => clearTimeout(timer);
    }
    // Once a visitor has taken over, the friends wait for them, then finish the round
    if (!(running || (visible && takenOver && youPicked))) return;
    const yourTurn = !youPicked && picks.length === FRIENDS_FIRST;
    const wait = yourTurn ? YOUR_PICK_MS : youPicked ? RUSH_MS : picks.length ? FRIEND_MS : FIRST_PICK_MS;
    const timer = setTimeout(() => setRound(yourTurn ? youPick : friendPicks), wait);
    return () => clearTimeout(timer);
  }, [drawn, running, visible, takenOver, youPicked, picks.length, index, start]);

  const pick = (gift: number) => {
    takeOver();
    const next = pickGift(round, YOU, gift);
    if (next === round) return;
    // From the latest state, in case a friend picked in the same instant
    setRound((current) => pickGift(current, YOU, gift));
    setMessage(`You picked gift ${gift + 1}.`);
  };

  const again = () => {
    takeOver();
    start(index + 1);
    rootRef.current?.focus({ preventScroll: true });
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    const gift = Number(e.key) - 1;
    if (e.key.length === 1 && gift >= 0 && gift < PLAYERS) {
      e.preventDefault();
      pick(gift);
    }
  };

  const ring = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]';

  return (
    <div
      ref={rootRef}
      role="group"
      aria-label="Name Draw demo: pick a gift to see who you give to"
      tabIndex={-1}
      onClick={takeOver}
      onKeyDown={onKeyDown}
      className="relative isolate flex h-full w-full flex-col overflow-hidden rounded-[8px] text-white outline-none select-none"
    >
      <Backdrop occasion={occasion} />

      <div className="relative flex h-11 shrink-0 items-center gap-2 pl-3.5 pr-1.5 text-[12px]" style={{ background: occasion.night }}>
        <Gift className="h-4 w-4 stroke-[1.75]" style={{ color: occasion.gold }} />
        <span className="hidden font-medium sm:inline">Name Draw</span>
        <span className="truncate rounded-[6px] bg-white/10 px-2 py-1 text-[11px]">{occasion.name}</span>
        <span className="ml-auto shrink-0 text-[11px] tabular-nums">
          {picks.length} of {PLAYERS} picked
        </span>
        <PlayToggle
          autoplaying={autoplaying}
          onToggle={togglePlay}
          className="text-white/80 hover:text-white focus-visible:outline-2 focus-visible:outline-white"
        />
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 pt-3">
        <div
          className="relative flex h-full max-h-[270px] w-full max-w-[360px] flex-col rounded-[16px] bg-white p-3 shadow-[0_14px_36px_rgba(5,12,35,0.35)]"
          style={{ color: occasion.ink }}
        >
          {match ? (
            <motion.div
              key={index}
              initial={{ opacity: reducedMotion ? 0 : 1 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.25 }}
              className="relative flex min-h-0 flex-1 flex-col items-center justify-center text-center"
            >
              {/* The gifts gather into one, which opens and makes way for the name */}
              {!reducedMotion &&
                round.picks.map(({ player, gift }) => (
                  <motion.span
                    key={gift}
                    aria-hidden="true"
                    className="absolute inset-0 m-auto h-[42%] w-[31%] rounded-[12px]"
                    style={{ background: player === YOU ? '#166534' : occasion.deep }}
                    initial={{ x: `${((gift % COLUMNS) - 1) * 106}%`, y: `${(Math.floor(gift / COLUMNS) - 0.5) * 106}%`, opacity: 1 }}
                    animate={{ x: 0, y: 0, scale: 0.45, opacity: [1, 1, 0] }}
                    transition={{ duration: 0.4, ease: EASE_EDITORIAL }}
                  />
                ))}
              {!reducedMotion && (
              <motion.svg
                viewBox="0 0 80 80"
                aria-hidden="true"
                className="absolute inset-0 m-auto h-24 w-24 overflow-visible"
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: [0.4, 1.08, 1, 1, 0.9], opacity: [0, 1, 1, 1, 0] }}
                transition={{ duration: 1.1, delay: 0.25, times: [0, 0.25, 0.35, 0.75, 1] }}
              >
                <rect x="12" y="32" width="56" height="38" rx="5" fill={occasion.deep} />
                <rect x="35" y="32" width="10" height="38" fill={occasion.action} />
                <motion.g initial={{ y: 0, rotate: 0 }} animate={{ y: -26, rotate: -14 }} transition={{ duration: 0.4, delay: 0.75, ease: EASE_EDITORIAL }}>
                  <path d="M40 19c-5-12-19-12-17-4 1 5 10 5 17 4zm0 0c5-12 19-12 17-4-1 5-10 5-17 4z" fill={occasion.action} />
                  <rect x="8" y="19" width="64" height="15" rx="4" fill={occasion.night} />
                  <rect x="35" y="19" width="10" height="15" fill={occasion.action} />
                </motion.g>
              </motion.svg>
              )}
              <motion.div
                initial={{ opacity: 0, y: 14, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.45, delay: reducedMotion ? 0 : UNWRAP_S, ease: EASE_EDITORIAL }}
                className="flex w-full flex-col items-center gap-1.5"
              >
                <p className="text-[12px]" style={{ color: occasion.soft }}>
                  Your gift goes to
                </p>
                <img src={AVATARS[match]} alt="" className="h-14 w-14 rounded-full" />
                <p className="text-[22px] font-semibold leading-none tracking-[-0.02em]" style={{ color: occasion.action }}>
                  {match}
                </p>
                <p
                  className="mt-1.5 rounded-[10px] border px-3 py-2 text-[12px] leading-snug"
                  style={{ background: occasion.tint, borderColor: occasion.line }}
                >
                  <span style={{ color: occasion.soft }}>Their wish:</span> {WISHES[match]}
                </p>
              </motion.div>
            </motion.div>
          ) : (
            <>
              <p className="shrink-0 pb-2.5 text-center text-[13px] font-semibold">
                {youPicked ? 'Waiting for the others' : 'Pick any available gift'}
              </p>
              <div className="grid min-h-0 flex-1 grid-cols-3 grid-rows-2 gap-2">
                {round.owners.map((_, gift) => {
                  const player = takenBy(round, gift);
                  const mine = player === YOU;
                  const friend = player !== undefined && !mine ? FRIENDS[player] : null;
                  return (
                    <motion.button
                      key={`${index}-${gift}`}
                      type="button"
                      onClick={() => pick(gift)}
                      aria-disabled={player !== undefined || youPicked}
                      aria-label={
                        mine ? `Gift ${gift + 1}, yours` : friend ? `Gift ${gift + 1}, taken by ${friend}` : `Pick gift ${gift + 1}`
                      }
                      animate={{ scale: mine ? 1.04 : 1 }}
                      transition={{ duration: 0.3, ease: EASE_EDITORIAL }}
                      className={`flex min-h-11 min-w-0 flex-col items-center justify-center gap-1 rounded-[12px] text-white transition-[background-color] duration-200 ${ring} ${
                        player === undefined && !youPicked ? 'cursor-pointer shadow-[0_4px_10px_rgba(5,12,35,0.18)] hover:brightness-90' : 'cursor-default'
                      }`}
                      style={{ background: mine ? '#166534' : friend ? occasion.deep : occasion.action }}
                    >
                      {friend ? (
                        <img src={AVATARS[friend]} alt="" className="h-7 w-7 rounded-full" />
                      ) : (
                        <Gift className="h-5 w-5 stroke-[1.5]" />
                      )}
                      <span className="text-[12px] font-semibold leading-none">{mine ? 'You' : (friend ?? `#${gift + 1}`)}</span>
                    </motion.button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>

      <div className="relative flex h-12 shrink-0 items-center justify-center text-[11px]">
        {drawn && takenOver ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              again();
            }}
            className={`h-11 rounded-[8px] bg-white px-4 text-[13px] font-semibold cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-4`}
            style={{ color: occasion.ink, outlineColor: occasion.action }}
          >
            Draw again
          </button>
        ) : (
          !youPicked && (
            <p aria-hidden="true" className="rounded-full px-3 py-1" style={{ background: occasion.night }}>
              <span className="pointer-coarse:hidden">{takenOver ? 'Click a gift, or press 1 to 6' : 'Click a gift to try it'}</span>
              <span className="hidden pointer-coarse:inline">Tap a gift to try it</span>
            </p>
          )
        )}
      </div>
      <p className="sr-only" aria-live="polite">
        {takenOver && match ? `Your gift goes to ${match}. Their wish: ${WISHES[match]}.` : message}
      </p>
    </div>
  );
};

export default NameDrawDemo;
