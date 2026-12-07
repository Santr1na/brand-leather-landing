/**
 * Генератор нейтральных плейсхолдеров «предметной съёмки».
 *
 * Рисует изделия и макро-фактуры векторно (SVG) и сохраняет их как JPG
 * в /photos — ту же папку, куда позже кладутся реальные фотографии.
 * Затем `npm run images` превращает всё содержимое /photos в WebP-набор
 * для сайта. Чтобы заменить заглушку — положите фото с тем же именем
 * в /photos и запустите `npm run images`.
 *
 * Запуск: npm run placeholders
 */
import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';

const OUT = path.resolve('photos');
const only = process.argv[2]; // необязательный фильтр по имени

/* ---------------------------------------------------------------- helpers */

const rr = (x, y, w, h, r) =>
  `M${x + r},${y} H${x + w - r} A${r},${r} 0 0 1 ${x + w},${y + r} V${y + h - r} A${r},${r} 0 0 1 ${x + w - r},${y + h} H${x + r} A${r},${r} 0 0 1 ${x},${y + h - r} V${y + r} A${r},${r} 0 0 1 ${x + r},${y} Z`;

const defs = ({ freq = 0.16, scale = 1.4, seed = 4 } = {}) => `
<defs>
  <linearGradient id="bgL" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#E7E3DB"/><stop offset="1" stop-color="#D3CEC4"/>
  </linearGradient>
  <linearGradient id="bgD" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#1F1E1C"/><stop offset="1" stop-color="#0E0E0D"/>
  </linearGradient>
  <radialGradient id="poolL" cx=".5" cy=".42" r=".55">
    <stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="poolD" cx=".5" cy=".45" r=".55">
    <stop offset="0" stop-color="#3a3733" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="vignette" cx=".5" cy=".5" r=".72">
    <stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/>
  </radialGradient>
  <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#fff" stop-opacity=".20"/>
    <stop offset=".45" stop-color="#fff" stop-opacity="0"/>
    <stop offset="1" stop-color="#000" stop-opacity=".42"/>
  </linearGradient>
  <linearGradient id="sheenV" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fff" stop-opacity=".16"/>
    <stop offset=".5" stop-color="#fff" stop-opacity="0"/>
    <stop offset="1" stop-color="#000" stop-opacity=".38"/>
  </linearGradient>
  <linearGradient id="metal" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#EFEDE8"/><stop offset=".3" stop-color="#8E8B86"/>
    <stop offset=".52" stop-color="#DAD7D0"/><stop offset=".78" stop-color="#5E5C58"/>
    <stop offset="1" stop-color="#B9B6AF"/>
  </linearGradient>
  <linearGradient id="foldL" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset="1" stop-color="#000" stop-opacity="0"/>
  </linearGradient>
  <filter id="grain" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="4" seed="${seed}" result="n"/>
    <feDiffuseLighting in="n" surfaceScale="${scale}" lighting-color="#fff" result="l">
      <feDistantLight azimuth="225" elevation="58"/>
    </feDiffuseLighting>
    <feComposite in="SourceGraphic" in2="l" operator="arithmetic" k1="1.18" k2="0" k3="0" k4="0" result="m"/>
    <feComposite in="m" in2="SourceAlpha" operator="in"/>
  </filter>
  <filter id="paper" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="11"/>
    <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .07 0"/>
  </filter>
  <filter id="b4" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4"/></filter>
  <filter id="b12" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="12"/></filter>
  <filter id="b40" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="40"/></filter>
</defs>`;

const leather = ({ d, color, thread, stitch, dash = '9 7', sw = 2.6, shadow = [10, 22, 'b12', 0.34], sheen = 'sheen', edge = true }) => `
<g>
  ${shadow ? `<path d="${d}" fill="#000" opacity="${shadow[3]}" transform="translate(${shadow[0]},${shadow[1]})" filter="url(#${shadow[2]})"/>` : ''}
  <path d="${d}" fill="${color}" filter="url(#grain)"/>
  <path d="${d}" fill="url(#${sheen})"/>
  ${edge ? `<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="2"/>` : ''}
  ${stitch ? `<path d="${stitch}" fill="none" stroke="${thread}" stroke-width="${sw}" stroke-dasharray="${dash}" stroke-linecap="round"/>` : ''}
</g>`;

