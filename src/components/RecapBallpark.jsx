import { useId } from 'react'

export default function RecapBallpark() {
  const uid = useId().replace(/:/g, '')
  const clipId = `fut-ballpark-clip-${uid}`
  const grassId = `fut-ballpark-grass-${uid}`
  return (
    <svg
      className="fut-card-ballpark"
      viewBox="0 0 220 132"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <clipPath id={clipId}>
          <path d="M110 128 L8 46 Q110 -18 212 46 Z" />
        </clipPath>
        <linearGradient id={grassId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3f8f3a" />
          <stop offset="100%" stopColor="#2d6b2c" />
        </linearGradient>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <rect x="0" y="0" width="220" height="132" fill={`url(#${grassId})`} />
        {Array.from({ length: 9 }, (_, i) => (
          <rect
            key={i}
            x={i * 24.5}
            y="0"
            width="12.2"
            height="132"
            fill={i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'}
          />
        ))}
        <path
          d="M110 118 L48 62 Q110 28 172 62 Z"
          fill="#c99562"
        />
        <path
          d="M110 108 L78 78 L110 52 L142 78 Z"
          fill="#3d8a38"
        />
        <circle cx="110" cy="80" r="9" fill="#c99562" />
        <circle cx="110" cy="80" r="2.2" fill="#f4efe2" />
        <path d="M110 118 L48 62" stroke="#f4efe2" strokeWidth="2.2" fill="none" />
        <path d="M110 118 L172 62" stroke="#f4efe2" strokeWidth="2.2" fill="none" />
        <rect x="107.2" y="49.2" width="5.6" height="5.6" fill="#f4efe2" transform="rotate(45 110 52)" />
        <rect x="75.2" y="75.2" width="5.6" height="5.6" fill="#f4efe2" transform="rotate(45 78 78)" />
        <rect x="139.2" y="75.2" width="5.6" height="5.6" fill="#f4efe2" transform="rotate(45 142 78)" />
        <polygon points="110,122 104,116 104,112 116,112 116,116" fill="#f4efe2" />
        <rect x="86" y="96" width="10" height="5" rx="1" fill="none" stroke="#f4efe2" strokeWidth="1.2" />
        <rect x="124" y="96" width="10" height="5" rx="1" fill="none" stroke="#f4efe2" strokeWidth="1.2" />
      </g>
      <path
        d="M110 128 L8 46 Q110 -18 212 46 Z"
        fill="none"
        stroke="#c99562"
        strokeWidth="4"
      />
    </svg>
  )
}
