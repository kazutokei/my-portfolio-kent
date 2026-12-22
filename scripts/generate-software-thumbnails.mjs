import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, '..', 'public');

const WIDTH = 1600;
const HEIGHT = 1000;
const FONT_SANS = "'Segoe UI', Arial, sans-serif";
const FONT_MONO = "'Consolas', 'Courier New', monospace";

const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

const pill = ({ x, y, text, bg, border, color, fontSize = 14, padX = 16, height = 34, mono = true }) => {
  const charW = mono ? fontSize * 0.62 : fontSize * 0.56;
  const w = Math.max(54, Math.round(text.length * charW + padX * 2));
  const ty = Math.round(y + height / 2 + fontSize * 0.35);
  return `
    <g>
      <rect x="${x}" y="${y}" width="${w}" height="${height}" rx="${Math.round(height / 2)}" fill="${bg}" stroke="${border}" stroke-width="1"/>
      <text x="${x + w / 2}" y="${ty}" text-anchor="middle" font-family="${mono ? FONT_MONO : FONT_SANS}" font-size="${fontSize}" font-weight="600" letter-spacing="0.8" fill="${color}">${esc(text)}</text>
    </g>
  `;
};

const pillRow = ({ x, y, items, gap = 12, bg, border, color, fontSize = 14, height = 36 }) => {
  let cursorX = x;
  return items
    .map((label) => {
      const charW = fontSize * 0.62;
      const w = Math.max(58, Math.round(label.length * charW + 30));
      const markup = pill({ x: cursorX, y, text: label, bg, border, color, fontSize, padX: 15, height, mono: true });
      cursorX += w + gap;
      return markup;
    })
    .join('');
};

const dotGrid = (color, opacity = 0.09) => {
  const id = `dots-${color.replace('#', '')}`;
  return `
    <pattern id="${id}" width="36" height="36" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.5" fill="${color}" fill-opacity="${opacity}"/>
    </pattern>
    <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#${id})"/>
  `;
};

const baseShell = ({
  id,
  bgStart,
  bgEnd,
  glowColor,
  glowOpacity = 0.22,
  gridColor,
  gridOpacity = 0.08,
  eyebrow,
  eyebrowBg,
  eyebrowBorder,
  eyebrowColor,
  iconBg,
  iconBorder,
  iconSvg,
  title,
  titleColor,
  subtitleLines,
  subtitleColor,
  accentLineColor,
  pills,
  pillBg,
  pillBorder,
  pillColor,
  windowBg,
  windowBorder,
  windowBarBg,
  windowBarBorder,
  windowDotColors,
  windowTitle,
  windowTitleColor,
  windowContent,
}) => `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  <defs>
    <linearGradient id="bg-${id}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${bgStart}"/>
      <stop offset="100%" stop-color="${bgEnd}"/>
    </linearGradient>
    <radialGradient id="glow-${id}" cx="74%" cy="48%" r="48%">
      <stop offset="0%" stop-color="${glowColor}" stop-opacity="${glowOpacity}"/>
      <stop offset="100%" stop-color="${glowColor}" stop-opacity="0"/>
    </radialGradient>
    <filter id="shadow-${id}" x="-12%" y="-10%" width="124%" height="130%">
      <feDropShadow dx="0" dy="26" stdDeviation="28" flood-color="#000000" flood-opacity="0.18"/>
    </filter>
    <clipPath id="win-clip-${id}">
      <rect x="712" y="110" width="800" height="780" rx="24"/>
    </clipPath>
  </defs>

  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#bg-${id})"/>
  ${dotGrid(gridColor, gridOpacity)}
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#glow-${id})"/>

  <!-- Left editorial column -->
  ${pill({
    x: 88,
    y: 92,
    text: eyebrow,
    bg: eyebrowBg,
    border: eyebrowBorder,
    color: eyebrowColor,
    fontSize: 14,
    padX: 16,
    height: 36,
    mono: true,
  })}

  <g transform="translate(88, 224)">
    <rect width="72" height="72" rx="18" fill="${iconBg}" stroke="${iconBorder}" stroke-width="1.5"/>
    ${iconSvg}
  </g>

  <text x="88" y="378" font-family="${FONT_SANS}" font-size="72" font-weight="800" letter-spacing="-2" fill="${titleColor}">${esc(title)}</text>

  ${subtitleLines
    .map(
      (line, idx) =>
        `<text x="88" y="${434 + idx * 36}" font-family="${FONT_SANS}" font-size="25" font-weight="400" fill="${subtitleColor}">${esc(line)}</text>`
    )
    .join('')}

  <rect x="88" y="518" width="64" height="4" rx="2" fill="${accentLineColor}"/>

  ${pillRow({
    x: 88,
    y: 832,
    items: pills,
    gap: 12,
    bg: pillBg,
    border: pillBorder,
    color: pillColor,
    fontSize: 14,
    height: 36,
  })}

  <!-- Right elevated application preview window -->
  <g filter="url(#shadow-${id})">
    <rect x="712" y="110" width="800" height="780" rx="24" fill="${windowBg}" stroke="${windowBorder}" stroke-width="1.5"/>
  </g>

  <g clip-path="url(#win-clip-${id})">
    <rect x="712" y="110" width="800" height="58" fill="${windowBarBg}"/>
    <line x1="712" y1="168" x2="1512" y2="168" stroke="${windowBarBorder}" stroke-width="1"/>
    <circle cx="744" cy="139" r="6" fill="${windowDotColors[0]}"/>
    <circle cx="766" cy="139" r="6" fill="${windowDotColors[1]}"/>
    <circle cx="788" cy="139" r="6" fill="${windowDotColors[2]}"/>
    <rect x="820" y="124" width="210" height="30" rx="8" fill="${windowBarBorder}"/>
    <text x="925" y="144" text-anchor="middle" font-family="${FONT_MONO}" font-size="13" font-weight="600" fill="${windowTitleColor}">${esc(windowTitle)}</text>
    ${windowContent}
  </g>
</svg>`;

