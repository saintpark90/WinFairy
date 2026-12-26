import { useMemo, useState } from 'react'
import { getHanwhaPlayerPhotoCandidates } from '../lib/kboPlayerPhotos'

export default function RecapPlayerPhoto({ playerName, className = '', alt = '' }) {
  const candidates = useMemo(
    () => getHanwhaPlayerPhotoCandidates(playerName),
    [playerName],
  )
  const [index, setIndex] = useState(0)
  const src = candidates[index] ?? null

  if (!src) {
    return (
      <div className={`recap-player-photo recap-player-photo--fallback ${className}`.trim()}>
        <span>{String(playerName || '?').slice(0, 1)}</span>
      </div>
    )
  }

  return (
    <img
      className={`recap-player-photo ${className}`.trim()}
      src={src}
      alt={alt || playerName || ''}
      crossOrigin="anonymous"
      referrerPolicy="no-referrer"
      onError={() => setIndex((prev) => prev + 1)}
    />
  )
}
