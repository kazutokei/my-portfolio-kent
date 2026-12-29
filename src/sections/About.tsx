import React, { useRef, useState } from 'react';
import { motion, useScroll, useTransform, MotionValue } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import CircularGallery from '../components/bits/CircularGallery';
import { certificatesData, milestonesData } from '../data/portfolioData';
import { Reveal, SectionHeader } from '../components/EditorialPrimitives';
import { resolveUrl } from '../lib/utils';

const BIO_PARAGRAPHS = [
  "I'm Kent, a Computer Science student from Cagayan de Oro City. I develop software solutions, and I also do graphic design and video editing.",
  "Research is a big part of how I work and who I am. I like to understand something well before I start making it. In my studies, I focus on artificial intelligence, particularly deep learning for computer vision.",
  "Leadership and serving others were once things I only wanted to try so I could step out of my shell. They are now an integral part of my life.",
  "Outside of tech, I enjoy the performing arts, especially singing and dancing. I have performed in front of crowds and have also tried busking. I like gaming and learning about languages as well.",
];

const GALLERY_ITEMS = milestonesData.map((item) => ({ ...item, image: resolveUrl(item.image) }));

const prefersSavedData = () =>
  typeof navigator !== 'undefined' &&
  Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);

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
    period: '2023 – Present',
    logo: `${import.meta.env.BASE_URL}ustp.webp`,
    current: true,
  },
  {
    degree: 'STEM, Senior High School',
    school: 'Liceo de Cagayan University',
    period: '2021 – 2023',
    logo: `${import.meta.env.BASE_URL}ldcu.webp`,
    current: false,
  },
];

/** The same greeting in each language, with its language code for screen readers. */
const LANGUAGES = [
  { name: 'Bisaya', code: 'ceb', level: 'Native', greeting: 'Nalipay ko nga nagkaila ta.' },
  { name: 'Filipino', code: 'fil', level: 'Fluent', greeting: 'Ikinagagalak kitang makilala.' },
  { name: 'English', code: 'en', level: 'Fluent', greeting: 'Nice to meet you.' },
];

const ORGS = {
  fourH: { name: '4H Club', logo: '4h-logo.webp' },
  usg: { name: 'University Student Government', logo: 'usg_logo.avif' },
  cs3: { name: 'Computer Science Student Society', logo: 'cs3_logo.avif' },
  gdg: { name: 'Google Developer Groups (GDG) on Campus', logo: 'gdgocustp_logo.avif' },
  scitc: { name: 'Student Council of Information Technology and Computing', logo: 'scitc_logo.avif' },
  unyon: { name: 'Unyon Mindanao Office', logo: 'unyon_logo.avif' },
  robogals: { name: 'Robogals, CDO Chapter', logo: 'robogals_logo.avif' },
};

interface Role {
  org: keyof typeof ORGS;
  title: string;
}

/** Every role, by school year, newest first. */
const ROLES_BY_YEAR: { year: string; current?: boolean; roles: Role[] }[] = [
  {
    year: '2026 – Present',
    current: true,
    roles: [{ org: 'fourH', title: 'Layout Artist, Layout & Design Sector, Department of Creatives' }],
  },
  {
    year: '2025 – 2026',
    roles: [
      { org: 'usg', title: 'Deputy Director, Office of the Creatives & Documentation' },
      { org: 'cs3', title: 'Associate Electoral Commissioner' },
      { org: 'gdg', title: 'Member' },
    ],
  },
  {
    year: '2024 – 2025',
    roles: [
      { org: 'cs3', title: 'Vice President - External' },
      { org: 'usg', title: 'Staff, Office of the Vice President' },
      { org: 'unyon', title: 'Creatives and Technical Staff' },
    ],
  },
  {
    year: '2023 – 2024',
    roles: [
      { org: 'cs3', title: 'Graphic Designer, Creatives Team' },
      { org: 'gdg', title: 'CS Ambassador, Technology Department' },
      { org: 'scitc', title: 'Graphic Designer, Department of Communications' },
      { org: 'robogals', title: 'Socials Committee' },
    ],
  },
];