const qrGrid = (startX, startY, cell, color) => {
  const pattern = [
    '1111111010101111111',
    '1000001001001000001',
    '1011101010101011101',
    '1011101001101011101',
    '1011101011001011101',
    '1000001000101000001',
    '1111111010101111111',
    '0000000011000000000',
    '1011011100110101101',
    '0100100011001010010',
    '1101111010101110110',
    '0010000101010001001',
    '1111111011010110101',
    '1000001000101001010',
    '1011101011110110111',
    '1011101001011001001',
    '1011101010101110110',
    '1000001001010001001',
    '1111111010110110111',
  ];
  const rects = [];
  for (let r = 0; r < pattern.length; r++) {
    for (let c = 0; c < pattern[r].length; c++) {
      if (pattern[r][c] === '1') {
        rects.push(`<rect x="${startX + c * cell}" y="${startY + r * cell}" width="${cell - 0.3}" height="${cell - 0.3}" rx="1.2" fill="${color}"/>`);
      }
    }
  }
  return rects.join('');
};

const giftCard = ({ x, y, w, h, boxColor, ribbonColor, selected = false, label }) => `
  <g>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="${selected ? 'rgba(229,185,110,0.16)' : 'rgba(255,255,255,0.06)'}" stroke="${selected ? '#e5b96e' : 'rgba(255,255,255,0.12)'}" stroke-width="${selected ? 2.5 : 1.2}"/>
    <!-- Gift box -->
    <g transform="translate(${x + w / 2 - 36}, ${y + 34})">
      <rect x="6" y="24" width="60" height="46" rx="8" fill="${boxColor}"/>
      <rect x="0" y="14" width="72" height="16" rx="6" fill="${boxColor}"/>
      <rect x="31" y="14" width="10" height="56" fill="${ribbonColor}"/>
      <rect x="6" y="39" width="60" height="9" fill="${ribbonColor}" fill-opacity="0.88"/>
      <path d="M36 14 C24 0, 12 4, 22 14 Z" fill="${ribbonColor}"/>
      <path d="M36 14 C48 0, 60 4, 50 14 Z" fill="${ribbonColor}"/>
    </g>
    <text x="${x + w / 2}" y="${y + h - 22}" text-anchor="middle" font-family="${FONT_MONO}" font-size="14" font-weight="600" fill="${selected ? '#f8fafc' : '#cbd5e1'}">${esc(label)}</text>
  </g>
`;

