import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { ArrowUpRight, ChevronRight } from 'lucide-react';
import { Reveal, SectionHeader } from '../components/EditorialPrimitives';

interface Job {
  role: string;
  organization: string;
  period: string;
  location?: string;
  type: string;
  /** Where its clip sits on the timeline, in years. No end means it is still going. */
  from: number;
  to?: number;
  /** Where the playhead stops for it. */
  at: number;
  points: string[];
  /** Projects in the Work section that came out of it. */
  made?: { name: string; href: string }[];
}

const JOBS: Job[] = [
  {
    role: 'Mobile and Web Developer & Quality Assurance Intern',
    organization: "CK Children's Publishing and Printing",
    period: 'June 2026 – July 2026',
    location: 'Cagayan de Oro City',
    type: 'Internship',
    from: 2026 + 5 / 12,
    to: 2026 + 7 / 12,
    at: 2026.5,
    points: [
      'Fixed and updated a learning management system with the engineering team, and helped start the codebase for a digital library.',
      'Tested features across devices and reported bugs before each release.',
    ],
  },
  {
    role: 'Project Manager & Frontend Developer',
    organization: 'Office of the University Registrar, USTP CDO',
    period: '2025',
    location: 'Cagayan de Oro City',
    type: 'Contract',
    from: 2025,
    to: 2026,
    at: 2025.86,
    points: ['Managed the projects, worked on the frontend and helped with the backend.'],
    made: [
      { name: 'iREQUEST', href: '#project-irequest' },
      { name: 'LocatR', href: '#project-locatr' },
    ],
  },
  {
    role: 'Graphic Designer and Video Editor',
    organization: 'Independent',
    period: '2023 – Present',
    type: 'Freelance',
    from: 2023,
    at: 2023.5,
    points: ['Takes on commissioned work in branding, graphics and video.'],
  },
];

const today = new Date();
const NOW = today.getFullYear() + today.getMonth() / 12 + today.getDate() / 365;
const FIRST_YEAR = 2023;
const YEARS = Array.from({ length: Math.floor(NOW) - FIRST_YEAR + 1 }, (_, i) => FIRST_YEAR + i);
const place = (year: number) => ((year - FIRST_YEAR) / YEARS.length) * 100;

/** How far below the timeline a job has to reach to become the current one. */
const READING_LINE = 130;

interface ExperienceProps {
  onNavigate?: (href: string) => void;
}