const About: React.FC = () => {
  const bioRef = useRef<HTMLDivElement>(null);
  const [saveData] = useState(prefersSavedData);
  const { scrollYProgress } = useScroll({
    target: bioRef,
    offset: ['start 85%', 'end 58%'],
  });

  return (
    <section id="about" className="relative overflow-x-clip py-20 md:py-28 px-6 border-t border-[rgba(17,17,17,0.08)]">
      <div className="max-w-6xl mx-auto">
        <Reveal>
          <SectionHeader title="About me" />
        </Reveal>

        {/* Scroll-linked editorial bio statement */}
        <div ref={bioRef} className="relative max-w-4xl space-y-6 mb-16 md:mb-20">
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

        {/* Photos beside the story */}
        <div id="moments" className="mb-20 md:mb-24">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 pb-3 border-b border-[rgba(17,17,17,0.08)] mb-6">
            <h3 className="font-mono text-xs text-[#737373]">Moments</h3>
            <span className="font-mono text-[11px] text-[#737373]">
              Drag to explore · Click any photo to expand
            </span>
          </div>
          <div
            onContextMenu={(e) => e.preventDefault()}
            className="relative -mx-6 sm:mx-0 h-[470px] sm:h-[540px] md:h-[600px]"
          >
            <CircularGallery
              items={GALLERY_ITEMS}
              bend={2.0}
              textColor="#111111"
              borderRadius={0.06}
              font='500 20px "Instrument Sans", -apple-system, BlinkMacSystemFont, sans-serif'
              scrollSpeed={2}
              scrollEase={0.06}
              itemSize={0.94}
              itemAspect={1.18}
              gap={0.24}
              wave={0.85}
              fadeEdges={0.18}
              shadow={0.35}
              showTitles={true}
              autoScroll={saveData ? 0 : 0.35}
              openOnClick={true}
            />
          </div>
        </div>

        {/* The same greeting in every language spoken */}
        <Reveal className="mb-16 md:mb-20">
          <h3 className="font-mono text-xs text-[#737373] pb-3 border-b border-[rgba(17,17,17,0.08)] mb-6">
            Languages
          </h3>
          <ul data-greetings className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-8 lg:gap-14">
            {LANGUAGES.map((lang) => (
              <li key={lang.name} className="flex flex-col justify-between gap-3 md:gap-5">
                <p
                  lang={lang.code}
                  className="max-w-[12em] text-[28px] lg:text-[34px] font-medium leading-[1.15] tracking-[-0.025em] text-[#111111] text-balance"
                >
                  {lang.greeting}
                </p>
                <p className="text-[14px] text-[#737373]">
                  <span className="font-medium text-[#047857]">{lang.name}</span> · {lang.level}
                </p>
              </li>
            ))}
          </ul>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-8 lg:gap-14 mb-20">
          <Reveal>
            <h3 className="font-mono text-xs text-[#737373] pb-3 border-b border-[rgba(17,17,17,0.08)]">
              Education
            </h3>
            <div data-list className="divide-y divide-[rgba(17,17,17,0.08)]">
              {EDUCATION.map((item) => (
                <div key={item.degree} className="py-5 flex items-start gap-4">
                  <div className="w-11 h-11 rounded-[10px] bg-white border border-[rgba(17,17,17,0.08)] p-1.5 shrink-0 flex items-center justify-center">
                    <img
                      src={item.logo}
                      alt=""
                      className="w-full h-full object-contain"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                  <div>
                    <h4 className="text-[16px] font-medium text-[#111111] leading-snug">{item.degree}</h4>
                    <p className="text-[14px] text-[#525252] mt-1">{item.school}</p>
                    <p className={`text-[13px] tabular-nums mt-1 ${item.current ? 'text-[#047857]' : 'text-[#737373]'}`}>
                      {item.period}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <h3 className="font-mono text-xs text-[#737373] pb-3 border-b border-[rgba(17,17,17,0.08)]">
              Certifications
            </h3>
            <div data-list className="divide-y divide-[rgba(17,17,17,0.08)]">
              {certificatesData.map((cert) => (
                <a
                  key={cert.id}
                  href={resolveUrl(cert.pdfUrl || cert.imageUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group py-5 flex items-start justify-between gap-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#047857]"
                >
                  <div>
                    <h4 className="text-[16px] font-medium text-[#111111] group-hover:text-[#047857] transition-colors leading-snug">
                      {cert.title}
                    </h4>
                    <p className="text-[14px] text-[#525252] mt-1">{cert.issuer}</p>
                    <p className="text-[13px] text-[#737373] tabular-nums mt-1">{cert.date}</p>
                  </div>
                  <ArrowUpRight className="w-4 h-4 mt-1 shrink-0 stroke-[1.5] text-[#737373] group-hover:text-[#047857] transition-colors" />
                </a>
              ))}
            </div>
          </Reveal>
        </div>

        {/* Leadership, told by school year */}
        <Reveal>
          <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-[rgba(17,17,17,0.08)] font-mono text-xs text-[#737373]">
            <h3>Leadership & affiliations</h3>
            <span>USTP CDO</span>
          </div>
          <div data-years className="divide-y divide-[rgba(17,17,17,0.08)]">
            {ROLES_BY_YEAR.map(({ year, current, roles }) => (
              <div key={year} className="grid grid-cols-1 gap-4 py-6 md:grid-cols-[150px_1fr] md:gap-6 lg:grid-cols-[220px_1fr]">
                <h4
                  className={`text-[17px] font-medium leading-snug tabular-nums md:pt-1.5 ${
                    current ? 'text-[#047857]' : 'text-[#111111]'
                  }`}
                >
                  {year}
                </h4>
                <ul className="space-y-4 md:space-y-3">
                  {roles.map(({ org, title }) => (
                    <li key={org} className="flex items-start gap-4 md:items-center">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-[10px] border border-[rgba(17,17,17,0.08)] bg-white">
                        <img
                          src={`${import.meta.env.BASE_URL}${ORGS[org].logo}`}
                          alt=""
                          draggable={false}
                          onContextMenu={(e) => e.preventDefault()}
                          className="h-full w-full scale-[1.16] select-none object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      </span>
                      <div className="min-w-0 flex-1 md:grid md:grid-cols-[1.25fr_1fr] md:items-center md:gap-6">
                        <p className="text-[15px] font-medium leading-snug text-[#111111]">{title}</p>
                        <p className="mt-0.5 text-[14px] leading-snug text-[#666666] md:mt-0">
                          {ORGS[org].name}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
};

export default About;