const templates = [
  {
    name: 'sift',
    svg: baseShell({
      id: 'sift',
      bgStart: '#0f0f10',
      bgEnd: '#1b1b1e',
      glowColor: '#e5a93c',
      glowOpacity: 0.16,
      gridColor: '#ededed',
      gridOpacity: 0.06,
      eyebrow: 'DESKTOP · WINDOWS',
      eyebrowBg: 'rgba(229,169,60,0.12)',
      eyebrowBorder: 'rgba(229,169,60,0.34)',
      eyebrowColor: '#e5a93c',
      iconBg: '#232325',
      iconBorder: 'rgba(229,169,60,0.45)',
      iconSvg: `
        <rect x="16" y="18" width="40" height="9" rx="4.5" fill="#e5a93c"/>
        <rect x="22" y="32" width="28" height="9" rx="4.5" fill="#ededed" fill-opacity="0.9"/>
        <rect x="28" y="46" width="16" height="9" rx="4.5" fill="#4cc38a"/>
      `,
      title: 'Sift',
      titleColor: '#ededed',
      subtitleLines: ['Fast local file triage, duplicate', 'detection, and cleanup.'],
      subtitleColor: '#a1a1a6',
      accentLineColor: '#e5a93c',
      pills: ['TAURI v2', 'RUST', 'OFFLINE'],
      pillBg: 'rgba(255,255,255,0.05)',
      pillBorder: 'rgba(237,237,237,0.14)',
      pillColor: '#d4d4d8',
      windowBg: '#19191b',
      windowBorder: 'rgba(237,237,237,0.12)',
      windowBarBg: '#141415',
      windowBarBorder: 'rgba(237,237,237,0.08)',
      windowDotColors: ['#e5484d', '#e5a93c', '#4cc38a'],
      windowTitle: 'sift · ~/Downloads',
      windowTitleColor: '#a1a1a6',
      windowContent: `
        <!-- Mode tabs -->
        <rect x="752" y="198" width="162" height="42" rx="10" fill="#232325" stroke="rgba(229,169,60,0.4)" stroke-width="1"/>
        <text x="833" y="224" text-anchor="middle" font-family="${FONT_SANS}" font-size="16" font-weight="600" fill="#ededed">Quick Sweep</text>
        <rect x="926" y="198" width="162" height="42" rx="10" fill="rgba(255,255,255,0.03)" stroke="rgba(237,237,237,0.08)" stroke-width="1"/>
        <text x="1007" y="224" text-anchor="middle" font-family="${FONT_SANS}" font-size="16" font-weight="500" fill="#a1a1a6">Rapid Triage</text>
        ${pill({ x: 1316, y: 202, text: '100% LOCAL', bg: 'rgba(76,195,138,0.12)', border: 'rgba(76,195,138,0.34)', color: '#4cc38a', fontSize: 12, height: 34, padX: 14 })}

        <!-- Summary bar -->
        <rect x="752" y="264" width="720" height="72" rx="14" fill="#141415" stroke="rgba(237,237,237,0.08)" stroke-width="1"/>
        <text x="780" y="294" font-family="${FONT_MONO}" font-size="13" fill="#85858b">EXACT DUPLICATES</text>
        <text x="780" y="320" font-family="${FONT_SANS}" font-size="22" font-weight="700" fill="#e5a93c">18 groups · 1.42 GB</text>
        <line x1="1062" y1="280" x2="1062" y2="320" stroke="rgba(237,237,237,0.08)" stroke-width="1"/>
        <text x="1090" y="294" font-family="${FONT_MONO}" font-size="13" fill="#85858b">LARGE FILES</text>
        <text x="1090" y="320" font-family="${FONT_SANS}" font-size="22" font-weight="700" fill="#ededed">24 items</text>
        <line x1="1276" y1="280" x2="1276" y2="320" stroke="rgba(237,237,237,0.08)" stroke-width="1"/>
        <text x="1304" y="294" font-family="${FONT_MONO}" font-size="13" fill="#85858b">OLD (&gt;90D)</text>
        <text x="1304" y="320" font-family="${FONT_SANS}" font-size="22" font-weight="700" fill="#ededed">51 items</text>

        <!-- File rows -->
        ${[
          { y: 364, name: 'report_final (1).pdf', meta: '4.8 MB · SHA-256 match', badge: 'DUPLICATE', bBg: 'rgba(229,169,60,0.14)', bBd: 'rgba(229,169,60,0.38)', bCol: '#e5a93c', checked: true },
          { y: 454, name: 'archive_2025_backup.zip', meta: '812 MB · Last modified 142d ago', badge: 'LARGE', bBg: 'rgba(237,237,237,0.08)', bBd: 'rgba(237,237,237,0.18)', bCol: '#ededed', checked: false },
          { y: 544, name: 'DSC_0482_copy.png', meta: '11.2 MB · SHA-256 match', badge: 'DUPLICATE', bBg: 'rgba(229,169,60,0.14)', bBd: 'rgba(229,169,60,0.38)', bCol: '#e5a93c', checked: true },
          { y: 634, name: 'notes_semester_draft.txt', meta: '24 KB · Clean match', badge: 'KEEP', bBg: 'rgba(76,195,138,0.14)', bBd: 'rgba(76,195,138,0.36)', bCol: '#4cc38a', checked: false },
        ]
          .map(
            (r) => `
          <rect x="752" y="${r.y}" width="720" height="74" rx="14" fill="${r.checked ? '#232325' : '#141415'}" stroke="${r.checked ? 'rgba(229,169,60,0.35)' : 'rgba(237,237,237,0.08)'}" stroke-width="1"/>
          <rect x="778" y="${r.y + 26}" width="22" height="22" rx="6" fill="${r.checked ? '#e5a93c' : 'transparent'}" stroke="${r.checked ? '#e5a93c' : '#52525b'}" stroke-width="1.5"/>
          ${r.checked ? `<path d="M783 ${r.y + 37} l3.5 3.5 l7 -7" fill="none" stroke="#141415" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
          <text x="820" y="${r.y + 34}" font-family="${FONT_SANS}" font-size="18" font-weight="600" fill="#ededed">${esc(r.name)}</text>
          <text x="820" y="${r.y + 56}" font-family="${FONT_MONO}" font-size="13" fill="#85858b">${esc(r.meta)}</text>
          ${pill({ x: 1326, y: r.y + 21, text: r.badge, bg: r.bBg, border: r.bBd, color: r.bCol, fontSize: 12, height: 32, padX: 14 })}
        `
          )
          .join('')}

        <!-- Keycap shortcut bar -->
        <rect x="752" y="746" width="720" height="104" rx="16" fill="#141415" stroke="rgba(237,237,237,0.08)" stroke-width="1"/>
        <text x="780" y="778" font-family="${FONT_MONO}" font-size="12" letter-spacing="1" fill="#85858b">PINNED DESTINATIONS · RAPID TRIAGE</text>
        ${[
          { x: 780, k: '1', label: 'Docs' },
          { x: 926, k: '2', label: 'Media' },
          { x: 1084, k: '3', label: 'Archive' },
          { x: 1264, k: 'Ctrl+Z', label: 'Undo' },
        ]
          .map((item) => {
            const kw = item.k.length > 2 ? 78 : 34;
            return `
            <rect x="${item.x}" y="794" width="${kw}" height="36" rx="8" fill="#232325" stroke="rgba(237,237,237,0.18)" stroke-width="1"/>
            <text x="${item.x + kw / 2}" y="817" text-anchor="middle" font-family="${FONT_MONO}" font-size="14" font-weight="700" fill="#e5a93c">${esc(item.k)}</text>
            <text x="${item.x + kw + 12}" y="817" font-family="${FONT_SANS}" font-size="16" font-weight="500" fill="#d4d4d8">${esc(item.label)}</text>
          `;
          })
          .join('')}
      `,
    }),
  },
  {
    name: 'irequest',
    svg: baseShell({
      id: 'irequest',
      bgStart: '#fefcf5',
      bgEnd: '#ffe9ba',
      glowColor: '#1e294a',
      glowOpacity: 0.12,
      gridColor: '#1e294a',
      gridOpacity: 0.06,
      eyebrow: 'WEB APP · USTP CDO',
      eyebrowBg: 'rgba(30,41,74,0.08)',
      eyebrowBorder: 'rgba(30,41,74,0.22)',
      eyebrowColor: '#1e294a',
      iconBg: '#1e294a',
      iconBorder: 'rgba(30,41,74,0.9)',
      iconSvg: `
        <rect x="20" y="16" width="32" height="40" rx="5" fill="#ffffff"/>
        <rect x="26" y="25" width="20" height="4" rx="2" fill="#1e294a" fill-opacity="0.35"/>
        <rect x="26" y="34" width="14" height="4" rx="2" fill="#1e294a" fill-opacity="0.25"/>
        <circle cx="48" cy="48" r="11" fill="#047857"/>
        <path d="M43 48 l3.5 3.5 l6.5 -6.5" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      `,
      title: 'iREQUEST',
      titleColor: '#111827',
      subtitleLines: ['Digital student credential requests', 'and registrar clearance workflows.'],
      subtitleColor: '#4b5563',
      accentLineColor: '#047857',
      pills: ['REACT', 'DJANGO', 'POSTGRES'],
      pillBg: 'rgba(255,255,255,0.72)',
      pillBorder: 'rgba(30,41,74,0.16)',
      pillColor: '#1e294a',
      windowBg: '#ffffff',
      windowBorder: 'rgba(30,41,74,0.12)',
      windowBarBg: '#1e294a',
      windowBarBorder: 'rgba(255,255,255,0.14)',
      windowDotColors: ['#f87171', '#fbbf24', '#34d399'],
      windowTitle: 'registrar · portal',
      windowTitleColor: '#e2e8f0',
      windowContent: `
        <text x="752" y="220" font-family="${FONT_SANS}" font-size="24" font-weight="700" fill="#111827">Credential Requests</text>
        <text x="752" y="246" font-family="${FONT_MONO}" font-size="13" fill="#6b7280">JWT ROLE-BASED WORKFLOW · AY 2025–2026</text>
        ${pill({ x: 1320, y: 202, text: '4 MODULES', bg: 'rgba(4,120,87,0.1)', border: 'rgba(4,120,87,0.28)', color: '#047857', fontSize: 12, height: 34, padX: 14 })}

        <!-- Clearance Progress -->
        <rect x="752" y="276" width="720" height="96" rx="16" fill="#f8fafc" stroke="rgba(17,24,39,0.08)" stroke-width="1"/>
        <text x="780" y="310" font-family="${FONT_SANS}" font-size="16" font-weight="600" fill="#111827">Clearance Progress</text>
        <text x="1442" y="310" text-anchor="end" font-family="${FONT_MONO}" font-size="15" font-weight="700" fill="#047857">3 / 4 Cleared</text>
        <rect x="780" y="330" width="664" height="12" rx="6" fill="#e2e8f0"/>
        <rect x="780" y="330" width="498" height="12" rx="6" fill="#047857"/>

        <!-- Request rows -->
        ${[
          { y: 404, title: 'Transcript of Records', meta: 'REQ-2026-0148 · Registrar Office', status: 'VERIFIED', bg: 'rgba(4,120,87,0.1)', bd: 'rgba(4,120,87,0.28)', col: '#047857' },
          { y: 514, title: 'Certificate of Grades', meta: 'REQ-2026-0152 · Payment Checked', status: 'PROCESSING', bg: 'rgba(30,41,74,0.08)', bd: 'rgba(30,41,74,0.24)', col: '#1e294a' },
          { y: 624, title: 'Honorable Dismissal', meta: 'REQ-2026-0161 · Ready for Pickup', status: 'READY', bg: 'rgba(180,83,9,0.1)', bd: 'rgba(180,83,9,0.28)', col: '#b45309' },
        ]
          .map(
            (r) => `
          <rect x="752" y="${r.y}" width="720" height="90" rx="16" fill="#ffffff" stroke="rgba(17,24,39,0.1)" stroke-width="1"/>
          <rect x="778" y="${r.y + 24}" width="42" height="42" rx="12" fill="${r.bg}"/>
          <path d="M792 ${r.y + 45} l5 5 l10 -10" fill="none" stroke="${r.col}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
          <text x="838" y="${r.y + 41}" font-family="${FONT_SANS}" font-size="19" font-weight="600" fill="#111827">${esc(r.title)}</text>
          <text x="838" y="${r.y + 65}" font-family="${FONT_MONO}" font-size="13" fill="#6b7280">${esc(r.meta)}</text>
          ${pill({ x: 1316, y: r.y + 28, text: r.status, bg: r.bg, border: r.bd, color: r.col, fontSize: 12, height: 34, padX: 14 })}
        `
          )
          .join('')}

        <!-- Footer checklist strip -->
        <rect x="752" y="750" width="720" height="96" rx="16" fill="#1e294a"/>
        <text x="782" y="790" font-family="${FONT_MONO}" font-size="12" letter-spacing="1" fill="#cbd5e1">LIVE STATUS TRACKING</text>
        <text x="782" y="820" font-family="${FONT_SANS}" font-size="20" font-weight="600" fill="#ffffff">Submitted → Verified → Processing → Ready</text>
        <circle cx="1434" cy="798" r="10" fill="#34d399"/>
      `,
    }),
  },
  {
    name: 'locatr',
    svg: baseShell({
      id: 'locatr',
      bgStart: '#fefdf5',
      bgEnd: '#feebbb',
      glowColor: '#b45309',
      glowOpacity: 0.14,
      gridColor: '#1f2937',
      gridOpacity: 0.06,
      eyebrow: 'DESKTOP · USTP CDO',
      eyebrowBg: 'rgba(31,41,55,0.08)',
      eyebrowBorder: 'rgba(31,41,55,0.2)',
      eyebrowColor: '#1f2937',
      iconBg: '#1f2937',
      iconBorder: 'rgba(31,41,55,0.9)',
      iconSvg: `
        <circle cx="36" cy="36" r="18" fill="none" stroke="#f59e0b" stroke-width="3.5"/>
        <circle cx="36" cy="36" r="6" fill="#ffffff"/>
        <line x1="36" y1="11" x2="36" y2="19" stroke="#f59e0b" stroke-width="3.5" stroke-linecap="round"/>
        <line x1="36" y1="53" x2="36" y2="61" stroke="#f59e0b" stroke-width="3.5" stroke-linecap="round"/>
        <line x1="11" y1="36" x2="19" y2="36" stroke="#f59e0b" stroke-width="3.5" stroke-linecap="round"/>
        <line x1="53" y1="36" x2="61" y2="36" stroke="#f59e0b" stroke-width="3.5" stroke-linecap="round"/>
      `,
      title: 'LocatR',
      titleColor: '#111827',
      subtitleLines: ['Fast student record lookup with', 'automated QR code tagging.'],
      subtitleColor: '#4b5563',
      accentLineColor: '#b45309',
      pills: ['PYTHON', 'SQLITE', 'QRCODE'],
      pillBg: 'rgba(255,255,255,0.72)',
      pillBorder: 'rgba(31,41,55,0.16)',
      pillColor: '#1f2937',
      windowBg: '#ffffff',
      windowBorder: 'rgba(31,41,55,0.12)',
      windowBarBg: '#1f2937',
      windowBarBorder: 'rgba(255,255,255,0.12)',
      windowDotColors: ['#f87171', '#fbbf24', '#34d399'],
      windowTitle: 'locatr.exe · sqlite',
      windowTitleColor: '#e5e7eb',
      windowContent: `
        <!-- Search bar -->
        <rect x="752" y="204" width="720" height="68" rx="16" fill="#f9fafb" stroke="rgba(31,41,55,0.16)" stroke-width="1.5"/>
        <circle cx="792" cy="238" r="10" fill="none" stroke="#b45309" stroke-width="2.5"/>
        <line x1="799" y1="245" x2="806" y2="252" stroke="#b45309" stroke-width="2.5" stroke-linecap="round"/>
        <text x="826" y="245" font-family="${FONT_MONO}" font-size="22" font-weight="700" fill="#111827">2023-301482</text>
        ${pill({ x: 1296, y: 221, text: '10-DIGIT OK', bg: 'rgba(4,120,87,0.1)', border: 'rgba(4,120,87,0.3)', color: '#047857', fontSize: 12, height: 34, padX: 14 })}

        <!-- Record summary + QR card -->
        <rect x="752" y="302" width="446" height="330" rx="20" fill="#f9fafb" stroke="rgba(31,41,55,0.1)" stroke-width="1"/>
        <text x="784" y="346" font-family="${FONT_MONO}" font-size="12" letter-spacing="1" fill="#6b7280">RECORD MATCH</text>
        <text x="784" y="392" font-family="${FONT_SANS}" font-size="28" font-weight="700" fill="#111827">Cabinet B · Row 04</text>
        <text x="784" y="424" font-family="${FONT_SANS}" font-size="17" fill="#4b5563">Folder Index #148 · Active Archive</text>

        <line x1="784" y1="454" x2="1166" y2="454" stroke="rgba(31,41,55,0.08)" stroke-width="1"/>

        <text x="784" y="492" font-family="${FONT_MONO}" font-size="12" fill="#6b7280">PROGRAM</text>
        <text x="784" y="518" font-family="${FONT_SANS}" font-size="18" font-weight="600" fill="#111827">BS Computer Science</text>
        <text x="784" y="562" font-family="${FONT_MONO}" font-size="12" fill="#6b7280">DATABASE ENGINE</text>
        <text x="784" y="588" font-family="${FONT_SANS}" font-size="18" font-weight="600" fill="#b45309">Local SQLite · Instant Query</text>

        <!-- QR Code Card -->
        <rect x="1224" y="302" width="248" height="330" rx="20" fill="#1f2937"/>
        <rect x="1256" y="338" width="184" height="184" rx="14" fill="#ffffff"/>
        ${qrGrid(1272, 354, 8, '#111827')}
        <text x="1348" y="564" text-anchor="middle" font-family="${FONT_MONO}" font-size="14" font-weight="700" fill="#fbbf24">QR · #2023-301482</text>
        <text x="1348" y="592" text-anchor="middle" font-family="${FONT_SANS}" font-size="14" fill="#d1d5db">Auto-generated tag</text>

        <!-- Bottom quick stats -->
        <rect x="752" y="666" width="224" height="178" rx="18" fill="#ffffff" stroke="rgba(31,41,55,0.1)" stroke-width="1"/>
        <text x="780" y="710" font-family="${FONT_MONO}" font-size="12" fill="#6b7280">VALIDATION</text>
        <text x="780" y="762" font-family="${FONT_SANS}" font-size="36" font-weight="800" fill="#111827">10-Digit</text>
        <text x="780" y="800" font-family="${FONT_SANS}" font-size="15" fill="#4b5563">Strict ID format guard</text>

        <rect x="1000" y="666" width="224" height="178" rx="18" fill="#ffffff" stroke="rgba(31,41,55,0.1)" stroke-width="1"/>
        <text x="1028" y="710" font-family="${FONT_MONO}" font-size="12" fill="#6b7280">INDEXING</text>
        <text x="1028" y="762" font-family="${FONT_SANS}" font-size="36" font-weight="800" fill="#b45309">SQLite</text>
        <text x="1028" y="800" font-family="${FONT_SANS}" font-size="15" fill="#4b5563">Fast local lookup</text>

        <rect x="1248" y="666" width="224" height="178" rx="18" fill="#ffffff" stroke="rgba(31,41,55,0.1)" stroke-width="1"/>
        <text x="1276" y="710" font-family="${FONT_MONO}" font-size="12" fill="#6b7280">TAGGING</text>
        <text x="1276" y="762" font-family="${FONT_SANS}" font-size="36" font-weight="800" fill="#047857">QR Code</text>
        <text x="1276" y="800" font-family="${FONT_SANS}" font-size="15" fill="#4b5563">Printable record label</text>
      `,
    }),
  },
  {
    name: 'name-draw',
    svg: baseShell({
      id: 'name-draw',
      bgStart: '#143b66',
      bgEnd: '#111b39',
      glowColor: '#e5b96e',
      glowOpacity: 0.2,
      gridColor: '#f8fafc',
      gridOpacity: 0.06,
      eyebrow: 'WEB APP · REALTIME',
      eyebrowBg: 'rgba(229,185,110,0.14)',
      eyebrowBorder: 'rgba(229,185,110,0.38)',
      eyebrowColor: '#e5b96e',
      iconBg: 'rgba(229,185,110,0.16)',
      iconBorder: 'rgba(229,185,110,0.52)',
      iconSvg: `
        <rect x="17" y="30" width="38" height="28" rx="6" fill="#e5b96e"/>
        <rect x="13" y="23" width="46" height="10" rx="4" fill="#f3d296"/>
        <rect x="33" y="23" width="6" height="35" fill="#143b66"/>
        <path d="M36 23 C26 12, 18 16, 26 23 Z" fill="#4cc38a"/>
        <path d="M36 23 C46 12, 54 16, 46 23 Z" fill="#4cc38a"/>
      `,
      title: 'Name Draw',
      titleColor: '#f8fafc',
      subtitleLines: ['Real-time gift exchange rooms', 'for any occasion, no signup.'],
      subtitleColor: '#cbd5e1',
      accentLineColor: '#e5b96e',
      pills: ['REACT', 'SUPABASE', 'LIVE'],
      pillBg: 'rgba(255,255,255,0.07)',
      pillBorder: 'rgba(248,250,252,0.18)',
      pillColor: '#e2e8f0',
      windowBg: '#162647',
      windowBorder: 'rgba(248,250,252,0.16)',
      windowBarBg: '#111e38',
      windowBarBorder: 'rgba(248,250,252,0.1)',
      windowDotColors: ['#f87171', '#e5b96e', '#4cc38a'],
      windowTitle: 'name-draw · live room',
      windowTitleColor: '#cbd5e1',
      windowContent: `
        <!-- Room header -->
        ${pill({ x: 752, y: 204, text: 'ROOM · K7M4P2', bg: 'rgba(229,185,110,0.16)', border: 'rgba(229,185,110,0.45)', color: '#f3d296', fontSize: 14, height: 38, padX: 18 })}
        ${pill({ x: 966, y: 204, text: '6 / 8 PICKED', bg: 'rgba(76,195,138,0.16)', border: 'rgba(76,195,138,0.42)', color: '#4cc38a', fontSize: 14, height: 38, padX: 18 })}
        <text x="1472" y="229" text-anchor="end" font-family="${FONT_MONO}" font-size="13" fill="#cbd5e1">PICK ANYTIME</text>

        <!-- 3x2 gift grid -->
        ${giftCard({ x: 752, y: 274, w: 224, h: 174, boxColor: '#3b82f6', ribbonColor: '#e5b96e', label: 'BOX 01 · TAKEN' })}
        ${giftCard({ x: 1000, y: 274, w: 224, h: 174, boxColor: '#4cc38a', ribbonColor: '#f8fafc', selected: true, label: 'BOX 02 · PICK' })}
        ${giftCard({ x: 1248, y: 274, w: 224, h: 174, boxColor: '#f472b6', ribbonColor: '#fef08a', label: 'BOX 03 · OPEN' })}
        ${giftCard({ x: 752, y: 472, w: 224, h: 174, boxColor: '#e5b96e', ribbonColor: '#1e3a8a', label: 'BOX 04 · OPEN' })}
        ${giftCard({ x: 1000, y: 472, w: 224, h: 174, boxColor: '#a78bfa', ribbonColor: '#f8fafc', label: 'BOX 05 · TAKEN' })}
        ${giftCard({ x: 1248, y: 472, w: 224, h: 174, boxColor: '#fb7185', ribbonColor: '#fde68a', label: 'BOX 06 · OPEN' })}

        <!-- Occasion themes bar -->
        <rect x="752" y="688" width="720" height="156" rx="18" fill="rgba(255,255,255,0.05)" stroke="rgba(248,250,252,0.12)" stroke-width="1"/>
        <text x="784" y="728" font-family="${FONT_MONO}" font-size="12" letter-spacing="1" fill="#e5b96e">DYNAMIC OCCASION THEMES</text>
        ${pillRow({
          x: 784,
          y: 748,
          items: ['CHRISTMAS', 'EID', 'NEW YEAR', 'VALENTINES', 'CUSTOM'],
          gap: 10,
          bg: 'rgba(255,255,255,0.08)',
          border: 'rgba(248,250,252,0.18)',
          color: '#f8fafc',
          fontSize: 12,
          height: 34,
        })}
        <text x="784" y="818" font-family="${FONT_SANS}" font-size="15" fill="#cbd5e1">Deadlock-free random pairing · Secret wishlists · Realtime sync</text>
      `,
    }),
  },
  {
    name: 'alisto',
    svg: baseShell({
      id: 'alisto',
      bgStart: '#eff7ff',
      bgEnd: '#d9edfe',
      glowColor: '#2563eb',
      glowOpacity: 0.14,
      gridColor: '#0f172a',
      gridOpacity: 0.055,
      eyebrow: 'WEB APP · LIVE',
      eyebrowBg: 'rgba(37,99,235,0.1)',
      eyebrowBorder: 'rgba(37,99,235,0.28)',
      eyebrowColor: '#2563eb',
      iconBg: '#0f172a',
      iconBorder: 'rgba(15,23,42,0.9)',
      iconSvg: `
        <!-- Minimalist cat mascot silhouette homage -->
        <path d="M18 32 L18 17 L29 26 L43 26 L54 17 L54 32 C54 47 47 56 36 56 C25 56 18 47 18 32 Z" fill="#f8fafc"/>
        <circle cx="29" cy="36" r="2.8" fill="#0f172a"/>
        <circle cx="43" cy="36" r="2.8" fill="#0f172a"/>
        <path d="M31 44 l3.5 3.5 l7 -7" fill="none" stroke="#10b981" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
      `,
      title: 'AListō',
      titleColor: '#0f172a',
      subtitleLines: ['Lightweight task manager with', 'smart views, projects, and boards.'],
      subtitleColor: '#475569',
      accentLineColor: '#10b981',
      pills: ['REACT', 'DJANGO', 'RENDER'],
      pillBg: 'rgba(255,255,255,0.82)',
      pillBorder: 'rgba(15,23,42,0.14)',
      pillColor: '#0f172a',
      windowBg: '#ffffff',
      windowBorder: 'rgba(15,23,42,0.12)',
      windowBarBg: '#f8fafc',
      windowBarBorder: 'rgba(15,23,42,0.08)',
      windowDotColors: ['#f87171', '#fbbf24', '#10b981'],
      windowTitle: 'alisto · workspace',
      windowTitleColor: '#475569',
      windowContent: `
        <!-- Left smart views sidebar -->
        <rect x="712" y="168" width="224" height="722" fill="#f8fafc"/>
        <line x1="936" y1="168" x2="936" y2="890" stroke="rgba(15,23,42,0.08)" stroke-width="1"/>
        <text x="742" y="216" font-family="${FONT_MONO}" font-size="12" letter-spacing="1" fill="#64748b">SMART VIEWS</text>

        ${[
          { y: 236, label: 'All Tasks', count: '12', active: false, dot: '#64748b' },
          { y: 292, label: 'Today', count: '4', active: true, dot: '#2563eb' },
          { y: 348, label: 'Upcoming', count: '6', active: false, dot: '#10b981' },
          { y: 404, label: 'Important', count: '3', active: false, dot: '#f59e0b' },
          { y: 460, label: 'Completed', count: '9', active: false, dot: '#94a3b8' },
        ]
          .map(
            (v) => `
          <rect x="730" y="${v.y}" width="188" height="44" rx="10" fill="${v.active ? 'rgba(37,99,235,0.1)' : 'transparent'}"/>
          <circle cx="754" cy="${v.y + 22}" r="5" fill="${v.dot}"/>
          <text x="772" y="${v.y + 28}" font-family="${FONT_SANS}" font-size="16" font-weight="${v.active ? 700 : 500}" fill="${v.active ? '#2563eb' : '#334155'}">${esc(v.label)}</text>
          <text x="898" y="${v.y + 27}" text-anchor="end" font-family="${FONT_MONO}" font-size="13" font-weight="600" fill="${v.active ? '#2563eb' : '#64748b'}">${esc(v.count)}</text>
        `
          )
          .join('')}

        <text x="742" y="556" font-family="${FONT_MONO}" font-size="12" letter-spacing="1" fill="#64748b">PROJECTS</text>
        ${[
          { y: 578, label: 'Academics', dot: '#2563eb' },
          { y: 626, label: 'Personal', dot: '#10b981' },
          { y: 674, label: 'Side Quests', dot: '#f59e0b' },
        ]
          .map(
            (p) => `
          <rect x="744" y="${p.y + 12}" width="12" height="12" rx="4" fill="${p.dot}"/>
          <text x="770" y="${p.y + 24}" font-family="${FONT_SANS}" font-size="16" font-weight="500" fill="#334155">${esc(p.label)}</text>
        `
          )
          .join('')}

        <!-- Main tasks pane -->
        <text x="976" y="226" font-family="${FONT_SANS}" font-size="28" font-weight="700" fill="#0f172a">Today</text>
        <text x="976" y="252" font-family="${FONT_MONO}" font-size="13" fill="#64748b">4 active tasks · Keyboard shortcuts ready</text>

        <!-- List / Board toggle -->
        <rect x="1312" y="202" width="160" height="40" rx="10" fill="#f1f5f9" stroke="rgba(15,23,42,0.08)" stroke-width="1"/>
        <rect x="1316" y="206" width="76" height="32" rx="8" fill="#ffffff"/>
        <text x="1354" y="227" text-anchor="middle" font-family="${FONT_SANS}" font-size="14" font-weight="600" fill="#0f172a">List</text>
        <text x="1432" y="227" text-anchor="middle" font-family="${FONT_SANS}" font-size="14" font-weight="500" fill="#64748b">Board</text>

        <!-- Task rows -->
        ${[
          { y: 292, title: 'Ship responsive drawer menu', tag: 'Academics', tagCol: '#2563eb', tagBg: 'rgba(37,99,235,0.1)', done: true, star: false },
          { y: 392, title: 'Finalize sprint presentation', tag: 'Personal', tagCol: '#047857', tagBg: 'rgba(16,185,129,0.12)', done: false, star: true },
          { y: 492, title: 'Review API rate limit docs', tag: 'Side Quests', tagCol: '#b45309', tagBg: 'rgba(245,158,11,0.14)', done: false, star: false },
          { y: 592, title: 'Sync project board templates', tag: 'Academics', tagCol: '#2563eb', tagBg: 'rgba(37,99,235,0.1)', done: true, star: false },
        ]
          .map(
            (t) => `
          <rect x="976" y="${t.y}" width="496" height="82" rx="14" fill="#ffffff" stroke="rgba(15,23,42,0.1)" stroke-width="1"/>
          <circle cx="1010" cy="${t.y + 41}" r="12" fill="${t.done ? '#10b981' : 'transparent'}" stroke="${t.done ? '#10b981' : '#94a3b8'}" stroke-width="2"/>
          ${t.done ? `<path d="M1004 ${t.y + 41} l4 4 l8 -8" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
          <text x="1038" y="${t.y + 38}" font-family="${FONT_SANS}" font-size="18" font-weight="600" fill="${t.done ? '#64748b' : '#0f172a'}" ${t.done ? 'text-decoration="line-through"' : ''}>${esc(t.title)}</text>
          ${pill({ x: 1038, y: t.y + 48, text: t.tag.toUpperCase(), bg: t.tagBg, border: 'transparent', color: t.tagCol, fontSize: 10, height: 22, padX: 10 })}
          ${t.star ? `<text x="1444" y="${t.y + 48}" text-anchor="end" font-family="${FONT_SANS}" font-size="22" fill="#f59e0b">★</text>` : ''}
        `
          )
          .join('')}

        <!-- Shortcut bar -->
        <rect x="976" y="726" width="496" height="118" rx="16" fill="#0f172a"/>
        <text x="1004" y="762" font-family="${FONT_MONO}" font-size="12" letter-spacing="1" fill="#69d197">JWT AUTH · 8 CAT AVATARS</text>
        <text x="1004" y="794" font-family="${FONT_SANS}" font-size="17" font-weight="600" fill="#ffffff">Fast keyboard navigation</text>
        <text x="1004" y="820" font-family="${FONT_MONO}" font-size="13" fill="#94a3b8">N new · / search · S settings · 1–5 views</text>
      `,
    }),
  },
];

async function run() {
  for (const tpl of templates) {
    const svgBuffer = Buffer.from(tpl.svg, 'utf8');
    const webpPath = path.join(PUBLIC_DIR, `${tpl.name}_thumbnail.webp`);
    const avifPath = path.join(PUBLIC_DIR, `${tpl.name}_thumbnail.avif`);

    await sharp(svgBuffer, { density: 144 })
      .resize(WIDTH, HEIGHT, { fit: 'cover' })
      .webp({ quality: 88 })
      .toFile(webpPath);

    await sharp(svgBuffer, { density: 144 })
      .resize(WIDTH, HEIGHT, { fit: 'cover' })
      .avif({ quality: 68 })
      .toFile(avifPath);

    console.log(`Generated ${tpl.name}_thumbnail.{webp,avif}`);
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
