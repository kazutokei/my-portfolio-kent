import React from 'react';
import { 
  MonitorSmartphone, Database, Clapperboard, Wrench, Feather, Bot, Brain, FileText, Kanban, Target, Eye, Clock, MessageCircle 
} from 'lucide-react';


export type ProjectType = 'code' | 'graphic' | 'video';
export type MainCategory = 'projects' | 'certificates' | 'tech_stack';

export interface ProjectMetric {
  value: string;
  label: string;
}

export interface Project {
  id: number | string;
  type: ProjectType;
  title: string;
  category?: string;
  description: string;
  imageUrl: string;
  tags: string[];
  link?: string;
  features?: string[];
  metrics?: ProjectMetric[];
  githubUrl?: string;
  liveUrl?: string;
  liveStatus?: string; 
  youtubeId?: string; 
}

export interface Certificate {
  id: number;
  title: string;
  issuer: string;
  date: string;
  imageUrl: string;
  pdfUrl?: string; 
}

// Explicit, properly capitalized titles and categories for all 81 graphic works
const graphicMetadataMap: Record<string, { title: string; category: string }> = {
  "all-saints-day": { title: "All Saints' Day Tribute", category: "USG · Commemorative" },
  "all-souls-day": { title: "All Souls' Day Commemoration", category: "USG · Commemorative" },
  "btd_3-days": { title: "BTD — 3 Days to Go Countdown", category: "Event Campaign" },
  "btd_collabs": { title: "BTD — Partner Collaborations", category: "Event Campaign" },
  "btd_d-day": { title: "BTD — Event Day Poster", category: "Event Campaign" },
  "ovp-25": { title: "Office of the Vice President — 2025 Identity", category: "USG · Branding" },
  "ovp_fb-cover-25": { title: "Office of the Vice President — 2025 Cover", category: "USG · Branding" },
  "btd_happening-now": { title: "BTD — Happening Now Banner", category: "Event Campaign" },
  "btd_primer": { title: "BTD — Official Event Primer", category: "Event Campaign" },
  "human-rights-day": { title: "International Human Rights Day", category: "USG · Advocacy" },
  "ilead_dp-blast": { title: "iLEAD — Profile Frame Campaign", category: "iLEAD · Social" },
  "ilead_event-primer": { title: "iLEAD — Leadership Event Primer", category: "iLEAD · Editorial" },
  "ilead_venue-map": { title: "iLEAD — Campus Venue Map", category: "iLEAD · Wayfinding" },
  "last-call": { title: "Registration Last Call Notice", category: "USG · Announcement" },
  "ovp-24": { title: "Office of the Vice President — 2024 Identity", category: "USG · Branding" },
  "ovp-change": { title: "OVP — Brand Identity Refresh", category: "USG · Branding" },
  "paugnat_bball": { title: "Paugnat — Basketball Tournament", category: "Paugnat · Sports" },
  "paugnat_bench": { title: "Paugnat — Bench Cheering Competition", category: "Paugnat · Events" },
  "paugnat_botb": { title: "Paugnat — Battle of the Bands", category: "Paugnat · Events" },
  "paugnat_codm": { title: "Paugnat — Call of Duty: Mobile", category: "Paugnat · Esports" },
  "paugnat_dota2": { title: "Paugnat — Dota 2 Tournament", category: "Paugnat · Esports" },
  "paugnat_drag": { title: "Paugnat — Drag Showcase", category: "Paugnat · Events" },
  "paugnat_eeyan": { title: "Paugnat — Guest Performer: Eeyan", category: "Paugnat · Spotlight" },
  "paugnat_esports": { title: "Paugnat — Esports Series Poster", category: "Paugnat · Esports" },
  "paugnat_euhue": { title: "Paugnat — Guest Performer: Euhue", category: "Paugnat · Spotlight" },
  "paugnat_kejo-graphix": { title: "Paugnat — Creative Partner: Kejo Graphix", category: "Paugnat · Partner" },
  "paugnat_lourain": { title: "Paugnat — Guest Performer: Lourain", category: "Paugnat · Spotlight" },
  "paugnat_ml": { title: "Paugnat — Mobile Legends Tournament", category: "Paugnat · Esports" },
  "paugnat_mr": { title: "Paugnat — Mr. USTP Candidate Showcase", category: "Paugnat · Pageant" },
  "paugnat_mr-and-ms_gold": { title: "Paugnat — Mr. & Ms. USTP Gold Edition", category: "Paugnat · Pageant" },
  "paugnat_mr-and-ms_hn": { title: "Paugnat — Mr. & Ms. USTP Happening Now", category: "Paugnat · Pageant" },
  "paugnat_ms": { title: "Paugnat — Ms. USTP Candidate Showcase", category: "Paugnat · Pageant" },
  "paugnat_open-mic": { title: "Paugnat — Open Mic Night", category: "Paugnat · Events" },
  "paugnat_panel": { title: "Paugnat — Judges & Panel Introduction", category: "Paugnat · Spotlight" },
  "paugnat_pre-teaser": { title: "Paugnat — Pre-Teaser Visual", category: "Paugnat · Campaign" },
  "paugnat_safety": { title: "Paugnat — Event Safety Guidelines", category: "Paugnat · Info" },
  "paugnat_singing": { title: "Paugnat — Vocal Solo Competition", category: "Paugnat · Events" },
  "paugnat_teaser": { title: "Paugnat — Official Event Teaser", category: "Paugnat · Campaign" },
  "paugnat_tekken": { title: "Paugnat — Tekken Tournament", category: "Paugnat · Esports" },
  "paugnat_top5": { title: "Paugnat — Top 5 Finalists (Set A)", category: "Paugnat · Pageant" },
  "paugnat_top5-2": { title: "Paugnat — Top 5 Finalists (Set B)", category: "Paugnat · Pageant" },
  "paugnat_valo": { title: "Paugnat — Valorant Tournament", category: "Paugnat · Esports" },
  "rizal-day": { title: "Rizal Day Commemoration", category: "USG · Commemorative" },
  "volunteers-open": { title: "Call for Student Volunteers", category: "USG · Recruitment" },
  "will-you-answer": { title: "Campaign Teaser — Will You Answer?", category: "Campaign · Teaser" },
  "world-kindness-day": { title: "World Kindness Day Feature", category: "USG · Commemorative" },
  "wow_campus-jam": { title: "Week of Welcome — Campus Jam", category: "Week of Welcome" },
  "wow_campus-tour": { title: "Week of Welcome — Campus Tour Guide", category: "Week of Welcome" },
  "wow_drag": { title: "Week of Welcome — Drag Showcase", category: "Week of Welcome" },
  "wow_journey-card": { title: "Week of Welcome — Student Journey Card", category: "Week of Welcome" },
  "wow_list-of-events": { title: "Week of Welcome — Schedule of Events", category: "Week of Welcome" },
  "wow_merchants-map": { title: "Week of Welcome — Merchants & Booths Map", category: "Week of Welcome" },
  "wow_orgs-booth": { title: "Week of Welcome — Organizations Fair", category: "Week of Welcome" },
  "wow_pride-and-spirit": { title: "Week of Welcome — Pride and Spirit", category: "Week of Welcome" },
  "wow_primer": { title: "Week of Welcome — Official Primer", category: "Week of Welcome" },
  "wow_speaker": { title: "Week of Welcome — Keynote Speaker Feature", category: "Week of Welcome" },
  "wow_ustp-map": { title: "Week of Welcome — USTP Campus Map", category: "Week of Welcome" },
  "[HAPPENING NOW] Hello World 2024": { title: "Hello World 2024 — Happening Now", category: "CS3 · Event" },
  "cbl-cs3": { title: "CS3 — Constitution and By-Laws", category: "CS3 · Editorial" },
  "cs3_cover-photo": { title: "CS3 — Official Facebook Cover", category: "CS3 · Branding" },
  "cstem-reveal": { title: "CSTEM — Official Identity Reveal", category: "Branding · Reveal" },
  "cstem-teaser": { title: "CSTEM — Campaign Teaser", category: "Branding · Teaser" },
  "elecom-memo": { title: "ELECOM — Official Election Memorandum", category: "CS3 · ELECOM" },
  "last-day": { title: "Final Day Reminder Graphic", category: "Campaign · Notice" },
  "techtalk-happeningnow": { title: "CS3 Tech Talk — Happening Now", category: "CS3 · Tech Talk" },
  "techtalk-speaker": { title: "CS3 Tech Talk — Guest Speaker Poster", category: "CS3 · Tech Talk" },
  "under-the-cs_primer": { title: "Under the CS — Official Event Primer", category: "CS3 · Event" },
  "voter-turnout": { title: "Student Elections — Voter Turnout Report", category: "CS3 · ELECOM" },
  "ugmad_main-poster": { title: "UGMAD — Main Event Poster", category: "UGMAD · Event" },
  "ugmad_teaser": { title: "UGMAD — Official Teaser", category: "UGMAD · Event" },
  "ovp-change-branding": { title: "OVP — Visual System Guidelines", category: "USG · Branding" },
  "vrkan_what-to-wear": { title: "VRKAN — Event Dress Code Guide", category: "VRKAN · Event" },
  "wow_timeline": { title: "Week of Welcome — Event Timeline", category: "Week of Welcome" },
  "wow_cd": { title: "Week of Welcome — Countdown Poster", category: "Week of Welcome" },
  "unyon_cover-photo": { title: "Unyon Mindanao — Official Cover Photo", category: "Unyon · Branding" },
  "scitc-is-giving": { title: "SCITC — Holiday Giving Campaign", category: "SCITC · Campaign" },
  "lycanfest_cd3": { title: "LycanFest — 3 Days Countdown", category: "LycanFest · Event" },
  "valo_agent-pick": { title: "Valorant Tournament — Agent Selection Overlay", category: "Esports · Broadcast" },
  "usapang-safe_cover": { title: "Usapang Safe — Campaign Cover", category: "Advocacy · Campaign" },
  "usapang-safe_main-poster": { title: "Usapang Safe — Main Event Poster", category: "Advocacy · Campaign" },
  "usapang-safe_cd": { title: "Usapang Safe — Countdown Graphic", category: "Advocacy · Campaign" },
};