const Experience: React.FC<ExperienceProps> = ({ onNavigate }) => {
  const still = useReducedMotion();
  const [current, setCurrent] = useState(0);
  const stripRef = useRef<HTMLDivElement>(null);
  const jobRefs = useRef<(HTMLElement | null)[]>([]);

  // The playhead goes to the job being read
  useEffect(() => {
    if (still) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const strip = stripRef.current;
      if (!strip) return;
      const line = strip.getBoundingClientRect().bottom + READING_LINE;
      const past = jobRefs.current.filter((job) => job && job.getBoundingClientRect().top <= line);
      setCurrent(Math.max(0, past.length - 1));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [still]);

  const follow = (e: React.MouseEvent, href: string) => {
    if (!onNavigate) return;
    e.preventDefault();
    onNavigate(href);
  };

  return (
    <section
      id="experience"
      className="relative py-20 md:py-28 px-6 border-t border-[rgba(17,17,17,0.08)]"
    >
      <div className="max-w-6xl mx-auto">
        <Reveal>
          <SectionHeader title="Experience" flush />
        </Reveal>

        <div>
          {/* The timeline: each job is a clip, like in a video editor */}
          <div
            ref={stripRef}
            className="tall:sticky top-0 z-10 bg-[#FAFAFA] pt-[84px] motion-reduce:static"
          >
            <div className="relative overflow-x-clip border-b border-[rgba(17,17,17,0.08)] pb-3">
              <div aria-hidden="true" className="flex font-mono text-[11px] text-[#666666] tabular-nums">
                {YEARS.map((year) => (
                  <span key={year} className="flex-1 border-l border-[rgba(17,17,17,0.16)] pb-2 pl-1.5 leading-none">
                    {year}
                  </span>
                ))}
              </div>

              {[...JOBS.keys()].reverse().map((i) => {
                const { type, role, from, to } = JOBS[i];
                const end = to ?? NOW;
                const lit = still || i === current;
                // Too short to hold its own name
                const short = end - from < 0.5;
                return (
                  <div key={role} className="relative h-7 border-t border-[rgba(17,17,17,0.06)] sm:h-11">
                    <a
                      href={`#job-${i}`}
                      onClick={(e) => follow(e, `#job-${i}`)}
                      aria-label={`${type}: ${role}`}
                      className="group absolute inset-y-0 flex items-center max-sm:pointer-events-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#047857]"
                      style={{ left: `${place(from)}%`, width: `${place(end) - place(from)}%` }}
                    >
                      {short && (
                        <span
                          className={`absolute inset-y-1 right-full z-10 mr-1 flex items-center bg-[#FAFAFA] px-1 text-[11px] font-medium transition-colors duration-300 sm:text-[13px] ${
                            lit ? 'text-[#047857]' : 'text-[#525252] group-hover:text-[#047857]'
                          }`}
                        >
                          {type}
                        </span>
                      )}
                      <span
                        className={`flex h-5 w-full items-center justify-between overflow-hidden rounded-[5px] border px-2 text-[11px] font-medium transition-colors duration-300 sm:h-8 sm:rounded-[7px] sm:px-3 sm:text-[13px] ${
                          lit
                            ? 'border-[#047857] bg-[#047857] text-white'
                            : 'border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46] group-hover:border-[#047857]'
                        }`}
                      >
                        {!short && type}
                        {to === undefined && <ChevronRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />}
                      </span>
                    </a>
                  </div>
                );
              })}

              {!still && (
                <div
                  aria-hidden="true"
                  data-playhead
                  className="pointer-events-none absolute inset-x-0 bottom-0 top-3.5 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{ transform: `translateX(${place(JOBS[current].at)}%)` }}
                >
                  <span className="absolute -left-px top-1 bottom-0 w-0.5 bg-[#111111]" />
                  <span
                    className="absolute -left-[6px] top-0 h-2.5 w-3 bg-[#111111]"
                    style={{ clipPath: 'polygon(0 0, 100% 0, 100% 45%, 50% 100%, 0 45%)' }}
                  />
                </div>
              )}
            </div>
          </div>

          {JOBS.map((job, i) => (
            <article
              key={job.role}
              id={`job-${i}`}
              ref={(el) => {
                jobRefs.current[i] = el;
              }}
              className="relative border-b border-[rgba(17,17,17,0.08)] py-9 md:py-11"
            >
              {!still && (
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-px h-0.5 origin-left bg-[#047857] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    i === current ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              )}
              <div className="flex flex-col gap-x-10 gap-y-2 md:flex-row md:items-baseline md:justify-between">
                <h3 className="text-xl font-medium leading-snug tracking-[-0.015em] text-[#111111] sm:text-2xl">
                  {job.role}
                </h3>
                <p className="shrink-0 font-mono text-xs text-[#111111] tabular-nums">{job.period}</p>
              </div>
              <div className="mt-1 flex flex-col gap-x-10 gap-y-1 md:flex-row md:items-baseline md:justify-between">
                <p className="text-[15px] font-medium text-[#047857]">{job.organization}</p>
                <p className="shrink-0 text-[13px] text-[#666666]">
                  {[job.type, job.location].filter(Boolean).join(', ')}
                </p>
              </div>
              <div className="mt-4 max-w-3xl space-y-2 text-[15px] leading-relaxed text-[#525252] md:text-base">
                {job.points.map((point) => (
                  <p key={point}>{point}</p>
                ))}
              </div>
              {job.made && (
                <div className="mt-3 flex flex-wrap items-center gap-x-5 text-[15px]">
                  <span className="text-[#525252]">Made there:</span>
                  {job.made.map(({ name, href }) => (
                    <a
                      key={name}
                      href={href}
                      onClick={(e) => follow(e, href)}
                      className="group inline-flex min-h-11 items-center gap-1 font-medium text-[#111111] transition-colors hover:text-[#047857] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#047857]"
                    >
                      <span className="underline decoration-[#047857]/40 underline-offset-4 group-hover:decoration-[#047857]">
                        {name}
                      </span>
                      <ArrowUpRight aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                    </a>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Experience;