const metalRing = (cx, cy, r, w) => `
  <circle cx="${cx + 4}" cy="${cy + 10}" r="${r}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="${w}" filter="url(#b4)"/>
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="url(#metal)" stroke-width="${w}"/>
  <circle cx="${cx}" cy="${cy}" r="${r + w / 2 - 1}" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="1.5"/>`;

const floor = (cx, cy, rx, ry, op = 0.28) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#000" opacity="${op}" filter="url(#b40)"/>`;

const backdrop = (W, H, dark) => `
  <rect width="${W}" height="${H}" fill="url(#${dark ? 'bgD' : 'bgL'})"/>
  <rect width="${W}" height="${H}" fill="url(#${dark ? 'poolD' : 'poolL'})"/>
  <rect width="${W}" height="${H}" filter="url(#paper)"/>`;

/* ---------------------------------------------------------- product art */
/* Все изделия рисуются в системе координат 1000 × 1250 (4:5). */

const P = {
  cardholder: (c) => `
    ${floor(500, 800, 270, 26)}
    ${leather({ d: rr(270, 470, 460, 310, 16), color: c.color, thread: c.thread, stitch: rr(285, 485, 430, 280, 7) })}
    ${leather({ d: `M270,515 H730 V764 A16,16 0 0 1 714,780 H286 A16,16 0 0 1 270,764 Z`, color: c.color, shadow: [0, -4, 'b4', 0.45], edge: true })}
    ${leather({ d: `M270,565 H452 A48,48 0 0 0 548,565 H730 V764 A16,16 0 0 1 714,780 H286 A16,16 0 0 1 270,764 Z`, color: c.color, thread: c.thread, stitch: `M285,580 V757 A8,8 0 0 0 293,765 H707 A8,8 0 0 0 715,757 V580`, shadow: [0, -5, 'b4', 0.5] })}`,

  wallet: (c) => `
    ${floor(500, 870, 300, 30)}
    ${leather({ d: rr(230, 450, 540, 400, 18), color: c.color, thread: c.thread, stitch: `M262,468 H744 A8,8 0 0 1 752,476 V824 A8,8 0 0 1 744,832 H262` })}
    <path d="${rr(230, 450, 60, 400, 18)}" fill="url(#foldL)"/>
    <rect x="642" y="792" width="72" height="12" fill="#000" opacity=".28"/>
    <rect x="642" y="804" width="72" height="2" fill="#fff" opacity=".12"/>`,

  belt: (c) => `
    ${leather({ d: `M455,200 H545 V1040 Q545,1060 530,1075 L512,1093 Q500,1102 488,1093 L470,1075 Q455,1060 455,1040 Z`, color: c.color, thread: c.thread, stitch: `M469,392 V830 M531,392 V830`, sheen: 'sheen' })}
    ${[870, 912, 954, 996, 1038].map((y) => `<circle cx="500" cy="${y}" r="8" fill="#070707"/><path d="M492,${y + 2} A8,8 0 0 0 508,${y + 2}" stroke="#fff" stroke-opacity=".18" stroke-width="2" fill="none"/>`).join('')}
    ${leather({ d: rr(440, 330, 120, 46, 8), color: c.color, shadow: [6, 12, 'b4', 0.5] })}
    <path d="${rr(410, 170, 180, 130, 16)}" fill="none" stroke="#000" stroke-opacity=".4" stroke-width="18" transform="translate(6,14)" filter="url(#b4)"/>
    <path d="${rr(410, 170, 180, 130, 16)}" fill="none" stroke="url(#metal)" stroke-width="18"/>
    <rect x="494" y="176" width="12" height="150" rx="5" fill="url(#metal)"/>`,

  tote: (c) => `
    ${floor(500, 1010, 330, 34)}
    <path d="M405,522 C405,330 595,330 595,522" fill="none" stroke="${c.color}" stroke-width="30" opacity=".75" filter="url(#grain)"/>
    <path d="M405,522 C405,330 595,330 595,522" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="30"/>
    ${leather({ d: `M265,520 H735 L775,985 Q778,1010 752,1010 H248 Q222,1010 225,985 Z`, color: c.color, thread: c.thread, stitch: `M270,552 H730` })}
    <path d="M292,528 L258,1000 M708,528 L742,1000" stroke="#000" stroke-opacity=".22" stroke-width="3"/>
    <path d="M375,524 C375,282 625,282 625,524" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="32" transform="translate(6,14)" filter="url(#b12)"/>
    <path d="M375,524 C375,282 625,282 625,524" fill="none" stroke="${c.color}" stroke-width="32" filter="url(#grain)"/>
    <path d="M375,524 C375,282 625,282 625,524" fill="none" stroke="url(#sheenV)" stroke-width="32"/>
    ${[375, 625].map((x) => `${leather({ d: rr(x - 26, 520, 52, 80, 6), color: c.color, shadow: [2, 8, 'b4', 0.4] })}<circle cx="${x}" cy="572" r="7" fill="url(#metal)"/>`).join('')}`,

  cover: (c) => `
    ${floor(500, 880, 220, 26)}
    ${leather({ d: rr(330, 380, 340, 480, 12), color: c.color, thread: c.thread, stitch: rr(346, 396, 308, 448, 6) })}
    <path d="${rr(330, 380, 26, 480, 12)}" fill="url(#foldL)"/>
    <circle cx="500" cy="780" r="15" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="3"/>
    <circle cx="500" cy="782" r="15" fill="none" stroke="#fff" stroke-opacity=".1" stroke-width="2"/>`,

  keyholder: (c) => `
    ${floor(500, 920, 120, 22)}
    ${metalRing(500, 420, 74, 14)}
    ${leather({ d: rr(462, 478, 76, 430, 38), color: c.color, thread: c.thread, stitch: rr(476, 612, 48, 278, 24) })}
    ${leather({ d: rr(468, 478, 64, 170, 32), color: c.color, shadow: [0, 8, 'b4', 0.45] })}
    <circle cx="500" cy="580" r="13" fill="url(#metal)"/>
    <circle cx="500" cy="580" r="5" fill="#000" opacity=".35"/>`,

  longwallet: (c) => `
    ${floor(500, 830, 330, 28)}
    ${leather({ d: rr(200, 520, 600, 300, 14), color: c.color, thread: c.thread, stitch: rr(214, 534, 572, 272, 6) })}
    ${leather({ d: `M200,534 A14,14 0 0 1 214,520 H786 A14,14 0 0 1 800,534 V680 Q800,700 780,700 H220 Q200,700 200,680 Z`, color: c.color, thread: c.thread, stitch: `M222,684 H778`, shadow: [0, 10, 'b4', 0.5] })}
    <circle cx="502" cy="664" r="22" fill="#000" opacity=".4" filter="url(#b4)"/>
    <circle cx="500" cy="660" r="20" fill="url(#metal)"/>
    <circle cx="500" cy="660" r="9" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="2"/>`,

  crossbody: (c) => `
    ${floor(500, 950, 300, 30)}
    <path d="M300,575 L372,-10 M700,575 L628,-10" stroke="#000" stroke-opacity=".35" stroke-width="26" transform="translate(6,10)" filter="url(#b12)"/>
    <path d="M300,575 L372,-10 M700,575 L628,-10" stroke="${c.color}" stroke-width="24" filter="url(#grain)"/>
    <path d="M300,575 L372,-10 M700,575 L628,-10" stroke="#fff" stroke-opacity=".06" stroke-width="24"/>
    ${leather({ d: rr(260, 560, 480, 380, 26), color: c.color, thread: c.thread, stitch: rr(276, 576, 448, 348, 14) })}
    ${leather({ d: `M260,586 A26,26 0 0 1 286,560 H714 A26,26 0 0 1 740,586 V780 Q740,830 690,830 H310 Q260,830 260,780 Z`, color: c.color, thread: c.thread, stitch: `M276,592 V778 Q276,814 312,814 H688 Q724,814 724,778 V592`, shadow: [0, 14, 'b12', 0.55] })}
    ${[300, 700].map((x) => metalRing(x, 572, 16, 7)).join('')}
    <rect x="472" y="804" width="56" height="44" rx="6" fill="#000" opacity=".45" filter="url(#b4)"/>
    <rect x="470" y="798" width="60" height="44" rx="6" fill="url(#metal)"/>
    <rect x="482" y="810" width="36" height="20" rx="3" fill="#000" opacity=".25"/>`,
};

