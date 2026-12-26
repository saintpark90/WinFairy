import { useMemo, useState } from 'react'
import { isLocalMockUser } from '../lib/localDev'
import { getLocalHanwhaEmblemUrl } from '../lib/recapBadges'
import { buildRecapAvatarCandidates } from '../lib/recapAvatar'

export default function RecapAvatar({
  user,
  profileRow,
  displayName,
  className = 'recap-avatar',
  size = 120,
}) {
  const candidates = useMemo(() => {
    const list = buildRecapAvatarCandidates(user, profileRow, size)
    if (!list.length && isLocalMockUser(user)) {
      const emblem = getLocalHanwhaEmblemUrl()
      if (emblem) list.push(emblem)
    }
    return list
  }, [user, profileRow, size])
  const [failed, setFailed] = useState(() => new Set())
  const src = candidates.find((url) => !failed.has(url)) ?? ''

  if (!src) {
    return (
      <div className={`${className} recap-avatar--fallback`} aria-hidden>
        {String(displayName || '승').slice(0, 1)}
      </div>
    )
  }

  return (
    <img
      className={className}
      src={src}
      alt=""
      width={size}
      height={size}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => {
        setFailed((current) => {
          const next = new Set(current)
          next.add(src)
          return next
        })
      }}
    />
  )
}