const formatTitle = (filename: string) => {
  if (graphicMetadataMap[filename]) {
    return graphicMetadataMap[filename].title;
  }
  return filename
    .replace(/[-_]/g, ' ')
    .replace(/\[|\]/g, '')
    .replace(/\b\w/g, l => l.toUpperCase());
};

const formatCategory = (filename: string) => {
  return graphicMetadataMap[filename]?.category || 'Publicity & Brand Design';
};

// --- DATA ARRAYS ---

export const graphicFiles = [
  "all-saints-day", "all-souls-day", "btd_3-days", "btd_collabs", "btd_d-day",
  "ovp-25", "ovp_fb-cover-25",
  "btd_happening-now", "btd_primer", "human-rights-day",
  "ilead_dp-blast", "ilead_event-primer", "ilead_venue-map", "last-call",
  "ovp-24", "ovp-change", "paugnat_bball", "paugnat_bench", "paugnat_botb",
  "paugnat_codm", "paugnat_dota2",
  "paugnat_drag", "paugnat_eeyan", "paugnat_esports", "paugnat_euhue",
  "paugnat_kejo-graphix", "paugnat_lourain", "paugnat_ml",
  "paugnat_mr", "paugnat_mr-and-ms_gold", "paugnat_mr-and-ms_hn", "paugnat_ms",
  "paugnat_open-mic", "paugnat_panel", "paugnat_pre-teaser",
  "paugnat_safety", "paugnat_singing",
  "paugnat_teaser", "paugnat_tekken", "paugnat_top5", "paugnat_top5-2",
  "paugnat_valo", "rizal-day", "volunteers-open", "will-you-answer",
  "world-kindness-day",
  "wow_campus-jam", "wow_campus-tour", "wow_drag",
  "wow_journey-card",
  "wow_list-of-events", "wow_merchants-map", "wow_orgs-booth",
  "wow_pride-and-spirit", "wow_primer", "wow_speaker",
  "wow_ustp-map", "[HAPPENING NOW] Hello World 2024",
  "cbl-cs3", "cs3_cover-photo", "cstem-reveal", "cstem-teaser", "elecom-memo",
  "last-day", "techtalk-happeningnow", "techtalk-speaker", "under-the-cs_primer",
  "voter-turnout",
  "ugmad_main-poster", "ugmad_teaser", "ovp-change-branding", "vrkan_what-to-wear",
  "wow_timeline", "wow_cd", "unyon_cover-photo", "scitc-is-giving", "lycanfest_cd3",
  "valo_agent-pick", "usapang-safe_cover", "usapang-safe_main-poster", "usapang-safe_cd"
];

