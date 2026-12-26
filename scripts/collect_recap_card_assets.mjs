import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const emblemDir = join(root, 'public', 'recap', 'emblems')
const badgeDir = join(root, 'public', 'recap', 'badges')

const KBO_EMBLEM_BASE =
  'https://6ptotvmi5753.edge.naverncp.com/KBO_IMAGE/KBOHome/resources/images/emblem/regular'

const EMBLEMS = [
  ['HH', `${KBO_EMBLEM_BASE}/2025/HH.png`],
  ['LG', `${KBO_EMBLEM_BASE}/2022/LG.png`],
  ['OB', `${KBO_EMBLEM_BASE}/2025/OB.png`],
  ['HT', `${KBO_EMBLEM_BASE}/2022/HT.png`],
  ['LT', `${KBO_EMBLEM_BASE}/2022/LT.png`],
  ['SS', `${KBO_EMBLEM_BASE}/2022/SS.png`],
  ['WO', `${KBO_EMBLEM_BASE}/2022/WO.png`],
  ['SK', `${KBO_EMBLEM_BASE}/2024/SK.png`],
  ['KT', `${KBO_EMBLEM_BASE}/2022/KT.png`],
  ['NC', `${KBO_EMBLEM_BASE}/2022/NC.png`],
]

const BADGES = {
  crown: { metal: 'gold', glyph: 'crown' },
  rain: { metal: 'blue', glyph: 'rain' },
  ticket: { metal: 'orange', glyph: 'ticket' },
  podium: { metal: 'purple', glyph: 'podium' },
  'podium-ticket': { metal: 'teal', glyph: 'ticket' },
  'calendar-peak': { metal: 'cyan', glyph: 'calendar' },
  'calendar-five': { metal: 'indigo', glyph: 'calendar' },
  weekend: { metal: 'yellow', glyph: 'sun' },
  series: { metal: 'rose', glyph: 'series' },
  'week-six': { metal: 'pink', glyph: 'series' },
  'win-two': { metal: 'lime', glyph: 'check' },
  'win-three': { metal: 'green', glyph: 'check' },
  'win-four': { metal: 'red', glyph: 'flame' },
  'attend-two': { metal: 'sky', glyph: 'ball' },
  'attend-three': { metal: 'blue', glyph: 'ball' },
  'attend-five': { metal: 'navy', glyph: 'ball' },
  'hunt-LG': { metal: 'crimson', glyph: 'twins' },
  'hunt-두산': { metal: 'navy', glyph: 'bear' },
  'hunt-KIA': { metal: 'red', glyph: 'tiger' },
  'hunt-롯데': { metal: 'sky', glyph: 'gull' },
  'hunt-삼성': { metal: 'blue', glyph: 'lion' },
  'hunt-키움': { metal: 'maroon', glyph: 'hero' },
  'hunt-SSG': { metal: 'red', glyph: 'dog' },
  'hunt-KT': { metal: 'black', glyph: 'wizard' },
  'hunt-NC': { metal: 'gold', glyph: 'dino' },
  'master-hunter': { metal: 'orange', glyph: 'trophy' },
  opening: { metal: 'green', glyph: 'flag' },
  finale: { metal: 'purple', glyph: 'flag' },
  'first-win': { metal: 'gold', glyph: 'check' },
  ten: { metal: 'silver', glyph: 'ten' },
  twenty: { metal: 'orange', glyph: 'twenty' },
  thirty: { metal: 'gold', glyph: 'thirty' },
  seventy: { metal: 'yellow', glyph: 'star' },
  eighty: { metal: 'gold', glyph: 'star' },
  undefeated: { metal: 'rainbow', glyph: 'shield' },
  stadiums: { metal: 'teal', glyph: 'stadium' },
  'nine-teams': { metal: 'indigo', glyph: 'shield' },
  home: { metal: 'orange', glyph: 'home' },
  away: { metal: 'cyan', glyph: 'away' },
  'weekend-warrior': { metal: 'yellow', glyph: 'sun' },
  weekday: { metal: 'slate', glyph: 'calendar' },
  blowout: { metal: 'red', glyph: 'flame' },
  close: { metal: 'amber', glyph: 'star' },
  draw: { metal: 'slate', glyph: 'draw' },
  daejeon: { metal: 'orange', glyph: 'home', emblem: 'HH' },
  jamsil: { metal: 'navy', glyph: 'away' },
  'perfect-home': { metal: 'green', glyph: 'shield' },
  'perfect-weekend': { metal: 'yellow', glyph: 'sun' },
}

