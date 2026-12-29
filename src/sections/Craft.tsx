import React, { useRef } from 'react';
import { motionValue, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, MousePointer2, Search } from 'lucide-react';
import { along, easeBack, easeInOut, easeOut, lerp, linear, seg, useScene } from '../components/intro/timeline';
import type { Parts } from '../components/intro/timeline';

const STEPS = ['I research it.', 'I explore ideas.', 'I design it.', 'I build it.', 'Then it’s yours to use.'];

/** Each step lasts 1; the rest is a pause on the finished button. */
const END = 5.4;
const FINISHED = motionValue(END);

/** The stage is 440 x 420 units, scaled to whatever room there is. */
const u = (units: number) => `calc(var(--u) * ${units})`;
const BUTTON = { left: u(82), top: u(170), width: u(276), height: u(80), borderRadius: u(14.5) };
const FACE = 'flex items-center justify-center bg-[#047857] font-medium text-white';

/** What the research asks and finds. The last two decide the button's height and colour. */
const NOTES = [
  { ask: 'Who is it for?', find: 'Someone ready to talk' },
  { ask: 'Can they tap it?', find: 'At least 44px tall' },
  { ask: 'Can they read it?', find: 'Contrast of 4.5:1 or more' },
];
const NOTE_TOP = [52, 160, 268];

/** Rough versions of the button; only one goes on to be designed */
const IDEAS = [
  { text: 'Say hi', top: 62, radius: 40, kept: false },
  { text: 'Get in touch', top: 170, radius: 14.5, kept: true },
  { text: 'Contact', top: 278, radius: 0, kept: false },
];

/** Where the magnifying glass is, step by step */
const GLASS = [
  [0, 470, 40], [0.2, 324, 74], [0.32, 324, 74], [0.44, 324, 182], [0.56, 324, 182], [0.68, 324, 290], [0.82, 324, 290], [0.98, 470, 370],
] as const;

/** Abridged from the button at the top of this page */
const CODE: [text: string, colour: string][][] = [
  [['<a', '#6ee7b7']],
  [['  href', '#c4b5fd'], ['=', '#a3a3a3'], ['"#contact"', '#fcd34d']],
  [['  className', '#c4b5fd'], ['=', '#a3a3a3'], ['"inline-flex h-11 px-5', '#fcd34d']],
  [['    rounded-[8px] bg-[#047857]', '#fcd34d']],
  [['    text-white font-medium"', '#fcd34d']],
  [['>', '#6ee7b7']],
  [['  Get in touch ', '#ffffff'], ['<ArrowRight />', '#6ee7b7']],
  [['</a>', '#6ee7b7']],
];