const COLORS = {
  black: { color: '#1A1918', thread: '#4A4744' },
  espresso: { color: '#33261F', thread: '#5E4A3D' },
  tobacco: { color: '#6A4630', thread: '#A07A5C' },
  brown: { color: '#4A3426', thread: '#7A6050' },
  graphite: { color: '#2A2827', thread: '#55524F' },
  natural: { color: '#9A7457', thread: '#C9AE95' },
};

/* id, рисунок, цвет, кадр общего плана, кадр детали (x y w h, всегда 4:5) */
const PRODUCTS = [
  ['obj-001', 'cardholder', 'black', '170 290 660 825', '560 600 240 300'],
  ['obj-002', 'wallet', 'espresso', '130 290 740 925', '560 620 240 300'],
  ['obj-003', 'belt', 'black', '100 120 800 1000', '380 140 240 300'],
  ['obj-004', 'tote', 'tobacco', '120 230 760 950', '300 300 320 400'],
  ['obj-005', 'cover', 'graphite', '210 310 580 725', '420 660 240 300'],
  ['obj-006', 'keyholder', 'brown', '250 300 500 625', '380 330 240 300'],
  ['obj-007', 'longwallet', 'black', '130 330 740 925', '420 580 240 300'],
  ['obj-008', 'crossbody', 'espresso', '110 110 780 975', '400 700 240 300'],
];

