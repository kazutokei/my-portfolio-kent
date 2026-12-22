import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, '..', 'public');

const WIDTH = 2000;
const HEIGHT = 800;

const SIFT_SCREENSHOT =
  process.env.SIFT_SCREENSHOT ||
  'C:\\Users\\Kent John\\.gemini\\antigravity\\brain\\6e0f065f-b28e-4c81-9bfc-072bfcca83cd\\scratch\\old-thumbs\\sift_sweep.png';

// Solve 8x8 linear system (Gaussian elimination with partial pivoting)
function solveLinear(A, b) {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(M[r][col]) > Math.abs(M[pivot][col])) pivot = r;
    }
    [M[col], M[pivot]] = [M[pivot], M[col]];
    const div = M[col][col];
    for (let j = col; j <= n; j++) M[col][j] /= div;
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const factor = M[r][col];
      for (let j = col; j <= n; j++) M[r][j] -= factor * M[col][j];
    }
  }
  return M.map((row) => row[n]);
}

// Compute homography mapping dst (dx,dy) -> src (sx,sy)
function computeHomography(dstPts, srcPts) {
  const A = [];
  const b = [];
  for (let i = 0; i < 4; i++) {
    const [x, y] = dstPts[i];
    const [u, v] = srcPts[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]);
    b.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]);
    b.push(v);
  }
  const [h11, h12, h13, h21, h22, h23, h31, h32] = solveLinear(A, b);
  return (x, y) => {
    const w = h31 * x + h32 * y + 1;
    return [(h11 * x + h12 * y + h13) / w, (h21 * x + h22 * y + h23) / w];
  };
}

function pointInQuad(px, py, quad) {
  // quad in CW order: TL, TR, BR, BL
  for (let i = 0; i < 4; i++) {
    const [x1, y1] = quad[i];
    const [x2, y2] = quad[(i + 1) % 4];
    const cross = (x2 - x1) * (py - y1) - (y2 - y1) * (px - x1);
    if (cross < -0.5) return false;
  }
  return true;
}

function sampleBilinear(buf, w, h, ch, u, v) {
  const x = Math.max(0, Math.min(w - 1, u));
  const y = Math.max(0, Math.min(h - 1, v));
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const x1 = Math.min(w - 1, x0 + 1);
  const y1 = Math.min(h - 1, y0 + 1);
  const fx = x - x0;
  const fy = y - y0;
  const out = [0, 0, 0, 255];
  for (let c = 0; c < 3; c++) {
    const p00 = buf[(y0 * w + x0) * ch + c];
    const p10 = buf[(y0 * w + x1) * ch + c];
    const p01 = buf[(y1 * w + x0) * ch + c];
    const p11 = buf[(y1 * w + x1) * ch + c];
    const top = p00 * (1 - fx) + p10 * fx;
    const bot = p01 * (1 - fx) + p11 * fx;
    out[c] = Math.round(top * (1 - fy) + bot * fy);
  }
  return out;
}

function fitLine(pts) {
  // Simple least-squares fit y = m*x + b
  const n = pts.length;
  let sx = 0, sy = 0, sxx = 0, sxy = 0;
  for (const [x, y] of pts) {
    sx += x; sy += y; sxx += x * x; sxy += x * y;
  }
  const denom = n * sxx - sx * sx;
  if (Math.abs(denom) < 1e-6) return { m: 0, b: sy / n };
  const m = (n * sxy - sx * sy) / denom;
  const b = (sy - m * sx) / n;
  return { m, b };
}

function fitLineX(pts) {
  // Fit x = m*y + b (for nearly vertical edges)
  const n = pts.length;
  let sx = 0, sy = 0, syy = 0, sxy = 0;
  for (const [x, y] of pts) {
    sx += x; sy += y; syy += y * y; sxy += x * y;
  }
  const denom = n * syy - sy * sy;
  if (Math.abs(denom) < 1e-6) return { m: 0, b: sx / n };
  const m = (n * sxy - sx * sy) / denom;
  const b = (sx - m * sy) / n;
  return { m, b };
}