const METAL = {
  gold: { outer: ['#f8e7b0', '#c9a227', '#7a5a12', '#f3d98a'], inner: ['#3a2a0c', '#1a1408'], ink: '#f6e7b4' },
  silver: { outer: ['#f4f7fb', '#b7c0cc', '#6d7684', '#e8edf3'], inner: ['#1c2430', '#0d121a'], ink: '#e8eef6' },
  blue: { outer: ['#bfdbfe', '#3b82f6', '#1d4ed8', '#93c5fd'], inner: ['#0f2748', '#081526'], ink: '#dbeafe' },
  navy: { outer: ['#c7d2fe', '#3730a3', '#1e1b4b', '#818cf8'], inner: ['#14143a', '#0b0b1c'], ink: '#e0e7ff' },
  green: { outer: ['#bbf7d0', '#22c55e', '#166534', '#86efac'], inner: ['#0f2a18', '#08160e'], ink: '#dcfce7' },
  yellow: { outer: ['#fef08a', '#eab308', '#a16207', '#fde047'], inner: ['#2a2408', '#161204'], ink: '#fef9c3' },
  orange: { outer: ['#fed7aa', '#f97316', '#c2410c', '#fdba74'], inner: ['#2a1408', '#160c06'], ink: '#ffedd5' },
  red: { outer: ['#fecaca', '#ef4444', '#991b1b', '#fca5aa'], inner: ['#2a1010', '#160808'], ink: '#fee2e2' },
  purple: { outer: ['#e9d5ff', '#a855f7', '#6b21a8', '#d8b4fe'], inner: ['#241038', '#12081c'], ink: '#f3e8ff' },
  teal: { outer: ['#99f6e4', '#14b8a6', '#0f766e', '#5eead4'], inner: ['#0c2a28', '#071614'], ink: '#ccfbf1' },
  cyan: { outer: ['#a5f3fc', '#06b6d4', '#0e7490', '#67e8f9'], inner: ['#0c2430', '#07141a'], ink: '#cffafe' },
  indigo: { outer: ['#c7d2fe', '#6366f1', '#3730a3', '#a5b4fc'], inner: ['#16143a', '#0c0b1c'], ink: '#e0e7ff' },
  rose: { outer: ['#fecdd3', '#f43f5e', '#9f1239', '#fda4af'], inner: ['#2a1018', '#16080c'], ink: '#ffe4e6' },
  pink: { outer: ['#fbcfe8', '#ec4899', '#9d174d', '#f9a8d4'], inner: ['#2a1020', '#160810'], ink: '#fce7f3' },
  lime: { outer: ['#d9f99d', '#84cc16', '#3f6212', '#bef264'], inner: ['#1a2a0c', '#0e1606'], ink: '#ecfccb' },
  sky: { outer: ['#bae6fd', '#0ea5e9', '#0369a1', '#7dd3fc'], inner: ['#0c2434', '#07141c'], ink: '#e0f2fe' },
  crimson: { outer: ['#fecaca', '#dc2626', '#7f1d1d', '#f87171'], inner: ['#2a0c0c', '#140606'], ink: '#fee2e2' },
  maroon: { outer: ['#fecdd3', '#9f1239', '#4c0519', '#fb7185'], inner: ['#2a0c14', '#14060a'], ink: '#ffe4e6' },
  black: { outer: ['#e5e7eb', '#6b7280', '#111827', '#d1d5db'], inner: ['#111827', '#030712'], ink: '#f3f4f6' },
  amber: { outer: ['#fde68a', '#f59e0b', '#b45309', '#fcd34d'], inner: ['#2a1c08', '#161004'], ink: '#fef3c7' },
  slate: { outer: ['#e2e8f0', '#64748b', '#334155', '#cbd5e1'], inner: ['#1e293b', '#0f172a'], ink: '#f1f5f9' },
  rainbow: { outer: ['#f472b6', '#facc15', '#34d399', '#60a5fa'], inner: ['#1e1b4b', '#0f172a'], ink: '#fef9c3' },
}