/* ---------------------------------------------------------- scenes */

const svg = (W, H, vb, body, opts) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${vb}">${defs(opts)}${body}</svg>`;

const productScene = (kind, colorKey, dark, vb = '0 0 1000 1250', W = 1600, H = 2000, opts) => {
  const [vx, vy, vw, vh] = vb.split(' ').map(Number);
  return svg(W, H, vb, `<g>${backdrop(1000, 1250, dark).replace(/width="1000" height="1250"/g, `x="${vx}" y="${vy}" width="${vw}" height="${vh}"`)}</g>${P[kind](COLORS[colorKey])}`, opts);
};

const full = (W, H, body, opts) => svg(W, H, `0 0 ${W} ${H}`, body, opts);

/* Макро-фактуры (1600 × 1600) */
const MACRO = {
  'materials/mat-01': () =>
    full(1600, 1600, `<rect width="1600" height="1600" fill="#3B2A20" filter="url(#grain)"/>
      <rect width="1600" height="1600" fill="url(#sheen)" opacity=".7"/><rect width="1600" height="1600" fill="url(#vignette)"/>`, { freq: 0.028, scale: 2.4, seed: 7 }),

  'materials/mat-02': () => stitchMacro('#1C1A19', '#4A3426', '#CDBFAD'),

  'materials/mat-03': () =>
    full(1600, 1600, `
      <rect width="1600" height="1600" fill="#141312"/>
      <path d="M0,0 H1600 V700 L0,640 Z" fill="#2B211B" filter="url(#grain)"/>
      <path d="M0,0 H1600 V700 L0,640 Z" fill="url(#sheenV)"/>
      <linearGradient id="edgeG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#7A5C47"/><stop offset=".18" stop-color="#4A3426"/>
        <stop offset=".55" stop-color="#2A1F18"/><stop offset="1" stop-color="#0E0B09"/>
      </linearGradient>
      <path d="M0,640 L1600,700 V1080 L0,1000 Z" fill="url(#edgeG)"/>
      <path d="M0,640 L1600,700 V1080 L0,1000 Z" fill="#000" opacity=".25" filter="url(#grain)"/>
      <path d="M0,760 L1600,826 M0,880 L1600,950" stroke="#000" stroke-opacity=".35" stroke-width="3"/>
      <path d="M0,644 L1600,704" stroke="#C9A98C" stroke-opacity=".5" stroke-width="3"/>
      <rect y="1040" width="1600" height="560" fill="#0B0B0B" filter="url(#b40)"/>
      <rect width="1600" height="1600" fill="url(#vignette)"/>`, { freq: 0.03, scale: 2, seed: 2 }),

  'materials/mat-04': () =>
    full(1600, 1600, `
      <rect width="1600" height="1600" fill="#0F0E0D"/>
      <g transform="rotate(-22 800 800)">
        <rect x="-400" y="560" width="2400" height="480" fill="#000" opacity=".5" transform="translate(0,30)" filter="url(#b40)"/>
        <rect x="-400" y="560" width="2400" height="480" fill="#1E1A18" filter="url(#grain)"/>
        <rect x="-400" y="560" width="2400" height="480" fill="url(#sheenV)"/>
        <path d="M-400,600 H2000 M-400,1000 H2000" stroke="#4A4744" stroke-width="5" stroke-dasharray="22 14"/>
      </g>
      <circle cx="830" cy="790" r="420" fill="none" stroke="#000" stroke-opacity=".55" stroke-width="110" transform="translate(20,40)" filter="url(#b40)"/>
      <circle cx="830" cy="790" r="420" fill="none" stroke="url(#metal)" stroke-width="110"/>
      <circle cx="830" cy="790" r="474" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3"/>
      <path d="M520,520 A420,420 0 0 1 980,400" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="10" stroke-linecap="round" filter="url(#b4)"/>
      <rect width="1600" height="1600" fill="url(#vignette)"/>`, { freq: 0.04, scale: 1.8, seed: 5 }),

  'materials/mat-05': () =>
    full(1600, 1600, `
      <rect width="1600" height="1600" fill="#3B2A20" filter="url(#grain)"/>
      ${[0, 1, 2, 3].map((i) => leather({ d: `M-100,${380 + i * 250} H1700 V1800 H-100 Z`, color: ['#33261F', '#3B2A20', '#4A3426', '#33261F'][i], shadow: [0, -14, 'b12', 0.6], edge: true, thread: '#7A6050', stitch: i === 3 ? `M-100,${380 + i * 250 + 40} H1700` : '', dash: '26 18', sw: 5 })).join('')}
      <rect width="1600" height="1600" fill="url(#vignette)"/>`, { freq: 0.035, scale: 2, seed: 9 }),
};

