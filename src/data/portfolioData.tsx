import { 
  Code2, MonitorSmartphone, Database, Clapperboard, Wrench, Feather, Bot, Brain, FileText, Kanban, Target, Eye, Clock, MessageCircle, Github, Facebook, Instagram, Award 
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
  thumbnailUrl?: string;
  wideBanner?: boolean;
  vertical?: boolean;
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

export interface MilestoneItem {
  image: string;
  text: string;
  description: string;
  alt?: string;
  aspect?: number;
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
  "[HAPPENING NOW] Hello World 2024": { title: "Hello World 2024 — Happening Now", category: "CS³ · Event" },
  "cbl-cs3": { title: "CS³ — Constitution and By-Laws", category: "CS³ · Editorial" },
  "cs3_cover-photo": { title: "CS³ — Official Facebook Cover", category: "CS³ · Branding" },
  "cstem-reveal": { title: "CSTEM — Official Identity Reveal", category: "Branding · Reveal" },
  "cstem-teaser": { title: "CSTEM — Campaign Teaser", category: "Branding · Teaser" },
  "elecom-memo": { title: "ELECOM — Official Election Memorandum", category: "CS³ · ELECOM" },
  "last-day": { title: "Final Day Reminder Graphic", category: "Campaign · Notice" },
  "techtalk-happeningnow": { title: "CS³ Tech Talk — Happening Now", category: "CS³ · Tech Talk" },
  "techtalk-speaker": { title: "CS³ Tech Talk — Guest Speaker Poster", category: "CS³ · Tech Talk" },
  "under-the-cs_primer": { title: "Under the CS — Official Event Primer", category: "CS³ · Event" },
  "voter-turnout": { title: "Student Elections — Voter Turnout Report", category: "CS³ · ELECOM" },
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
    category: 'Desktop Application · Windows',
    title: 'Sift: Local File Triage & Cleanup',
    description: 'A fast, local-first Windows desktop app for sorting messy folders. Preview files, detect exact duplicates, run smart rules, and rapidly triage items one by one with keyboard shortcuts—all completely offline.',
    imageUrl: '/sift_thumbnail.webp',
    wideBanner: true,
    tags: ['Tauri v2', 'Rust', 'React', 'TypeScript', 'Tailwind CSS', 'Vite'],
    metrics: [
      { value: '100%', label: 'Local & offline-first' },
      { value: '1–9', label: 'Pinned triage hotkeys' },
      { value: 'Undo', label: 'Session move & rename' },
    ],
    features: [
      'Quick Sweep views for exact duplicates, large files, old files, and manual smart rules',
      'Rapid Triage queue with live file previews and 1–9 pinned destination folder hotkeys',
      'Session-wide Ctrl+Z undo, Recycle Bin safety, and zero background folder watching',
    ],
    githubUrl: 'https://github.com/kazutokei/sift.git',
    liveStatus: 'Desktop App · Windows x64',
  },
  {
    id: 3,
    type: 'code',
    category: 'Web Application · Client System',
    title: 'iREQUEST: Online Credential Request System',
    description: 'A client project developed for the Office of the University Registrar at USTP CDO. It transitions student credential and document requests from a manual process to a streamlined digital system.',
    imageUrl: '/irequest_thumbnail.webp',
    wideBanner: true,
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
    wideBanner: true,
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
    description: 'A real-time web app for drawing names at any occasion—from Secret Santa and Eid to New Year’s Eve and office parties. Guests join with a 6-letter room code or invite link, pick gifts asynchronously or in live turns, and share secret wishlists without needing an account.',
    imageUrl: '/name-draw_thumbnail.webp',
    wideBanner: true,
    tags: ['React', 'JavaScript', 'CSS3', 'Supabase', 'Vercel'],
    metrics: [
      { value: '06', label: 'Occasion themes' },
      { value: '02', label: 'Async & live turn modes' },
      { value: 'Live', label: 'No-signup realtime rooms' },
    ],
    features: [
      'Dynamic occasion themes (Christmas, Eid, New Year, Valentine’s, or custom) with instant room codes',
      'Flexible Pick Anytime (async) and Live Turns modes powered by Supabase Realtime',
      'Zero-signup guest profiles, secret wishlists, and deadlock-free gift grid pairing',
    ],
    githubUrl: 'https://github.com/kazutokei/name-draw.git',
    liveUrl: 'https://name-draw-app.vercel.app',
    liveStatus: 'Live',
  },
  {
    id: 6,
    type: 'code',
    category: 'Web Application · Live',
    title: 'AListō: To-Do List App',
    description: 'A lightweight, responsive personal task manager built for students and young professionals to capture daily tasks, set deadlines and priorities, and organize projects across List and Board layouts on desktop and mobile.',
    imageUrl: '/alisto_thumbnail.webp',
    wideBanner: true,
    tags: ['React', 'TypeScript', 'Tailwind CSS', 'Django', 'PostgreSQL', 'Render'],
    metrics: [
      { value: '05', label: 'Smart task views' },
      { value: 'JWT', label: 'Username-only auth' },
      { value: 'Live', label: 'Deployed on Render' },
    ],
    features: [
      'Smart views (All Tasks, Today, Upcoming & Overdue, Important, Completed) with keyboard shortcuts',
      'Color-coded custom projects with List & Board layouts and built-in starter templates',
      'Username-only JWT authentication, 8 custom cat avatars, and responsive mobile drawer UI',
    ],
    githubUrl: 'https://github.com/B1ns0y/Alisto-main.git',
    liveUrl: 'https://alisto-todolist.onrender.com',
    liveStatus: 'Live',
  },
  {
    id: 10,
    type: 'video',
    vertical: true,
    title: 'Sift — Product Launch Promo',
    description: 'A kinetic motion-graphics promo illustrating Sift’s one-keystroke file triage workflow, built with custom UI animation and sound design.',
    imageUrl: '/sift-promo_thumbnail.webp',
    tags: ['Motion Graphics', 'Product Promo'],
    youtubeId: 'n2R2Vn3RY0o'
  },
  {
    id: 11,
    type: 'video',
    vertical: true,
    title: 'LD Dagulos Cold Spring — Scrapbook Reel',
    description: 'A 60-second mixed-media scrapbook reel featuring animated map transitions, collage layouts, kinetic typography, and sound design.',
    imageUrl: '/dagulos-2026_thumbnail.webp',
    tags: ['Motion Graphics', 'Mixed Media'],
    youtubeId: 'oZkQQr-Zp1Q'
  },
  {
    id: 12,
    type: 'video',
    vertical: true,
    title: 'LD Dagulos Cold Spring — Visual Recap',
    description: 'A calm, atmospheric outing recap blending handheld footage with subtle motion graphics and paced editing.',
    imageUrl: '/dagulos-2025_thumbnail.webp',
    tags: ['Visual Storytelling', 'Video Editing'],
    youtubeId: 'I2eMQeGicq4'
  },
  {
    id: 8,
    type: 'video',
    title: 'Procedures for Disciplinary Actions in Cheating',
    description: 'An informative educational video detailing the procedures and disciplinary actions regarding academic dishonesty.',
    imageUrl: '/section5_thumbnail.webp',
    tags: ['Educational', 'Video Editing'],
    youtubeId: 'VFzxXJYlf3k'
  },
  {
    id: 9,
    type: 'video',
    title: 'Dialogue as a Way of Life',
    description: 'A short film exploring the philosophy and practice of dialogue in everyday life.',
    imageUrl: '/dialogue_thumbnail.webp',
    tags: ['Cinematography', 'Short Film'],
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

export type SkillLevel = 'primary' | 'familiar';

export interface TechStackItem {
  name: string;
  iconUrl?: string;
  LucideIcon?: React.ComponentType<{ className?: string }>;
  level?: SkillLevel;
}

export interface TechStackCategory {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  items: TechStackItem[];
}

export interface SocialLink {
  name: string;
  label?: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const socialLinks: SocialLink[] = [
  { name: 'GitHub', href: 'https://github.com/kazutokei', icon: Github },
  { name: 'WhatsApp', href: 'https://wa.me/qr/J64AU4ZTQBA2N1', icon: MessageCircle },
  { name: 'Facebook', href: 'https://www.facebook.com/kent.johnn.79', icon: Facebook },
  { name: 'Instagram', href: 'https://www.instagram.com/e.knnt/', icon: Instagram },
  { name: 'ORCID', label: 'ORCID iD', href: 'https://orcid.org/0009-0007-8788-664X', icon: Award },
];

export const techStackData: TechStackCategory[] = [
  {
    title: 'Languages',
    description: 'Core programming and markup languages used across web, desktop, and mobile.',
    icon: Code2,
    items: [
      { name: 'TypeScript', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/typescript/typescript-original.svg', level: 'primary' },
      { name: 'JavaScript', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/javascript/javascript-original.svg', level: 'primary' },
      { name: 'Python', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/python/python-original.svg', level: 'primary' },
      { name: 'HTML5', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/html5/html5-original.svg', level: 'primary' },
      { name: 'CSS3', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/css3/css3-original.svg', level: 'primary' },
      { name: 'PHP', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/php/php-original.svg', level: 'familiar' },
      { name: 'Rust', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/rust/rust-original.svg', level: 'familiar' },
      { name: 'Dart', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/dart/dart-original.svg', level: 'familiar' }
    ]
  },
  {
    title: 'Frontend & UI',
    description: 'Building responsive, interactive, and animated user interfaces.',
    icon: MonitorSmartphone,
    items: [
      { name: 'React', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.svg', level: 'primary' },
      { name: 'Tailwind CSS', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/tailwindcss/tailwindcss-original.svg', level: 'primary' },
      { name: 'Vite', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/vitejs/vitejs-original.svg', level: 'primary' },
      { name: 'Framer Motion', iconUrl: '/framer-motion.svg', level: 'primary' },
      { name: 'Flutter', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/flutter/flutter-original.svg', level: 'familiar' },
      { name: 'Blade', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/laravel/laravel-original.svg', level: 'familiar' },
      { name: 'GSAP', iconUrl: '/GSAP_2023.webp', level: 'familiar' }
    ]
  },
  {
    title: 'Backend & Database',
    description: 'Developing server-side logic, APIs, and managing data structures.',
    icon: Database,
    items: [
      { name: 'Django', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/django/django-plain.svg', level: 'primary' },
      { name: 'PostgreSQL', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/postgresql/postgresql-original.svg', level: 'primary' },
      { name: 'Supabase', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/supabase/supabase-original.svg', level: 'primary' },
      { name: 'SQLite', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/sqlite/sqlite-original.svg', level: 'primary' },
      { name: 'Laravel', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/laravel/laravel-original.svg', level: 'familiar' }
    ]
  },
  {
    title: 'Visual Design & Video',
    description: 'Crafting brand identities, layout designs, and video edits.',
    icon: Clapperboard,
    items: [
      { name: 'Figma', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/figma/figma-original.svg', level: 'primary' },
      { name: 'Canva', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/canva/canva-original.svg', level: 'primary' },
      { name: 'Photoshop', iconUrl: '/Adobe_Photoshop_CC_icon.svg.png', level: 'primary' },
      { name: 'CapCut', iconUrl: '/capcut.svg', level: 'primary' },
      { name: 'Premiere Pro', iconUrl: '/Adobe_Premiere_Pro_CC_icon.svg.png', level: 'familiar' },
      { name: 'DaVinci Resolve', iconUrl: '/DaVinci_Resolve_17_logo.svg.png', level: 'familiar' }
    ]
  },
  {
    title: 'Tools & Utilities',
    description: 'Version control, deployment platforms, desktop frameworks, and workflow tools.',
    icon: Wrench,
    items: [
      { name: 'Git', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/git/git-original.svg', level: 'primary' },
      { name: 'GitHub', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/github/github-original.svg', level: 'primary' },
      { name: 'Vercel', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/vercel/vercel-original.svg', level: 'primary' },
      { name: 'LaTeX', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/latex/latex-original.svg', level: 'primary' },
      { name: 'Render', iconUrl: 'https://cdn.jsdelivr.net/npm/simple-icons@v13/icons/render.svg', level: 'familiar' },
      { name: 'Tauri', iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/tauri/tauri-original.svg', level: 'familiar' },
      { name: 'Tkinter', LucideIcon: Feather, level: 'familiar' },
      { name: 'CustomTkinter', iconUrl: '/custom-tkinter.svg', level: 'familiar' }
    ]
  },
  {
    title: 'AI Tools',
    description: 'Leveraging artificial intelligence for coding, debugging, and productivity.',
    icon: Bot,
    items: [
      { name: 'ChatGPT', iconUrl: 'https://cdn.jsdelivr.net/npm/simple-icons@v13/icons/openai.svg', level: 'primary' },
      { name: 'Gemini', iconUrl: '/gemini.svg', level: 'primary' },
      { name: 'Claude', iconUrl: '/claude.svg', level: 'primary' }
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

// Curated milestones & personal moments for the bottom Circular Gallery.
// To update or swap any photo: drop images into `public/milestones/` and update the entries below.
export const milestonesData: MilestoneItem[] = [
  {
    image: '/milestones/internship-team.webp',
    text: 'Internship Team & Supervisors',
    description: 'With fellow interns and our supervisors during our internship.',
    alt: 'Internship group photo with fellow interns and supervisors',
    aspect: 1024 / 576,
  },
  {
    image: '/milestones/cs-research-bootcamp-2025-speaker.webp',
    text: 'CS Research Bootcamp ’25 · Speaker',
    description: 'Returning to the CS Research Bootcamp in 2025 as a speaker to teach fellow students.',
    alt: 'CS Research Bootcamp 2025 concluding group photo',
    aspect: 1,
  },
  {
    image: '/milestones/irequest-presentation.webp',
    text: 'iREQUEST System Presentation',
    description: 'With our team after presenting iREQUEST, our online credential request system.',
    alt: 'Team group photo after presenting the iREQUEST Online Credential Request System',
    aspect: 1024 / 592,
  },
  {
    image: '/milestones/locatr-presentation.webp',
    text: 'LocatR System Presentation',
    description: 'Presenting LocatR, our student record locator system, alongside our project team.',
    alt: 'Team presenting the LocatR Student Record Locator System',
    aspect: 1024 / 897,
  },
  {
    image: '/milestones/cs3-tech-talk.webp',
    text: 'CS Tech Talk · Project Head',
    description: 'Spearheading CS Tech Talk as Project Head during my term as CS³ VP External.',
    alt: 'CS Tech Talk wrap-up group photo with speaker and faculty',
    aspect: 1,
  },
  {
    image: '/milestones/bioshed-world-ip-day-2024.webp',
    text: 'BioShed · World IP Day ’24',
    description: 'Showcasing BioShed in the Industrial Design Exhibit during World Intellectual Property Day 2024.',
    alt: 'Certificate of Participation for BioShed in the Industrial Design Exhibit at World Intellectual Property Day Celebration 2024',
    aspect: 1024 / 576,
  },
  {
    image: '/milestones/usg-25-26-kahamili.webp',
    text: 'USG ’25–’26 · Kahamili Awards',
    description: 'With the 2025–2026 University Student Government administration at Kahamili Awards 2026.',
    alt: 'USG 2025-2026 administration on stage during Kahamili Awards 2026',
    aspect: 1024 / 504,
  },
  {
    image: '/milestones/usg-project-lingap.webp',
    text: 'USG · Project Lingap',
    description: 'Joining USG’s Project Lingap outreach program to extend care and support to communities beyond the city.',
    alt: 'USG Project Lingap outreach group photo at an elementary school community',
    aspect: 1024 / 682,
  },
  {
    image: '/milestones/cs-research-bootcamp-2024-pitch.webp',
    text: 'CS Research Bootcamp ’24',
    description: 'Presenting a paper as a 2024 bootcamp participant, a year before returning as a speaker.',
    alt: 'Kent presenting during the 2024 CS Research Bootcamp',
    aspect: 1024 / 682,
  },
  {
    image: '/milestones/perform-school-gym.webp',
    text: 'Performing at the School Gym',
    description: 'A personal milestone performing live at the campus gym, pursuing music beyond code and academics.',
    alt: 'Kent performing live with a band at the university gymnasium',
    aspect: 1024 / 576,
  },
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
    thumbnailUrl: `/thumbs/${encodeURIComponent(file)}.webp`,
    tags: ['Graphic Design', 'Photoshop'],
    link: '#'
  }))
];