const glyphMarkup = (glyph, ink) => {
  const stroke = `stroke="${ink}" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"`
  const fill = `fill="${ink}"`
  if (glyph === 'crown') {
    return `<path ${fill} d="M22 46 L28 28 L40 38 L48 22 L56 38 L68 28 L74 46 Z"/>`
  }
  if (glyph === 'ticket') {
    return `<rect x="26" y="32" width="44" height="28" rx="2" ${stroke}/><path ${stroke} d="M48 32 V60"/>`
  }
  if (glyph === 'calendar') {
    return `<rect x="28" y="30" width="40" height="34" rx="2" ${stroke}/><path ${stroke} d="M28 40 H68 M38 26 V34 M58 26 V34"/>`
  }
  if (glyph === 'check') {
    return `<path ${stroke} d="M30 48 L42 60 L68 32"/>`
  }
  if (glyph === 'ball') {
    return `<circle cx="48" cy="48" r="16" ${stroke}/><path ${stroke} d="M36 40 Q48 48 36 56 M60 40 Q48 48 60 56"/>`
  }
  if (glyph === 'hunt') {
    return `<path ${fill} d="M48 24 L68 62 H28 Z"/>`
  }
  if (glyph === 'twins') {
    return `<circle cx="36" cy="34" r="7" ${fill}/><circle cx="60" cy="34" r="7" ${fill}/><path ${fill} d="M26 62 Q36 46 46 62 Z M50 62 Q60 46 70 62 Z"/>`
  }
  if (glyph === 'bear') {
    return `<circle cx="34" cy="32" r="7" ${fill}/><circle cx="62" cy="32" r="7" ${fill}/><circle cx="48" cy="48" r="16" ${fill}/><circle cx="42" cy="46" r="2.2" fill="#1a1408"/><circle cx="54" cy="46" r="2.2" fill="#1a1408"/><ellipse cx="48" cy="54" rx="5" ry="3.5" fill="#1a1408"/>`
  }
  if (glyph === 'tiger') {
    return `<path ${fill} d="M30 30 L36 22 L42 32 L48 20 L54 32 L60 22 L66 30 L64 58 Q48 70 32 58 Z"/><path stroke="#1a1408" stroke-width="2" d="M40 40 H44 M52 40 H56 M48 48 V54"/>`
  }
  if (glyph === 'gull') {
    return `<path ${fill} d="M22 50 Q36 34 48 46 Q60 34 74 50 Q60 46 48 58 Q36 46 22 50 Z"/><circle cx="56" cy="42" r="2" fill="#1a1408"/>`
  }
  if (glyph === 'lion') {
    return `<circle cx="48" cy="48" r="18" ${fill}/><circle cx="48" cy="50" r="11" fill="#1a1408"/><circle cx="44" cy="48" r="1.8" ${fill}/><circle cx="52" cy="48" r="1.8" ${fill}/>`
  }
  if (glyph === 'hero') {
    return `<path ${fill} d="M28 40 Q48 24 68 40 L64 58 Q48 70 32 58 Z"/><path stroke="#1a1408" stroke-width="2.4" d="M36 46 H44 M52 46 H60"/>`
  }
  if (glyph === 'rocket') {
    return `<path ${fill} d="M48 20 C58 32 60 46 56 60 H40 C36 46 38 32 48 20 Z"/><path ${fill} d="M40 60 L34 70 H44 Z M56 60 L62 70 H52 Z"/><circle cx="48" cy="40" r="4" fill="#1a1408"/>`
  }
  if (glyph === 'dog') {
    return `<ellipse cx="33" cy="34" rx="8" ry="11" ${fill}/><ellipse cx="63" cy="34" rx="8" ry="11" ${fill}/><circle cx="48" cy="50" r="16" ${fill}/><circle cx="42" cy="48" r="2.2" fill="#1a1408"/><circle cx="54" cy="48" r="2.2" fill="#1a1408"/><ellipse cx="48" cy="56" rx="4.5" ry="3.2" fill="#1a1408"/><path d="M48 59 Q48 64 44 65" stroke="#1a1408" stroke-width="1.8" fill="none" stroke-linecap="round"/>`
  }
  if (glyph === 'wizard') {
    return `<path ${fill} d="M48 18 L68 46 H28 Z"/><rect x="30" y="46" width="36" height="6" ${fill}/><circle cx="48" cy="60" r="8" ${fill}/>`
  }
  if (glyph === 'dino') {
    return `<path ${fill} d="M28 58 Q30 40 44 36 L50 24 L56 36 Q70 38 72 50 L64 50 L66 62 H58 L56 54 H40 L38 62 H30 Z"/><circle cx="60" cy="42" r="2" fill="#1a1408"/>`
  }
  if (glyph === 'trophy') {
    return `<path ${stroke} d="M34 30 H62 V42 Q62 54 48 56 Q34 54 34 42 Z"/><path ${stroke} d="M34 34 H26 Q26 46 34 46 M62 34 H70 Q70 46 62 46 M48 56 V64 M38 68 H58"/>`
  }
  if (glyph === 'rain') {
    return `<path ${stroke} d="M32 42 Q48 24 64 42"/><path ${stroke} d="M36 52 L32 62 M48 52 L44 62 M60 52 L56 62"/>`
  }
  if (glyph === 'podium') {
    return `<path ${fill} d="M28 58 H40 V42 H28 Z M42 58 H54 V30 H42 Z M56 58 H68 V48 H56 Z"/>`
  }
  if (glyph === 'sun') {
    return `<circle cx="48" cy="48" r="10" ${fill}/><path ${stroke} d="M48 26 V32 M48 64 V70 M26 48 H32 M64 48 H70 M33 33 L37 37 M59 59 L63 63 M63 33 L59 37 M37 59 L33 63"/>`
  }
  if (glyph === 'series') {
    return `<rect x="28" y="34" width="12" height="28" ${fill}/><rect x="42" y="28" width="12" height="34" ${fill}/><rect x="56" y="38" width="12" height="24" ${fill}/>`
  }
  if (glyph === 'flame') {
    return `<path ${fill} d="M48 22 C58 36 66 40 62 54 C60 62 54 68 48 70 C42 68 36 62 34 54 C30 40 40 34 48 22 Z"/>`
  }
  if (glyph === 'flag') {
    return `<path ${stroke} d="M34 24 V70"/><path ${fill} d="M34 26 H66 L58 38 L66 50 H34 Z"/>`
  }
  if (glyph === 'ten') {
    return `<text x="48" y="56" text-anchor="middle" font-family="Arial Black, sans-serif" font-size="22" fill="${ink}">10</text>`
  }
  if (glyph === 'twenty') {
    return `<text x="48" y="56" text-anchor="middle" font-family="Arial Black, sans-serif" font-size="20" fill="${ink}">20</text>`
  }
  if (glyph === 'thirty') {
    return `<text x="48" y="56" text-anchor="middle" font-family="Arial Black, sans-serif" font-size="20" fill="${ink}">30</text>`
  }
  if (glyph === 'star') {
    return `<path ${fill} d="M48 24 L54 40 H70 L57 50 L62 66 L48 56 L34 66 L39 50 L26 40 H42 Z"/>`
  }
  if (glyph === 'shield') {
    return `<path ${stroke} d="M48 24 L68 32 V48 C68 60 58 68 48 72 C38 68 28 60 28 48 V32 Z"/>`
  }
  if (glyph === 'stadium') {
    return `<ellipse cx="48" cy="50" rx="22" ry="12" ${stroke}/><path ${stroke} d="M26 50 V42 Q48 30 70 42 V50"/>`
  }
  if (glyph === 'home') {
    return `<path ${stroke} d="M28 48 L48 30 L68 48 V68 H28 Z"/>`
  }
  if (glyph === 'away') {
    return `<path ${stroke} d="M30 58 L48 28 L66 58"/><path ${stroke} d="M38 58 H58"/>`
  }
  if (glyph === 'draw') {
    return `<path ${stroke} d="M30 48 H66 M48 30 V66"/>`
  }
  return `<circle cx="48" cy="48" r="12" ${fill}/>`
}