function stitchMacro(base, top, thread, W = 1600, H = 1600) {
  const stitches = [];
  for (let x = -40; x < W + 80; x += 92) {
    const y = 0.47 * H + (x / W) * 60;
    stitches.push(`
      <ellipse cx="${x - 30}" cy="${y + 4}" rx="9" ry="6" fill="#000" opacity=".6"/>
      <ellipse cx="${x + 30}" cy="${y - 4}" rx="9" ry="6" fill="#000" opacity=".6"/>
      <g transform="rotate(-28 ${x} ${y})">
        <rect x="${x - 34}" y="${y - 10}" width="68" height="20" rx="10" fill="#000" opacity=".5" transform="translate(4,8)" filter="url(#b4)"/>
        <rect x="${x - 34}" y="${y - 10}" width="68" height="20" rx="10" fill="${thread}"/>
        <rect x="${x - 30}" y="${y - 8}" width="60" height="7" rx="3.5" fill="#fff" opacity=".35"/>
        <path d="M${x - 24},${y + 6} l14,-12 M${x - 6},${y + 6} l14,-12 M${x + 12},${y + 6} l14,-12" stroke="#000" stroke-opacity=".18" stroke-width="3"/>
      </g>`);
  }
  return full(W, H, `
    <rect width="${W}" height="${H}" fill="${base}" filter="url(#grain)"/>
    <path d="M-50,${0.3 * H} L${W + 50},${0.33 * H} V-50 H-50 Z" fill="#000" opacity=".6" transform="translate(0,26)" filter="url(#b12)"/>
    <path d="M-50,${0.3 * H} L${W + 50},${0.33 * H} V-50 H-50 Z" fill="${top}" filter="url(#grain)"/>
    <path d="M-50,${0.3 * H} L${W + 50},${0.33 * H}" stroke="#C9A98C" stroke-opacity=".35" stroke-width="4"/>
    ${stitches.join('')}
    <rect width="${W}" height="${H}" fill="url(#sheen)" opacity=".6"/>
    <rect width="${W}" height="${H}" fill="url(#vignette)"/>`, { freq: 0.03, scale: 2.2, seed: 3 });
}

