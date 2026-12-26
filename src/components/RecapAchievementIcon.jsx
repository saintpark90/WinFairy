const PALETTE = {
  crown: ['#f59e0b', '#fde68a'],
  rain: ['#64748b', '#cbd5e1'],
  ticket: ['#ea580c', '#fdba74'],
  podium: ['#d97706', '#fcd34d'],
  'podium-ticket': ['#c2410c', '#fdba74'],
  'calendar-peak': ['#2563eb', '#93c5fd'],
  'calendar-five': ['#1d4ed8', '#bfdbfe'],
  weekend: ['#db2777', '#f9a8d4'],
  series: ['#7c3aed', '#c4b5fd'],
  'week-six': ['#0f766e', '#5eead4'],
  'win-two': ['#ea580c', '#fed7aa'],
  'win-three': ['#dc2626', '#fecaca'],
  'win-four': ['#b91c1c', '#fca5a5'],
  'attend-two': ['#0369a1', '#7dd3fc'],
  'attend-three': ['#075985', '#38bdf8'],
  'attend-five': ['#0c4a6e', '#bae6fd'],
  'master-hunter': ['#854d0e', '#facc15'],
  opening: ['#be185d', '#fbcfe8'],
  finale: ['#6d28d9', '#ddd6fe'],
  'first-win': ['#15803d', '#86efac'],
  ten: ['#b45309', '#fcd34d'],
  twenty: ['#c2410c', '#fdba74'],
  thirty: ['#9a3412', '#fb923c'],
  seventy: ['#ca8a04', '#fde047'],
  eighty: ['#a16207', '#facc15'],
  undefeated: ['#eab308', '#fef08a'],
  stadiums: ['#0f766e', '#99f6e4'],
  'nine-teams': ['#1e40af', '#93c5fd'],
  home: ['#ea580c', '#ffedd5'],
  away: ['#1d4ed8', '#bfdbfe'],
  'weekend-warrior': ['#be123c', '#fda4af'],
  weekday: ['#334155', '#cbd5e1'],
  blowout: ['#b45309', '#fdba74'],
  close: ['#7c2d12', '#fdba74'],
  draw: ['#475569', '#e2e8f0'],
  daejeon: ['#c2410c', '#fed7aa'],
  jamsil: ['#1e3a8a', '#93c5fd'],
  'perfect-home': ['#9a3412', '#fdba74'],
  'perfect-weekend': ['#9d174d', '#f9a8d4'],
}

const HUNT_COLORS = {
  'hunt-LG': ['#c2410c', '#fdba74'],
  'hunt-두산': ['#1e3a8a', '#93c5fd'],
  'hunt-KIA': ['#b91c1c', '#fecaca'],
  'hunt-롯데': ['#0f172a', '#94a3b8'],
  'hunt-삼성': ['#1d4ed8', '#93c5fd'],
  'hunt-키움': ['#7f1d1d', '#fca5a5'],
  'hunt-SSG': ['#b91c1c', '#fecaca'],
  'hunt-KT': ['#111827', '#f87171'],
  'hunt-NC': ['#854d0e', '#fde68a'],
}

function Glyph({ icon }) {
  if (icon === 'crown') {
    return <path d="M8 28 L12 14 L20 22 L28 10 L36 22 L44 14 L48 28 Z" />
  }
  if (icon === 'ticket' || icon === 'podium-ticket') {
    return <rect x="12" y="16" width="32" height="22" rx="4" />
  }
  if (icon.startsWith('calendar')) {
    return (
      <>
        <rect x="12" y="14" width="32" height="28" rx="4" />
        <path d="M12 22 H44" fill="none" stroke="#fff" strokeWidth="2" />
      </>
    )
  }
  if (icon.startsWith('win') || icon === 'first-win' || icon === 'undefeated') {
    return <path d="M16 30 L24 38 L42 16" fill="none" stroke="#fff" strokeWidth="4" />
  }
  if (icon.startsWith('attend') || icon === 'ten' || icon === 'twenty' || icon === 'thirty') {
    return <circle cx="28" cy="28" r="12" />
  }
  if (icon.startsWith('hunt') || icon === 'master-hunter') {
    return <path d="M18 36 L28 12 L38 36 Z" />
  }
  if (icon === 'rain' || icon === 'draw') {
    return <path d="M18 24 Q28 10 38 24 Q28 28 18 24 Z" />
  }
  return <circle cx="28" cy="28" r="11" />
}

export default function RecapAchievementIcon({ icon, earned = true, size = 56 }) {
  const [from, to] = PALETTE[icon] || HUNT_COLORS[icon] || ['#ea580c', '#fdba74']
  const gid = `recap-icon-${icon}`
  return (
    <svg
      className={`recap-ach-icon${earned ? '' : ' is-locked'}`}
      width={size}
      height={size}
      viewBox="0 0 56 56"
      aria-hidden
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={from} />
          <stop offset="100%" stopColor={to} />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="52" height="52" rx="16" fill={`url(#${gid})`} />
      <g fill="#fff" opacity="0.95">
        <Glyph icon={icon} />
      </g>
    </svg>
  )
}
