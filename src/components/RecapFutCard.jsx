import { useState } from 'react'
import RecapAchievementIcon from './RecapAchievementIcon'
import RecapBallpark from './RecapBallpark'
import RecapPlayerPhoto from './RecapPlayerPhoto'
import { getLocalHanwhaEmblemUrl, getLocalTeamEmblemUrl, getRecapFxUrl } from '../lib/recapBadges'
import { getWinRateTheme, themeCutBackground } from '../lib/recapWinRateTheme'
import { getHanwhaTeamLogoUrl, TEAM_EMBLEM_FILES } from '../lib/teamLogos'

const BADGE_SLOTS = ['tl', 'tr', 'bl', 'bl', 'br', 'br']

export default function RecapFutCard({
  card,
  avatarUrl,
  playerName,
  playstyles = [],
  compact = false,
  winRate,
}) {
  const emblemSrc = getLocalHanwhaEmblemUrl() || getHanwhaTeamLogoUrl()
  const photoNames = (
    card.photoPlayers?.length
      ? card.photoPlayers
      : [playerName || card.playerName || card.bestPlayer]
  ).filter(Boolean)
  const badges = (playstyles.length ? playstyles : card.playstyles || []).slice(0, 6)
  const fxUrl = getRecapFxUrl(card.fxIndex ?? 0)
  const theme = getWinRateTheme(winRate ?? card.winRate ?? 0)
  const playerGrid = card.kind === 'player'
  const [avatarFailed, setAvatarFailed] = useState(false)
  const slotMap = { tl: [], tr: [], bl: [], br: [] }
  badges.forEach((item, index) => {
    slotMap[BADGE_SLOTS[index] || 'br'].push(item)
  })

  return (
    <div className={`fut-card-stage${compact ? ' fut-card-stage--compact' : ''}`}>
      <div
        className={`fut-card-frame fut-card-frame--${theme.id}`}
        style={{
          '--tier-border': theme.border,
          '--tier-accent': theme.accent,
          '--tier-frame-bg': theme.frameBg,
          '--tier-cut': themeCutBackground(theme),
          '--tier-glow': theme.glow,
          '--tier-inner': theme.inner,
        }}
      >
        <div
          className="fut-card-fx"
          style={{ backgroundImage: `url(${fxUrl})` }}
          aria-hidden
        />
        {['tl', 'tr', 'bl', 'br'].map((slot) =>
          slotMap[slot].length ? (
            <ul key={slot} className={`fut-badge-slot fut-badge-slot--${slot}`} aria-label="업적 배지">
              {slotMap[slot].map((item) => (
                <li key={item.id || item.icon} title={item.title}>
                  <RecapAchievementIcon icon={item.icon} earned size={compact ? 28 : 34} />
                </li>
              ))}
            </ul>
          ) : null,
        )}
        <article
          className={`fut-card fut-card--${card.rarity || 'gold'} ${card.background?.className || ''}${
            playerGrid ? ' fut-card--player' : ''
          }`}
        >
          <div className="fut-card-foil" aria-hidden />
          <div className="fut-card-cut">
            <div className="fut-card-inner">
              <div className="fut-card-rating">
                <strong className="fut-num">{card.ovr}</strong>
                <span>{card.position || 'FAN'}</span>
                <img
                  className="fut-card-emblem"
                  src={emblemSrc}
                  alt="한화 이글스"
                  onError={(e) => {
                    const fallback = getHanwhaTeamLogoUrl()
                    if (fallback && e.currentTarget.src !== fallback) {
                      e.currentTarget.src = fallback
                    }
                  }}
                />
              </div>
              <div className={`fut-card-photos${photoNames.length > 1 ? ' fut-card-photos--pair' : ''}`}>
                {photoNames.length ? (
                  photoNames.map((name) => (
                    <div key={name} className="fut-card-photo">
                      <RecapPlayerPhoto playerName={name} alt={name} />
                    </div>
                  ))
                ) : avatarUrl && !avatarFailed ? (
                  <div className="fut-card-photo">
                    <img
                      src={avatarUrl}
                      alt=""
                      className="recap-player-photo"
                      referrerPolicy="no-referrer"
                      onError={() => setAvatarFailed(true)}
                    />
                  </div>
                ) : (
                  <div className="fut-card-photo">
                    <div className="recap-player-photo recap-player-photo--fallback">
                      <span>{String(card.trainer || card.name || '승').slice(0, 1)}</span>
                    </div>
                  </div>
                )}
              </div>
              <h3 className="fut-card-name">{card.name}</h3>
              <p className="fut-card-sub">
                {card.trainer}
                {card.kind === 'fan'
                  ? ` · ${card.wins}승 ${card.losses}패${card.draws ? ` ${card.draws}무` : ''}`
                  : ''}
              </p>
              <ul className={`fut-stat-grid${playerGrid ? ' fut-stat-grid--player' : ''}`}>
                {(card.stats || []).map((row) => {
                  const teamCode = row.emblemTeam ? TEAM_EMBLEM_FILES[row.emblemTeam] : null
                  const teamEmblem = teamCode ? getLocalTeamEmblemUrl(teamCode) : null
                  return (
                    <li key={`${row.label}-${row.value}`}>
                      <span>{row.label}</span>
                      <strong className="fut-num">
                        {teamEmblem ? <img src={teamEmblem} alt="" /> : null}
                        {row.value}
                      </strong>
                    </li>
                  )
                })}
              </ul>
              <RecapBallpark />
            </div>
          </div>
        </article>
      </div>
      <p className="fut-card-credit">배경 이미지: Magnific</p>
    </div>
  )
}
