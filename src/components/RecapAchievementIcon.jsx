import { getRecapBadgeUrl, getLocalTeamEmblemUrl } from '../lib/recapBadges'

export default function RecapAchievementIcon({ icon, earned = true, size = 56 }) {
  const src = getRecapBadgeUrl(icon)
  const emblemSrc = icon === 'daejeon' ? getLocalTeamEmblemUrl('HH') : null

  return (
    <span
      className={`recap-ach-icon${earned ? '' : ' is-locked'}`}
      style={{ width: size, height: size }}
    >
      <img src={src} alt="" width={size} height={size} />
      {emblemSrc ? (
        <img className="recap-ach-emblem" src={emblemSrc} alt="" />
      ) : null}
    </span>
  )
}
