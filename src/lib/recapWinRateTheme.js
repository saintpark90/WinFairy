export const WIN_RATE_THEMES = [
  {
    id: 'mono',
    name: '흑백',
    border: '#d4d4d8',
    cut: ['#f4f4f5', '#a1a1aa', '#52525b', '#e4e4e7'],
    accent: '#e4e4e7',
    frameBg: '#101114',
    glow: 'rgba(228, 228, 231, 0.16)',
    inner: 'linear-gradient(180deg, #1c1d21 0%, #101114 100%)',
  },
  {
    id: 'blue',
    name: '파랑',
    border: '#3b82f6',
    cut: ['#bfdbfe', '#3b82f6', '#1d4ed8', '#93c5fd'],
    accent: '#93c5fd',
    frameBg: '#0b1220',
    glow: 'rgba(59, 130, 246, 0.2)',
    inner: 'linear-gradient(180deg, #12203a 0%, #0b1220 100%)',
  },
  {
    id: 'navy',
    name: '남색',
    border: '#3730a3',
    cut: ['#c7d2fe', '#4338ca', '#1e1b4b', '#818cf8'],
    accent: '#a5b4fc',
    frameBg: '#0c0d1c',
    glow: 'rgba(67, 56, 202, 0.22)',
    inner: 'linear-gradient(180deg, #16143a 0%, #0c0d1c 100%)',
  },
  {
    id: 'green',
    name: '녹색',
    border: '#22c55e',
    cut: ['#bbf7d0', '#22c55e', '#166534', '#86efac'],
    accent: '#86efac',
    frameBg: '#0b1610',
    glow: 'rgba(34, 197, 94, 0.18)',
    inner: 'linear-gradient(180deg, #12301c 0%, #0b1610 100%)',
  },
  {
    id: 'yellow',
    name: '노랑',
    border: '#eab308',
    cut: ['#fef08a', '#eab308', '#a16207', '#fde047'],
    accent: '#fde047',
    frameBg: '#16140a',
    glow: 'rgba(234, 179, 8, 0.2)',
    inner: 'linear-gradient(180deg, #2a240e 0%, #141208 100%)',
  },
  {
    id: 'orange',
    name: '주황',
    border: '#ff7a1a',
    cut: ['#ffd0a8', '#ff7a1a', '#c2410c', '#ffb070'],
    accent: '#ffd0a8',
    frameBg: '#160e0a',
    glow: 'rgba(255, 122, 26, 0.2)',
    inner: 'linear-gradient(180deg, #2a160f 0%, #140e0c 100%)',
  },
  {
    id: 'red',
    name: '빨강',
    border: '#ef4444',
    cut: ['#fecaca', '#ef4444', '#991b1b', '#fca5a5'],
    accent: '#fecaca',
    frameBg: '#160b0c',
    glow: 'rgba(239, 68, 68, 0.2)',
    inner: 'linear-gradient(180deg, #2a1214 0%, #140c0d 100%)',
  },
  {
    id: 'silver',
    name: '은색',
    border: '#cbd5e1',
    cut: ['#f8fafc', '#cbd5e1', '#64748b', '#e2e8f0'],
    accent: '#e2e8f0',
    frameBg: '#10141a',
    glow: 'rgba(226, 232, 240, 0.18)',
    inner: 'linear-gradient(180deg, #1b2330 0%, #10141a 100%)',
  },
  {
    id: 'gold',
    name: '금색',
    border: '#d4af37',
    cut: ['#f8e7b0', '#d4af37', '#8a6a14', '#f3d98a'],
    accent: '#f8e7b0',
    frameBg: '#14110a',
    glow: 'rgba(212, 175, 55, 0.22)',
    inner: 'linear-gradient(180deg, #241c0e 0%, #12100c 100%)',
  },
  {
    id: 'rainbow',
    name: '무지개',
    border: '#f472b6',
    rainbow: true,
    cut: ['#ff4d6d', '#ffb020', '#f8e71c', '#34d399', '#38bdf8', '#a78bfa'],
    accent: '#fde68a',
    frameBg: '#120f18',
    glow: 'rgba(244, 114, 182, 0.22)',
    inner: 'linear-gradient(180deg, #1c1428 0%, #101018 100%)',
  },
]

export function getWinRateTheme(winRate) {
  const rate = Number(winRate)
  const safe = Number.isFinite(rate) ? Math.max(0, Math.min(100, rate)) : 0
  const index = safe >= 100 ? 9 : Math.floor(safe / 10)
  return WIN_RATE_THEMES[index]
}

export function themeCutBackground(theme) {
  if (theme?.rainbow) {
    return `linear-gradient(145deg, ${theme.cut.join(', ')})`
  }
  const [a, b, c, d] = theme?.cut || WIN_RATE_THEMES[5].cut
  return `linear-gradient(145deg, ${a} 0%, ${b} 34%, ${c} 62%, ${d} 100%)`
}