export const codeAndVideoProjects: Project[] = [
  {
    id: 1,
    type: 'code',
    category: 'EdTech LMS · Web & Mobile Platform',
    title: 'AdaptiveHub LMS',
    description: 'A localized web and mobile Learning Management System and school software platform engineered for Philippine institutions with DepEd MATATAG & CHED curriculum alignment, AI-assisted learning tools, and offline-resilient workflows.',
    imageUrl: '/adaptivehub_thumbnail.svg',
    tags: ['PHP', 'Blade', 'Laravel', 'Flutter', 'Tailwind CSS', 'PostgreSQL'],
    metrics: [
      { value: 'DepEd', label: 'MATATAG & CHED ready' },
      { value: 'AI', label: 'Adaptive learning tools' },
      { value: 'Mobile', label: 'Web & Flutter apps' },
    ],
    features: [
      'Localized curriculum modules aligned with DepEd MATATAG & CHED standards',
      'Automated gradebook computations and DepEd report generation',
      'AI-assisted practice questions and offline-resilient web & mobile workflows',
    ],
    liveStatus: 'Production Platform',
  },
  {
    id: 2,
    type: 'code',
    category: 'Digital Library System · Web & Mobile',
    title: 'Adaptive Library',
    description: 'A cloud-connected digital library and campus facility platform built as part of the AdaptiveHub EdTech suite. Streamlines high-volume book cataloging, circulation tracking, touchless kiosk check-ins, and student mobile discovery.',
    imageUrl: '/adaptive-library_thumbnail.svg',
    tags: ['Flutter', 'PHP', 'Blade', 'Laravel', 'QR / Biometrics'],
    metrics: [
      { value: '500K+', label: 'Catalog record capacity' },
      { value: 'Mobile', label: 'Flutter companion app' },
      { value: 'QR', label: 'Touchless kiosk check-in' },
    ],
    features: [
      'High-speed digital cataloging and circulation management for school libraries',
      'Touchless QR and biometric kiosk check-in integrated with campus systems',
      'Cross-platform student companion app with catalog search and reservations',
    ],
    liveStatus: 'Production Platform',
  },
  {
    id: 3,
    type: 'code',
    category: 'Web Application · Client System',
    title: 'iREQUEST: Online Credential Request System',
    description: 'A client project developed for the Office of the University Registrar at USTP CDO. It transitions student credential and document requests from a manual process to a streamlined digital system.',
    imageUrl: '/irequest_thumbnail.webp',
    tags: ['React', 'Vite', 'Tailwind CSS', 'Django', 'PostgreSQL', 'Vercel', 'Render'],
    metrics: [
      { value: '04', label: 'Core workflow modules' },
      { value: '07', label: 'Full-stack technologies' },
      { value: 'JWT', label: 'Role-based access' },
    ],
    features: [
      'Secure JWT Authentication & Role-based Access',
      'End-to-End Document Request & Clearance Workflow',
      'Admin Dashboard for Payment & File Verification',
      'Real-time Request Status Tracking & Analytics'
    ],
    githubUrl: 'https://github.com/pendonj14/iRequest.git',
    liveStatus: 'Client Project · USTP CDO',
  },
  {
    id: 4,
    type: 'code',
    category: 'Desktop Application · Client System',
    title: 'LocatR: Student Record Locator System',
    description: 'A desktop application requested by the Office of the University Registrar at USTP CDO as a client project to efficiently manage student records, including ID, name, program, and location.',
    imageUrl: '/locatr_thumbnail.webp',
    tags: ['Python', 'CustomTkinter', 'SQLite', 'QRCode'],
    metrics: [
      { value: '10-Digit', label: 'Strict ID validation' },
      { value: 'QR', label: 'Automated record tags' },
      { value: 'SQLite', label: 'Local fast indexing' },
    ],
    features: [
      'Academic Dashboard for quick record navigation',
      'Automated QR Code generation for student records',
      'Dynamic search & strict 10-digit ID input validation',
      'Fast local SQLite database queries with DPI Awareness'
    ],
    githubUrl: 'https://github.com/wency01x/StudentRecordLocatorSystem.git',
    liveStatus: 'Desktop Client · USTP CDO',
  },
  {
    id: 5,
    type: 'code',
    category: 'Web Application · Live',
    title: 'Name Draw: Gift Exchange Platform',
    description: 'A holiday gift exchange and secret name-drawing web platform built to overcome time and distance constraints among friends, automating randomized fair pairing and anonymous wishlists.',
    imageUrl: '/name-draw_thumbnail.svg',
    tags: ['React', 'JavaScript', 'Tailwind CSS', 'Supabase', 'Vercel'],
    metrics: [
      { value: '100%', label: 'Randomized fair pairing' },
      { value: '05', label: 'Modern web stack tools' },
      { value: 'Live', label: 'Production web platform' },
    ],
    features: [
      'Streamlined group creation and participant invite flows',
      'Automated randomized pairing algorithm with anonymous wishlists',
      'Mobile-responsive UI backed by Supabase and deployed on Vercel',
    ],
    githubUrl: 'https://github.com/kazutokei/christmas-party.git',
    liveUrl: 'https://christmas-party-woad.vercel.app',
    liveStatus: 'Live',
  },
  {
    id: 6,
    type: 'code',
    category: 'Web Application · Productivity',
    title: 'AListō: To-Do List App',
    description: 'A modern and intuitive to-do list web application designed to help users efficiently organize their tasks, track progress, and boost daily productivity.',
    imageUrl: '/alisto_thumbnail.webp',
    tags: ['TypeScript', 'Tailwind CSS', 'PostgreSQL', 'Vercel'],
    metrics: [
      { value: '03', label: 'Smart priority views' },
      { value: 'OAuth', label: 'Google sign-in security' },
      { value: 'SQL', label: 'PostgreSQL persistence' },
    ],
    features: ['Google OAuth & Secure Account Registration', 'Smart Task Filtering (Today, Upcoming, Important)', 'Custom Project Categories & Location Tags'],
    githubUrl: 'https://github.com/B1ns0y/Alisto-main.git',
    liveStatus: 'Web App', 
  },
  {
    id: 7,
    type: 'code',
    category: 'Embedded Robotics · Hardware',
    title: 'Autonomous Vacuum Cleaner Robot',
    description: 'A senior high school research project featuring an autonomous cleaning robot built with Arduino. Engineered with custom circuitry, dual-sensor obstacle detection, and a high-RPM suction system.',
    imageUrl: '/vacuum_thumbnail.webp', 
    tags: ['Arduino', 'C++', 'Robotics', 'Hardware', 'Circuit Design'],
    metrics: [
      { value: '100K', label: 'RPM brushless suction' },
      { value: '02', label: 'Ultrasonic + IR sensors' },
      { value: 'C++', label: 'Autonomous navigation' },
    ],
    features: [
      'Dual-sensor obstacle detection using Ultrasonic (HC-SR04) and IR sensors',
      'High-powered suction system utilizing a 100,000 RPM 3-phase brushless motor',
      'Differential steering and brush control via L298N motor drivers',
      'Custom power distribution with LM2596 buck converters and Li-Po batteries'
    ],
    liveStatus: 'Research Prototype', 
  },
  {
    id: 8,
    type: 'video',
    title: 'Procedures for Disciplinary Actions in Cheating',
    description: 'An informative educational video detailing the procedures and disciplinary actions regarding academic dishonesty.',
    imageUrl: '/section5_thumbnail.webp',
    tags: ['CapCut', 'Video Editing'],
    youtubeId: 'VFzxXJYlf3k'
  },
  {
    id: 9,
    type: 'video',
    title: 'Dialogue as a Way of Life',
    description: 'A cinematic piece exploring the philosophy and practice of dialogue in everyday life.',
    imageUrl: '/dialogue_thumbnail.webp',
    tags: ['Cinematography', 'Premiere Pro', 'Color Grading'],
    youtubeId: 'ynf1EWwnFRY'
  }
];