const draw = (parts: Parts, t: number) => {
  const step = Math.min(4, Math.floor(t));
  STEPS.forEach((_, i) => {
    parts[`step${i}`].style.color = i === step ? '#047857' : i < step ? '#111111' : '#8a8a8a';
  });

  // 1. Research: the glass goes from question to question, and each gets its answer
  const [gx, gy] = along(t, GLASS);
  parts.glass.style.transform = `translate(${u(gx)}, ${u(gy)})`;
  parts.glass.style.opacity = String(seg(t, 0.04, 0.14, linear) * (1 - seg(t, 0.86, 0.96, linear)));
  const away = seg(t, 0.92, 1.12, easeInOut);
  NOTES.forEach((_, i) => {
    const at = 0.2 + i * 0.24;
    const enter = seg(t, i * 0.05, 0.14 + i * 0.05, easeOut);
    const note = parts[`note${i}`];
    note.style.opacity = String(enter * (1 - away));
    note.style.transform = `translateY(${u((1 - enter) * 24 + away * (1 - i) * 90)}) scale(${1 - away * 0.2})`;
    note.style.borderColor = t >= at ? '#047857' : 'rgba(17,17,17,.14)';
    const answer = seg(t, at, at + 0.1, easeOut);
    parts[`find${i}`].style.opacity = String(answer);
    parts[`find${i}`].style.transform = `translateY(${u((1 - answer) * 8)})`;
  });

  // 2. Ideas: three go up, one is kept and grows to full size
  const keep = seg(t, 1.72, 1.92, easeInOut);
  IDEAS.forEach(({ kept }, i) => {
    const enter = seg(t, 1.1 + i * 0.13, 1.26 + i * 0.13, easeBack);
    const idea = parts[`idea${i}`];
    idea.style.transform = `scale(${Math.max(0, enter) * (kept ? lerp(0.82, 1, keep) : 0.82 - keep * 0.12)})`;
    idea.style.opacity = String(Math.min(1, Math.max(0, enter * 2)) * (kept ? 1 - seg(t, 2.36, 2.42, linear) : 1 - keep));
    if (kept) idea.style.borderStyle = keep > 0.5 ? 'solid' : 'dashed';
  });

  // 3. Design: colour floods in, then the measurements
  const fill = seg(t, 2.08, 2.4, easeInOut);
  const notesOut = seg(t, 2.95, 3.1, linear);
  ['size', 'pad', 'round', 'colour', 'font'].forEach((note, i) => {
    const k = seg(t, 2.38 + i * 0.07, 2.52 + i * 0.07, easeOut);
    parts[note].style.opacity = String(k * (1 - notesOut));
    parts[note].setAttribute('transform', `translate(0 ${(1 - k) * 10})`);
  });

  // 4. Build: it opens on the code, line by line, then shuts
  const open = seg(t, 3.05, 3.35, easeInOut) * (1 - seg(t, 4.02, 4.3, easeInOut));
  const wipe = `${(1 - fill) * 100}%`;
  // Whole until it opens, so no seam shows
  parts.upper.style.clipPath = `inset(0 ${wipe} ${open > 0 ? 50 : 0}% 0)`;
  parts.lower.style.clipPath = `inset(50% ${wipe} 0 0)`;
  parts.upper.style.transform = `translateY(${u(open * -106)})`;
  parts.lower.style.transform = `translateY(${u(open * 106)})`;
  parts.code.style.clipPath = `inset(${(1 - open) * 50}% 0 round 12px)`;
  parts.code.style.visibility = open > 0 ? 'visible' : 'hidden';
  CODE.forEach((_, i) => {
    // From the middle out, as the panel opens
    const late = Math.abs(i - 3.5) * 0.05;
    const k = seg(t, 3.06 + late, 3.18 + late, easeOut);
    parts[`code${i}`].style.opacity = String(k);
    parts[`code${i}`].style.transform = `translateX(${(1 - k) * 12}px)`;
  });

  // 5. Use: the finished faces give way to the real link, and a pointer tries it
  const live = t >= 4.32;
  parts.link.style.visibility = live ? 'visible' : 'hidden';
  parts.upper.style.visibility = parts.lower.style.visibility = live ? 'hidden' : 'visible';
  const press = seg(t, 4.66, 4.72, easeOut) * (1 - seg(t, 4.76, 4.88, easeOut));
  parts.press.style.transform = `scale(${1 - press * 0.06})`;
  const ring = seg(t, 4.72, 5, easeOut);
  parts.ring.style.opacity = String(ring > 0 ? (1 - ring) * 0.5 : 0);
  parts.ring.style.transform = `scale(${1 + ring * 0.12}, ${1 + ring * 0.4})`;
  const arrive = seg(t, 4.36, 4.64, easeInOut);
  const leave = seg(t, 4.95, 5.2, easeInOut);
  parts.pointer.style.transform = `translate(${u(lerp(400, 300, arrive) + leave * 70)}, ${u(lerp(390, 222, arrive) + leave * 90)}) scale(${1 - press * 0.15})`;
  parts.pointer.style.opacity = String(seg(t, 4.36, 4.44, linear) * (1 - leave));
};

const Label: React.FC = () => (
  <span className="inline-flex items-center whitespace-nowrap" style={{ gap: u(14), fontSize: u(27) }}>
    Get in touch
    <ArrowRight className="stroke-[1.5] transition-transform duration-150 group-hover:translate-x-0.5" style={{ width: u(29), height: u(29) }} />
  </span>
);

interface CraftProps {
  onNavigate?: (href: string) => void;
}