const badgeSvg = (id, spec) => {
  const metal = METAL[spec.metal] || METAL.gold
  const gid = id.replace(/[^a-zA-Z0-9_-]/g, '_')
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
  <defs>
    <linearGradient id="m${gid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${metal.outer[0]}"/>
      <stop offset="38%" stop-color="${metal.outer[1]}"/>
      <stop offset="72%" stop-color="${metal.outer[2]}"/>
      <stop offset="100%" stop-color="${metal.outer[3]}"/>
    </linearGradient>
    <linearGradient id="i${gid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${metal.inner[0]}"/>
      <stop offset="100%" stop-color="${metal.inner[1]}"/>
    </linearGradient>
  </defs>
  <polygon points="48,4 86,26 86,70 48,92 10,70 10,26" fill="url(#m${gid})" />
  <polygon points="48,12 78,30 78,66 48,84 18,66 18,30" fill="url(#i${gid})" />
  <polygon points="48,12 78,30 78,66 48,84 18,66 18,30" fill="none" stroke="${metal.outer[0]}" stroke-opacity="0.45" stroke-width="1"/>
  ${glyphMarkup(spec.glyph, metal.ink)}
</svg>
`
}

async function download(url, dest) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`${url} -> ${res.status}`)
  const buf = Buffer.from(await res.arrayBuffer())
  await writeFile(dest, buf)
}

await mkdir(emblemDir, { recursive: true })
await mkdir(badgeDir, { recursive: true })

if (process.env.SKIP_EMBLEM_DOWNLOAD !== '1') {
  for (const [code, url] of EMBLEMS) {
    await download(url, join(emblemDir, `${code}.png`))
    console.log('emblem', code)
  }
}

for (const [id, spec] of Object.entries(BADGES)) {
  await writeFile(join(badgeDir, `${id}.svg`), badgeSvg(id, spec), 'utf8')
}

console.log(`wrote ${Object.keys(BADGES).length} badges`)