export const certificatesData: Certificate[] = [
  {
    id: 1,
    title: 'Programming for Intermediate Users Using Python',
    issuer: 'Department of Information and Communications Technology',
    date: 'July 18, 2024',
    imageUrl: '/cert_python-intermediate.webp',
  },
  {
    id: 2,
    title: 'SQL (Basic)',
    issuer: 'HackerRank',
    date: '02 Apr, 2026',
    imageUrl: '/sql_basic-certificate.webp',
  }
];

export const techStackData = [
  {
    title: 'Frontend Development',
    description: 'Building responsive, interactive, and animated user interfaces.',
    icon: MonitorSmartphone,
    items: [
      { name: 'React', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.svg' },
      { name: 'TypeScript', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/typescript/typescript-original.svg' },
      { name: 'JavaScript', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/javascript/javascript-original.svg' },
      { name: 'Flutter', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/flutter/flutter-original.svg' },
      { name: 'Blade', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/laravel/laravel-original.svg' },
      { name: 'Tailwind CSS', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/tailwindcss/tailwindcss-original.svg' },
      { name: 'Vite', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/vitejs/vitejs-original.svg' }, 
      { name: 'HTML5', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/html5/html5-original.svg' },
      { name: 'CSS3', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/css3/css3-original.svg' }
    ]
  },
  {
    title: 'Backend & Database',
    description: 'Developing server-side logic, APIs, and managing data structures.',
    icon: Database,
    items: [
      { name: 'Python', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/python/python-original.svg' },
      { name: 'PHP', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/php/php-original.svg' },
      { name: 'Django', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/django/django-plain.svg' },
      { name: 'PostgreSQL', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/postgresql/postgresql-original.svg' },
      { name: 'Supabase', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/supabase/supabase-original.svg' },
      { name: 'SQLite', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/sqlite/sqlite-original.svg' }
    ]
  },
  {
    title: 'Visual Design & Video',
    description: 'Crafting brand identities, layout designs, and cinematic videos.',
    icon: Clapperboard,
    items: [
      { name: 'Figma', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/figma/figma-original.svg' },
      { name: 'Canva', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/canva/canva-original.svg' },
      { name: 'Photoshop', iconUrl: '/Adobe_Photoshop_CC_icon.svg.png' },
      { name: 'Premiere Pro', iconUrl: '/Adobe_Premiere_Pro_CC_icon.svg.png' },
      { name: 'DaVinci Resolve', iconUrl: '/DaVinci_Resolve_17_logo.svg.png' }, 
      { name: 'CapCut', iconUrl: '/capcut.svg' } 
    ]
  },
  {
    title: 'Tools & Utilities',
    description: 'Version control, UI frameworks, and workflow optimization.',
    icon: Wrench,
    items: [
      { name: 'Git', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/git/git-original.svg' },
      { name: 'GitHub', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/github/github-original.svg' },
      { name: 'Vercel', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/vercel/vercel-original.svg' },
      { name: 'Tkinter', LucideIcon: Feather }, 
      { name: 'CustomTkinter', iconUrl: '/custom-tkinter.svg' },
      { name: 'LaTeX', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/latex/latex-original.svg' },
      { name: 'Framer Motion', iconUrl: '/framer-motion.svg' },
      { name: 'GSAP', iconUrl: '/GSAP_2023.webp' }
    ]
  },
  {
    title: 'AI Tools',
    description: 'Leveraging artificial intelligence for coding, debugging, and productivity.',
    icon: Bot,
    items: [
      { name: 'ChatGPT', iconUrl: 'https://cdn.jsdelivr.net/npm/simple-icons@v13/icons/openai.svg' },
      { name: 'Gemini', iconUrl: 'https://logo-teka.com/wp-content/uploads/2026/02/gemini-icon-logo.svg' },
      { name: 'Claude', iconUrl: '/claude.svg' }
    ]
  },
  {
    title: 'Soft Skills',
    description: 'Core competencies for effective collaboration, planning, and execution.',
    icon: Brain,
    items: [
      { name: 'Document and Research Writing', LucideIcon: FileText },
      { name: 'Project Management', LucideIcon: Kanban },
      { name: 'Strategic Planning', LucideIcon: Target },
      { name: 'Attention to Detail', LucideIcon: Eye },
      { name: 'Time Management', LucideIcon: Clock },
      { name: 'Effective Communication', LucideIcon: MessageCircle }
    ]
  }
];

// Combine everything into the final projects array
export const projectsData: Project[] = [
  ...codeAndVideoProjects,
  ...graphicFiles.map((file, index) => ({
    id: `graphic-${index}`,
    type: 'graphic' as ProjectType,
    title: formatTitle(file),
    category: formatCategory(file),
    description: 'Publicity material and brand identity design.',
    imageUrl: `/${encodeURIComponent(file)}.webp`,
    tags: ['Graphic Design', 'Photoshop'],
    link: '#'
  }))
];