/** One button goes from research to working link as you scroll. */
const Craft: React.FC<CraftProps> = ({ onNavigate }) => {
  const still = Boolean(useReducedMotion());
  const trackRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ['start 0.35', 'end end'] });
  const clock = useTransform(scrollYProgress, [0, 1], [0, END]);
  const sceneRef = useScene(still ? FINISHED : clock, draw);

  return (
    <section
      id="craft"
      ref={trackRef}
      aria-labelledby="craft-title"
      className={`relative px-6 border-t border-[rgba(17,17,17,0.08)] ${still ? 'py-20' : 'h-[380svh] md:h-[450svh]'}`}
    >
      <div
        ref={sceneRef}
        className={`mx-auto grid max-w-6xl content-center items-center gap-y-4 pt-16 md:grid-cols-2 md:gap-x-10 ${
          still ? '' : 'sticky top-0 h-svh'
        }`}
      >
        <div>
          <h2 id="craft-title" className="mb-2 font-serif text-[22px] italic text-[#047857] md:mb-5 md:text-[26px]">
            How I make things
          </h2>
          <ol className="text-[24px] font-medium leading-[1.3] tracking-[-0.025em] md:text-[34px] lg:text-[46px]">
            {STEPS.map((step, i) => (
              <li key={step} data-part={`step${i}`} className="transition-colors duration-300">
                {step}
              </li>
            ))}
          </ol>
        </div>

        <div className="@container w-full">
          <div
            className="relative mx-auto [--room:325px] [--u:min(100cqw/440,(100svh-var(--room))/420,1.3px)] md:[--room:90px]"
            style={{ width: u(440), height: u(420) }}
          >
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 select-none">
              {NOTES.map(({ ask, find }, i) => (
                <div
                  key={ask}
                  data-part={`note${i}`}
                  className="absolute border bg-white transition-[border-color] duration-200"
                  style={{ left: u(50), top: u(NOTE_TOP[i]), width: u(340), height: u(96), borderRadius: u(12), padding: `${u(15)} ${u(20)}` }}
                >
                  <p className="font-mono leading-[1.4] text-[#737373]" style={{ fontSize: u(16) }}>
                    {ask}
                  </p>
                  <p data-part={`find${i}`} className="font-medium leading-[1.4] tracking-[-0.01em] text-[#111111]" style={{ fontSize: u(22), marginTop: u(6) }}>
                    {find}
                  </p>
                </div>
              ))}
              {IDEAS.map(({ text, top, radius, kept }, i) => (
                <div
                  key={text}
                  data-part={`idea${i}`}
                  className="absolute flex items-center justify-center border-2 border-dashed border-[#71717a] bg-white font-medium text-[#3f3f46]"
                  style={{ ...BUTTON, top: u(top), borderRadius: u(radius), fontSize: u(27) }}
                >
                  {kept ? <Label /> : text}
                </div>
              ))}

              <div data-part="code" className="absolute overflow-hidden bg-[#141416] font-mono" style={{ left: u(20), top: u(110), width: u(400), height: u(200), padding: `${u(12)} ${u(22)}`, fontSize: u(14), lineHeight: u(22) }}>
                {CODE.map((line, i) => (
                  <div key={line[0][0]} data-part={`code${i}`} className="whitespace-pre">
                    {line.map(([text, color]) => (
                      <span key={text} style={{ color }}>
                        {text}
                      </span>
                    ))}
                  </div>
                ))}
              </div>
              <div data-part="upper" className={`absolute ${FACE}`} style={BUTTON}>
                <Label />
              </div>
              <div data-part="lower" className={`absolute ${FACE}`} style={BUTTON}>
                <Label />
              </div>

              {/* The button is shown larger than life, so these are its real sizes in pixels */}
              <svg viewBox="0 0 440 420" className="absolute inset-0 h-full w-full overflow-visible" fill="none">
                <g stroke="#b45309" strokeWidth="1.2" className="font-mono" fontSize="14">
                  <g data-part="size">
                    <path d="M60 170V250M54 170H66M54 250H66" />
                    <text x="46" y="215" textAnchor="end" fill="#b45309" stroke="none">44</text>
                  </g>
                  <g data-part="pad">
                    <path d="M82 272H118M82 266V278M118 266V278" />
                    <text x="100" y="298" textAnchor="middle" fill="#b45309" stroke="none">20</text>
                  </g>
                  <g data-part="round">
                    <path d="M354 174L378 146" />
                    <text x="374" y="136" textAnchor="middle" fill="#b45309" stroke="none">radius 8</text>
                  </g>
                  <g data-part="colour">
                    <path d="M298 250V282" />
                    <rect x="246" y="290" width="14" height="14" rx="3" fill="#047857" stroke="none" />
                    <text x="266" y="302" fill="#b45309" stroke="none">#047857, 5.5:1</text>
                  </g>
                  <g data-part="font">
                    <path d="M160 192V142" />
                    <text x="160" y="132" textAnchor="middle" fill="#b45309" stroke="none">Instrument Sans, 15</text>
                  </g>
                </g>
              </svg>
              <div data-part="ring" className="absolute border-2 border-[#047857]" style={BUTTON} />
            </div>

            <div data-part="press" className="absolute" style={{ left: BUTTON.left, top: BUTTON.top }}>
              <a
                data-part="link"
                href="#contact"
                onClick={(e) => {
                  if (!onNavigate) return;
                  e.preventDefault();
                  onNavigate('#contact');
                }}
                className={`group ${FACE} transition-colors duration-150 hover:bg-[#065F46] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#047857]`}
                style={{ width: BUTTON.width, height: BUTTON.height, borderRadius: BUTTON.borderRadius }}
              >
                <Label />
              </a>
            </div>

            <div aria-hidden="true" className="pointer-events-none absolute left-0 top-0">
              <div data-part="glass" className="absolute left-0 top-0">
                <Search className="fill-white/70 stroke-[#047857] stroke-[2]" style={{ width: u(50), height: u(50) }} />
              </div>
              <div data-part="pointer" className="absolute left-0 top-0 origin-top-left">
                <MousePointer2 className="fill-[#111] stroke-white stroke-[1.5]" style={{ width: u(36), height: u(36) }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Craft;