/* Мастерская / материалы */
const WORKSHOP = {
  'workshop/workshop-01': () => {
    const W = 2400, H = 1600;
    const ticks = Array.from({ length: 60 }, (_, i) => `<line x1="${40 + i * 24}" y1="0" x2="${40 + i * 24}" y2="${i % 5 ? 26 : 46}" stroke="#2a2927" stroke-width="3"/>`).join('');
    return full(W, H, `
      <rect width="${W}" height="${H}" fill="#191816"/>
      <rect width="${W}" height="${H}" filter="url(#paper)"/>
      ${leather({ d: 'M180,260 C420,140 900,220 1240,170 C1600,120 1980,250 2140,420 C2260,640 2180,980 2230,1240 C2150,1460 1700,1440 1300,1480 C900,1520 520,1440 300,1380 C120,1200 180,900 140,700 C110,520 120,360 180,260 Z', color: '#5A3E2C', shadow: [14, 30, 'b40', 0.7], edge: false })}
      ${[[620, 420, 520, 330, -6], [1260, 640, 420, 560, 8], [520, 900, 600, 300, 3]].map(([x, y, w, h, r]) => `
        <g transform="rotate(${r} ${x + w / 2} ${y + h / 2})">
          <rect x="${x + 8}" y="${y + 14}" width="${w}" height="${h}" fill="#000" opacity=".35" filter="url(#b12)"/>
          <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#E8E5DE"/>
          <rect x="${x + 28}" y="${y + 28}" width="${w - 56}" height="${h - 56}" fill="none" stroke="#858585" stroke-width="3" stroke-dasharray="14 10"/>
          <line x1="${x + w / 2}" y1="${y + 40}" x2="${x + w / 2}" y2="${y + h - 40}" stroke="#594537" stroke-width="2"/>
        </g>`).join('')}
      <g transform="rotate(-14 1500 1180)">
        <rect x="900" y="1150" width="1480" height="96" fill="#000" opacity=".5" transform="translate(10,22)" filter="url(#b12)"/>
        <rect x="900" y="1150" width="1480" height="96" fill="url(#metal)"/>
        <g transform="translate(900,1150)">${ticks}</g>
      </g>
      <circle cx="1960" cy="460" r="150" fill="#000" opacity=".55" transform="translate(12,26)" filter="url(#b12)"/>
      <circle cx="1960" cy="460" r="150" fill="#CDBFAD"/>
      ${[130, 110, 90, 70].map((r) => `<circle cx="1960" cy="460" r="${r}" fill="none" stroke="#000" stroke-opacity=".12" stroke-width="3"/>`).join('')}
      <circle cx="1960" cy="460" r="44" fill="#2a2522"/>
      <rect width="${W}" height="${H}" fill="url(#vignette)"/>`, { freq: 0.08, scale: 1.6, seed: 12 });
  },

  'workshop/workshop-02': () => {
    const cols = ['#9A7457', '#6A4630', '#4A3426', '#33261F', '#1A1918'];
    return full(1600, 2000, `
      <rect width="1600" height="2000" fill="#D8D3CA"/>
      <rect width="1600" height="2000" fill="url(#poolL)"/>
      <rect width="1600" height="2000" filter="url(#paper)"/>
      ${cols.map((c, i) => `<g transform="rotate(${-34 + i * 13} 420 1640)">${leather({ d: rr(320, 360, 400, 1340, 18), color: c, shadow: [16, 26, 'b12', 0.42], thread: '', stitch: '' })}</g>`).join('')}
      <circle cx="420" cy="1640" r="38" fill="#000" opacity=".4" filter="url(#b4)"/>
      <circle cx="420" cy="1636" r="34" fill="url(#metal)"/>
      <circle cx="420" cy="1636" r="12" fill="#000" opacity=".3"/>`, { freq: 0.1, scale: 1.5, seed: 21 });
  },
};

/* ---------------------------------------------------------- jobs */

const jobs = [];
for (const [id, kind, color, frameVb, detailVb] of PRODUCTS) {
  jobs.push([`products/${id}-1`, () => productScene(kind, color, false, frameVb)]);
  jobs.push([`products/${id}-2`, () => productScene(kind, color, false, detailVb, 1600, 2000, { freq: 0.16, scale: 1.6, seed: 4 })]);
  jobs.push([`products/${id}-3`, () => productScene(kind, color, true, frameVb)]);
}
jobs.push(['hero/hero-main', () => productScene('crossbody', 'brown', true, '110 120 780 975')]);
jobs.push(['hero/hero-detail', () => stitchMacro('#2A1F18', '#4A3426', '#CDBFAD', 1200, 1200)]);
jobs.push(['editorial/plate-01', () => productScene('tote', 'tobacco', true, '250 250 640 400', 2400, 1500)]);
jobs.push(['editorial/plate-02', () => stitchMacro('#121212', '#1F1E1C', '#E8E5DE', 1600, 2000)]);
jobs.push(['og/og-cover', () => productScene('crossbody', 'brown', true, '0 470 1000 525', 1200, 630)]);
for (const [k, fn] of Object.entries({ ...MACRO, ...WORKSHOP })) jobs.push([k, fn]);

let n = 0;
for (const [name, fn] of jobs) {
  if (only && !name.includes(only)) continue;
  const file = path.join(OUT, `${name}.jpg`);
  await fs.mkdir(path.dirname(file), { recursive: true });
  await sharp(Buffer.from(fn())).jpeg({ quality: 88, mozjpeg: true }).toFile(file);
  n++;
  process.stdout.write(`\r  ${n} · ${name}            `);
}
console.log(`\nГотово: ${n} плейсхолдеров в /photos`);
