import React, { useRef } from 'react';
import { motion, useScroll, useTransform, MotionValue } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { certificatesData } from '../data/portfolioData';
import { Reveal, SectionHeader } from '../components/EditorialPrimitives';

const BIO_PARAGRAPHS = [
  'I am Kent, a Computer Science undergraduate and aspiring Full-Stack Developer from Cagayan de Oro. With a background in graphic design and organizational branding, I build real-world software that pairs dependable backend logic with clear, responsive interfaces.',
  'My current academic focus centers on artificial intelligence, particularly deep learning and machine learning within computer vision.',
  'Beyond code, my design background helps me approach problems with both visual clarity and practical restraint—balancing deadlines, scope, and resources without sacrificing craft.',
];

const ALL_WORDS = BIO_PARAGRAPHS.flatMap((para, paraIndex) =>
  para.split(' ').map((word) => ({ word, paraIndex }))
);
const TOTAL_WORDS = ALL_WORDS.length;

const PARA_RANGES = BIO_PARAGRAPHS.map((para, pIdx) => {
  const start = ALL_WORDS.findIndex((w) => w.paraIndex === pIdx);
  const count = para.split(' ').length;
  return { start, count };
});

function ScrollWord({
  word,
  index,
  total,
  progress,
}: {
  word: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const start = index / total;
  const end = Math.min((index + 1) / total, 1);
  const opacity = useTransform(progress, [start, end], [0.22, 1]);

  return (
    <motion.span style={{ opacity }} className="inline-block">
      {word}
    </motion.span>
  );
}

const EDUCATION = [
  {
    degree: 'Bachelor of Science in Computer Science',
    school: 'University of Science and Technology of Southern Philippines',
    meta: 'Tertiary · Cagayan de Oro Campus',
    period: '2023 – Present',
    logo: `${import.meta.env.BASE_URL}ustp.webp`,
    current: true,
  },
  {
    degree: 'Science, Technology, Engineering, and Mathematics',
    school: 'Liceo de Cagayan University',
    meta: 'Senior High School · Main Campus',
    period: '2021 – 2023',
    logo: `${import.meta.env.BASE_URL}ldcu.webp`,
    current: false,
  },
];

const LANGUAGES = [
  { name: 'English', level: 'Fluent' },
  { name: 'Filipino', level: 'Fluent' },
  { name: 'Cebuano', level: 'Native' },
  { name: 'Japanese', level: 'Learning' },
];

const AFFILIATIONS = [
  {
    org: '4H Club',
    chapter: 'USTP CDO',
    logo: `${import.meta.env.BASE_URL}4h-logo.webp`,
    fallbackLabel: '4H',
    roles: [
      {
        title: 'Layout Artist, Layout & Design Sector, Department of Creatives',
        date: 'July 2026 – Present',
        active: true,
      },
    ],
  },
  {
    org: 'University Student Government',
    chapter: 'USTP CDO',
    logo: `${import.meta.env.BASE_URL}usg_logo.avif`,
    roles: [
      {
        title: 'Deputy Director, Office of the Creatives & Documentation',
        date: 'July 2025 – July 2026',
        active: false,
      },
      {
        title: 'Staff, Office of the Vice President',
        date: 'July 2024 – July 2025',
        active: false,
      },
    ],
  },
  {
    org: 'Computer Science Student Society',
    chapter: 'USTP CDO',
    logo: `${import.meta.env.BASE_URL}cs3_logo.avif`,
    roles: [
      {
        title: 'Associate Electoral Commissioner',
        date: 'July 2025 – July 2026',
        active: false,
      },
      {
        title: 'Vice President - External',
        date: 'July 2024 – July 2025',
        active: false,
      },
      {
        title: 'Graphic Designer, Creatives Team',
        date: 'July 2023 – July 2024',
        active: false,
      },
    ],
  },
  {
    org: 'Google Developer Groups (GDG) on Campus',
    chapter: 'USTP CDO',
    logo: `${import.meta.env.BASE_URL}gdgocustp_logo.avif`,
    roles: [
      {
        title: 'Member',
        date: 'July 2025 – July 2026',
        active: false,
      },
      {
        title: 'CS Ambassador, Technology Department',
        date: 'Aug 2023 – July 2024',
        active: false,
      },
    ],
  },
  {
    org: 'Student Council of IT and Computing',
    chapter: 'USTP CDO',
    logo: `${import.meta.env.BASE_URL}scitc_logo.avif`,
    roles: [
      {
        title: 'Graphic Designer, Department of Communications',
        date: 'Aug 2023 – July 2024',
        active: false,
      },
    ],
  },
  {
    org: 'Unyon Mindanao Office',
    chapter: 'USTP CDO Chapter',
    logo: `${import.meta.env.BASE_URL}unyon_logo.avif`,
    roles: [
      {
        title: 'Creatives and Technical Staff',
        date: 'Jan 2025 – July 2025',
        active: false,
      },
    ],
  },
  {
    org: 'Robogals',
    chapter: 'CDO Chapter',
    logo: `${import.meta.env.BASE_URL}robogals_logo.avif`,
    roles: [
      {
        title: 'Socials Committee',
        date: 'July 2023 – July 2024',
        active: false,
      },
    ],
  },
];

const resolveUrl = (url?: string) => {
  if (!url) return '';
  return url.startsWith('/') ? `${import.meta.env.BASE_URL}${url.slice(1)}` : url;
};

const About: React.FC = () => {
  const bioRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: bioRef,
    offset: ['start 85%', 'end 58%'],
  });

  return (
    <section id="about" className="relative py-20 md:py-28 px-6 border-t border-[rgba(17,17,17,0.08)]">
      <div className="max-w-6xl mx-auto">
        <Reveal>
          <SectionHeader index="03" subtitle="Background" title="About me" />
        </Reveal>

        {/* Scroll-linked editorial bio statement */}
        <div ref={bioRef} className="relative max-w-4xl space-y-6 mb-20 md:mb-24">
          {BIO_PARAGRAPHS.map((_, pIdx) => {
            const { start, count } = PARA_RANGES[pIdx];
            return (
              <p
                key={pIdx}
                className="text-xl sm:text-2xl md:text-[26px] font-normal text-[#111111] leading-[1.5] tracking-[-0.015em]"
              >
                {ALL_WORDS.slice(start, start + count).map(({ word }, localIdx) => {
                  const globalIdx = start + localIdx;
                  return (
                    <React.Fragment key={globalIdx}>
                      <ScrollWord
                        word={word}
                        index={globalIdx}
                        total={TOTAL_WORDS}
                        progress={scrollYProgress}
                      />
                      {localIdx < count - 1 && <span aria-hidden="true"> </span>}
                    </React.Fragment>
                  );
                })}
              </p>
            );
          })}
        </div>

        {/* Two-column Swiss editorial split: Education | Certifications & Languages */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 mb-20">
          {/* Left: Education */}
          <Reveal className="lg:col-span-7">
            <h3 className="font-mono text-xs text-[#737373] pb-3 border-b border-[rgba(17,17,17,0.08)] mb-6">
              Education
            </h3>
            <div className="divide-y divide-[rgba(17,17,17,0.08)]">
              {EDUCATION.map((item) => (
                <div key={item.degree} className="py-6 first:pt-0 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 rounded-[10px] bg-white border border-[rgba(17,17,17,0.08)] p-1.5 shrink-0 flex items-center justify-center">
                      <img
                        src={item.logo}
                        alt={item.school}
                        className="w-full h-full object-contain"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    </div>
                    <div>
                      <h4 className="text-[16px] font-medium text-[#111111] leading-snug">
                        {item.degree}
                      </h4>
                      <p className="text-[14px] text-[#525252] mt-1">{item.school}</p>
                      <p className="text-[12px] text-[#737373] mt-1">{item.meta}</p>
                    </div>
                  </div>
                  <span
                    className={`font-mono text-xs tabular-nums shrink-0 self-start px-2.5 py-1 rounded-[6px] ${
                      item.current
                        ? 'bg-[#ECFDF5] text-[#047857]'
                        : 'bg-[#F4F4F5] text-[#525252]'
                    }`}
                  >
                    {item.period}
                  </span>
                </div>
              ))}
            </div>
          </Reveal>

          {/* Right: Certifications & Languages */}
          <Reveal delay={0.08} className="lg:col-span-5 space-y-10">
            <div>
              <h3 className="font-mono text-xs text-[#737373] pb-3 border-b border-[rgba(17,17,17,0.08)] mb-4">
                Certifications
              </h3>
              <div className="divide-y divide-[rgba(17,17,17,0.08)]">
                {certificatesData.map((cert) => (
                  <a
                    key={cert.id}
                    href={resolveUrl(cert.pdfUrl || cert.imageUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group py-4 first:pt-2 flex items-start justify-between gap-4 transition-colors"
                  >
                    <div>
                      <h4 className="text-[15px] font-medium text-[#111111] group-hover:text-[#047857] transition-colors leading-snug">
                        {cert.title}
                      </h4>
                      <p className="text-[13px] text-[#737373] mt-1">{cert.issuer}</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
                      <span className="font-mono text-xs text-[#737373] tabular-nums">
                        {cert.date}
                      </span>
                      <ArrowUpRight className="w-3.5 h-3.5 stroke-[1.5] text-[#737373] group-hover:text-[#047857] transition-colors" />
                    </div>
                  </a>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-mono text-xs text-[#737373] pb-3 border-b border-[rgba(17,17,17,0.08)] mb-2">
                Languages
              </h3>
              <div className="divide-y divide-[rgba(17,17,17,0.08)]">
                {LANGUAGES.map((lang) => (
                  <div
                    key={lang.name}
                    className="py-3 flex items-center justify-between text-[14px]"
                  >
                    <span className="font-medium text-[#111111]">{lang.name}</span>
                    <span className="font-mono text-xs text-[#737373]">{lang.level}</span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>

        {/* Leadership & Affiliations — Clean Swiss grid */}
        <Reveal>
          <div>
            <h3 className="font-mono text-xs text-[#737373] pb-3 border-b border-[rgba(17,17,17,0.08)] mb-6">
              Leadership & affiliations
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {AFFILIATIONS.map((org) => (
                <div
                  key={org.org}
                  className="bg-white border border-[rgba(17,17,17,0.08)] rounded-[12px] p-5 flex flex-col"
                >
                  <div className="flex items-center gap-3.5 pb-4 mb-4 border-b border-[rgba(17,17,17,0.06)]">
                    <div
                      onContextMenu={(e) => e.preventDefault()}
                      className="relative w-11 h-11 rounded-[10px] bg-[#FAFAFA] border border-[rgba(17,17,17,0.08)] shrink-0 flex items-center justify-center overflow-hidden select-none"
                    >
                      {'fallbackLabel' in org && org.fallbackLabel && (
                        <span className="font-mono text-xs font-medium text-[#047857]">
                          {org.fallbackLabel}
                        </span>
                      )}
                      <img
                        src={org.logo}
                        alt={org.org}
                        draggable={false}
                        className="pointer-events-none absolute inset-0 w-full h-full object-cover scale-[1.16]"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-[14px] font-medium text-[#111111] leading-snug">
                        {org.org}
                      </h4>
                      <p className="font-mono text-[11px] text-[#737373]">{org.chapter}</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {org.roles.map((role) => (
                      <div key={`${role.title}-${role.date}`} className="flex flex-col gap-0.5">
                        <span
                          className={`text-[13px] font-medium leading-snug ${
                            role.active ? 'text-[#047857]' : 'text-[#111111]'
                          }`}
                        >
                          {role.title}
                        </span>
                        <span className="font-mono text-[11px] text-[#737373] tabular-nums">
                          {role.date}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};

export default About;