function intersect(lineY, lineX) {
  // y = m1*x + b1, x = m2*y + b2
  const y = (lineY.m * lineX.b + lineY.b) / (1 - lineY.m * lineX.m);
  const x = lineX.m * y + lineX.b;
  return [x, y];
}

function buildBackgroundSvg() {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0b0b0d"/>
      <stop offset="52%" stop-color="#141417"/>
      <stop offset="100%" stop-color="#1d1812"/>
    </linearGradient>
    <radialGradient id="amberGlow" cx="52%" cy="46%" r="44%">
      <stop offset="0%" stop-color="#e5a93c" stop-opacity="0.22"/>
      <stop offset="55%" stop-color="#e5a93c" stop-opacity="0.06"/>
      <stop offset="100%" stop-color="#e5a93c" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="mintGlow" cx="18%" cy="76%" r="32%">
      <stop offset="0%" stop-color="#4cc38a" stop-opacity="0.10"/>
      <stop offset="100%" stop-color="#4cc38a" stop-opacity="0"/>
    </radialGradient>
    <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#ededed" stroke-opacity="0.04" stroke-width="1"/>
    </pattern>
    <radialGradient id="floorShadow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#000000" stop-opacity="0.65"/>
      <stop offset="65%" stop-color="#000000" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="badgeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#222226"/>
      <stop offset="100%" stop-color="#131316"/>
    </linearGradient>
  </defs>

  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#bg)"/>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#grid)"/>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#amberGlow)"/>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#mintGlow)"/>

  <!-- Left giant Sift emblem badge (matching LocatR / Name Draw / AListo scale) -->
  <g transform="translate(215, 225)">
    <rect x="0" y="0" width="350" height="350" rx="84" fill="url(#badgeGrad)" stroke="#e5a93c" stroke-opacity="0.45" stroke-width="3"/>
    <rect x="18" y="18" width="314" height="314" rx="70" fill="none" stroke="#ededed" stroke-opacity="0.06" stroke-width="1.5"/>
    <!-- Sift 3-bar funnel icon -->
    <rect x="70" y="96" width="210" height="36" rx="18" fill="#e5a93c"/>
    <rect x="106" y="157" width="138" height="36" rx="18" fill="#ededed"/>
    <rect x="142" y="218" width="66" height="36" rx="18" fill="#4cc38a"/>
  </g>

  <!-- Giant right wordmark behind the laptop (matching iREQUEST / LocatR / Name Draw / AListo) -->
  <g>
    <text x="1185" y="512" font-family="'Segoe UI', Arial, sans-serif" font-size="330" font-weight="800" letter-spacing="-10" fill="#ededed">Sift</text>
    <!-- Amber accent dot centered directly over the lowercase 'i' dot -->
    <circle cx="1410" cy="296" r="28" fill="#e5a93c"/>
    <!-- Subtitle echoing LocatR's 'Locator System' -->
    <text x="1198" y="592" font-family="'Segoe UI', Arial, sans-serif" font-size="48" font-weight="600" letter-spacing="1.2" fill="#a1a1a6">Local File Triage</text>
  </g>

  <!-- Subtle floor ambient shadow beneath the 3D laptop -->
  <ellipse cx="1040" cy="655" rx="470" ry="38" fill="url(#floorShadow)"/>
</svg>`;
}

async function run() {
  const donorPath = path.join(PUBLIC_DIR, 'alisto_thumbnail.webp');
  const { data: donor, info: dInfo } = await sharp(donorPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const dw = dInfo.width;
  const dh = dInfo.height;
  const dc = dInfo.channels;

  const isDark = (x, y) => {
    const i = (y * dw + x) * dc;
    const r = donor[i], g = donor[i + 1], b = donor[i + 2];
    const luma = 0.299 * r + 0.587 * g + 0.114 * b;
    return luma < 88;
  };

  const isBezel = (x, y) => {
    const i = (y * dw + x) * dc;
    const r = donor[i], g = donor[i + 1], b = donor[i + 2];
    const luma = 0.299 * r + 0.587 * g + 0.114 * b;
    return luma < 90 && Math.abs(r - b) < 28;
  };

  // Detect INNER screen boundary accurately by scanning inward from OUTSIDE the laptop bezel
  const topPts = [];
  for (let x = 660; x <= 1120; x += 20) {
    let y = 115;
    while (y < 200 && !isBezel(x, y)) y++; // outer bezel top
    while (y < 200 && isBezel(x, y)) y++;  // inner screen top
    if (y < 200) topPts.push([x, y - 1]);
  }
  const botPts = [];
  for (let x = 660; x <= 1120; x += 20) {
    let y = 550;
    while (y < 645 && !isBezel(x, y)) y++; // inner screen bottom
    if (y < 645) botPts.push([x, y]);
  }
  const leftPts = [];
  for (let y = 190; y <= 540; y += 20) {
    let x = 595;
    while (x < 650 && !isBezel(x, y)) x++; // outer bezel left
    while (x < 650 && isBezel(x, y)) x++;  // inner screen left
    if (x < 650) leftPts.push([x - 1, y]);
  }
  const rightPts = [];
  for (let y = 190; y <= 540; y += 20) {
    let x = 1185;
    while (x > 1130 && !isBezel(x, y)) x--; // outer bezel right
    while (x > 1130 && isBezel(x, y)) x--;  // inner screen right
    if (x > 1130) rightPts.push([x + 1, y]);
  }

  const topLine = fitLine(topPts);
  const botLine = fitLine(botPts);
  const leftLine = fitLineX(leftPts);
  const rightLine = fitLineX(rightPts);

  const TL = intersect(topLine, leftLine);
  const TR = intersect(topLine, rightLine);
  const BR = intersect(botLine, rightLine);
  const BL = intersect(botLine, leftLine);

  console.log('Detected inner screen quad:', {
    TL: TL.map((v) => v.toFixed(1)),
    TR: TR.map((v) => v.toFixed(1)),
    BR: BR.map((v) => v.toFixed(1)),
    BL: BL.map((v) => v.toFixed(1)),
  });

  // Slight 0.5px tuck inside the bezel so rounded lid corners stay crisp
  const expandQuad = [
    [TL[0] + 2, TL[1] + 2],
    [TR[0] - 1, TR[1] + 1],
    [BR[0] - 1, BR[1] - 1],
    [BL[0] + 1, BL[1] - 1],
  ];

  // Extract dark laptop chassis mask (flood-fill from bezel/base dark pixels)
  const visited = new Uint8Array(dw * dh);
  const mask = new Uint8Array(dw * dh);
  const queue = [];

  const seed = (x, y) => {
    const idx = y * dw + x;
    if (!visited[idx] && isDark(x, y)) {
      visited[idx] = 1;
      queue.push(idx);
    }
  };
  // Seed along top bezel, left bezel, and keyboard base
  for (let x = 640; x <= 1120; x += 20) seed(x, Math.round(topLine.m * x + topLine.b) - 3);
  for (let y = 180; y <= 580; y += 20) seed(Math.round(leftLine.m * y + leftLine.b) - 3, y);
  seed(900, 625);
  seed(1100, 620);
  seed(1250, 610);

  let head = 0;
  while (head < queue.length) {
    const idx = queue[head++];
    const x = idx % dw;
    const y = (idx - x) / dw;
    mask[idx] = 1;
    const neighbors = [
      [x - 1, y],
      [x + 1, y],
      [x, y - 1],
      [x, y + 1],
    ];
    for (const [nx, ny] of neighbors) {
      if (nx < 595 || nx > 1500 || ny < 120 || ny > 685) continue;
      const nIdx = ny * dw + nx;
      if (visited[nIdx]) continue;
      // Only include dark laptop body pixels (ignore bright screen interior & sky exterior)
      if (isDark(nx, ny)) {
        visited[nIdx] = 1;
        queue.push(nIdx);
      }
    }
  }

  // Also ensure the thin aluminum/dark hinge strip & bezel pixels inside the screen quad stay clear
  const chassis = Buffer.alloc(dw * dh * 4, 0);
  for (let y = 120; y <= 685; y++) {
    for (let x = 595; x <= 1500; x++) {
      const idx = y * dw + x;
      if (!mask[idx]) continue;
      const i = idx * 4;
      const di = idx * dc;
      // Subtle edge detection for crisp dark chassis
      const hasEmptyNeighbor =
        !mask[idx - 1] || !mask[idx + 1] || !mask[idx - dw] || !mask[idx + dw];
      // Slight rim boost on outer top/left lid edges so the matte laptop pops on dark studio bg
      const isUpperOuterEdge =
        hasEmptyNeighbor && !pointInQuad(x, y, expandQuad) && (y < 600);
      if (isUpperOuterEdge) {
        chassis[i] = Math.min(255, donor[di] + 34);
        chassis[i + 1] = Math.min(255, donor[di + 1] + 32);
        chassis[i + 2] = Math.min(255, donor[di + 2] + 30);
        chassis[i + 3] = 215;
      } else {
        // Darken faint bright-halo pixels along edges
        const luma = 0.299 * donor[di] + 0.587 * donor[di + 1] + 0.114 * donor[di + 2];
        const scale = luma > 68 ? 0.68 : 1;
        chassis[i] = Math.round(donor[di] * scale);
        chassis[i + 1] = Math.round(donor[di + 1] * scale);
        chassis[i + 2] = Math.round(donor[di + 2] * scale);
        chassis[i + 3] = hasEmptyNeighbor ? 225 : 255;
      }
    }
  }

  // Load & warp real Sift screenshot into the exact screen quad
  const { data: scr, info: sInfo } = await sharp(SIFT_SCREENSHOT)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const sw = sInfo.width;
  const sh = sInfo.height;
  const sc = sInfo.channels;

  const invHomography = computeHomography(expandQuad, [
    [0, 0],
    [sw - 1, 0],
    [sw - 1, sh - 1],
    [0, sh - 1],
  ]);

  const screenLayer = Buffer.alloc(dw * dh * 4, 0);
  const minX = Math.max(0, Math.floor(Math.min(...expandQuad.map((p) => p[0]))));
  const maxX = Math.min(dw - 1, Math.ceil(Math.max(...expandQuad.map((p) => p[0]))));
  const minY = Math.max(0, Math.floor(Math.min(...expandQuad.map((p) => p[1]))));
  const maxY = Math.min(dh - 1, Math.ceil(Math.max(...expandQuad.map((p) => p[1]))));

  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      if (!pointInQuad(x, y, expandQuad)) continue;
      const [u, v] = invHomography(x, y);
      if (u < 0 || u > sw - 1 || v < 0 || v > sh - 1) continue;
      const [r, g, b] = sampleBilinear(scr, sw, sh, sc, u, v);
      const i = (y * dw + x) * 4;
      screenLayer[i] = r;
      screenLayer[i + 1] = g;
      screenLayer[i + 2] = b;
      screenLayer[i + 3] = 255;
    }
  }

  const bgBuf = await sharp(Buffer.from(buildBackgroundSvg(), 'utf8'), { density: 72 })
    .resize(WIDTH, HEIGHT)
    .png()
    .toBuffer();

  const composed = sharp(bgBuf).composite([
    { input: screenLayer, raw: { width: dw, height: dh, channels: 4 } },
    { input: chassis, raw: { width: dw, height: dh, channels: 4 } },
  ]);

  const outWebp = path.join(PUBLIC_DIR, 'sift_thumbnail.webp');
  const outAvif = path.join(PUBLIC_DIR, 'sift_thumbnail.avif');

  await composed.clone().webp({ quality: 88 }).toFile(outWebp);
  await composed.clone().avif({ quality: 68 }).toFile(outAvif);

  console.log('Generated sift_thumbnail.{webp,avif} at 2000x800');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
