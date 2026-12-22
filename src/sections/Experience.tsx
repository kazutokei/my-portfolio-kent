import React from 'react';
import { MapPin } from 'lucide-react';
import { Reveal, SectionHeader } from '../components/EditorialPrimitives';

interface ExperienceItem {
  role: string;
  organization: string;
  period: string;
  location?: string;
  type: string;
  active?: boolean;
  highlights: string[];
}

const EXPERIENCES: ExperienceItem[] = [
  {
    role: 'Mobile and Web Developer & Quality Assurance Intern',
    organization: "CK Children's Publishing and Printing",
    period: 'June 2026 – July 2026',
    location: 'Cagayan de Oro City',
    type: 'Internship',
    active: false,
    highlights: [
      'Collaborated with the engineering team and fellow interns on a learning management system (targeted code updates and fixes) and helped establish the initial codebase foundation for a digital library web platform.',
      'Conducted functional, smoke, manual, and cross-platform UI/UX quality assurance testing to identify, document, and report bugs prior to feature releases.',
    ],
  },
  {
    role: 'Project Manager & Frontend Developer',
    organization: 'Office of the University Registrar – USTP CDO',
    period: '2025',
    location: 'Cagayan de Oro City',
    type: 'Contract',
    active: false,
    highlights: [
      'Served as project manager for system development initiatives while contributing as a frontend developer to modernize operations.',
    ],
  },
  {
    role: 'Graphic Designer and Video Editor',
    organization: 'Independent',
    period: '2023 – Present',
    type: 'Freelance',
    active: true,
    highlights: [
      'Accepts commissioned projects and freelance work for diverse requirements, managing visual branding and various creative works.',
    ],
  },
];

const Experience: React.FC = () => {
  return (
    <section
      id="experience"
      className="relative py-20 md:py-28 px-6 border-t border-[rgba(17,17,17,0.08)]"
    >
      <div className="max-w-6xl mx-auto">
        <Reveal>
          <SectionHeader
            index="02"
            subtitle="Career & roles"
            title="Experience"
          />
        </Reveal>

        <div className="divide-y divide-[rgba(17,17,17,0.08)] border-b border-[rgba(17,17,17,0.08)]">
          {EXPERIENCES.map((item, idx) => (
            <Reveal key={`${item.role}-${item.period}`} delay={idx * 0.05}>
              <article className="py-8 md:py-10 first:pt-2 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-10 items-start">
                {/* Left column — Date, location, and type */}
                <div className="lg:col-span-4 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-[#111111] tabular-nums">
                      {item.period}
                    </span>
                    <span className="font-mono text-[11px] px-2 py-0.5 rounded-[5px] bg-[#F4F4F5] text-[#525252]">
                      {item.type}
                    </span>
                    {item.active && (
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] px-2 py-0.5 rounded-[5px] bg-[#ECFDF5] text-[#047857]">
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-[#047857]"
                          aria-hidden="true"
                        />
                        Active
                      </span>
                    )}
                  </div>

                  {item.location && (
                    <p className="inline-flex items-center gap-1.5 text-[13px] text-[#737373]">
                      <MapPin className="w-3.5 h-3.5 stroke-[1.5] text-[#737373] shrink-0" />
                      <span>{item.location}</span>
                    </p>
                  )}
                </div>

                {/* Right column — Role, org, and highlights */}
                <div className="lg:col-span-8 space-y-4">
                  <div>
                    <h3 className="text-xl sm:text-2xl font-medium text-[#111111] tracking-[-0.015em] leading-snug">
                      {item.role}
                    </h3>
                    <p className="text-[15px] text-[#047857] font-medium mt-1">
                      {item.organization}
                    </p>
                  </div>

                  <ul className="space-y-2.5">
                    {item.highlights.map((point, pIdx) => (
                      <li
                        key={pIdx}
                        className="flex items-start gap-3 text-[15px] text-[#525252] leading-relaxed"
                      >
                        <span
                          aria-hidden="true"
                          className="w-1.5 h-1.5 rounded-full bg-[#047857]/70 shrink-0 mt-2.5"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Experience;
