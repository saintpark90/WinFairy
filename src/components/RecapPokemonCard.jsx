import RecapPlayerPhoto from './RecapPlayerPhoto'

export default function RecapPokemonCard({
  card,
  avatarUrl,
  playerName,
  compact = false,
}) {
  return (
    <article
      className={`pokemon-card ${card.background.className}${compact ? ' pokemon-card--compact' : ''}`}
    >
      <div className="pokemon-card-inner">
        <header className="pokemon-card-head">
          <span className="pokemon-card-type" style={{ background: card.attribute.color }}>
            {card.attribute.emoji} {card.attribute.type}
          </span>
          <div className="pokemon-card-hp">
            <strong>HP {card.hp}</strong>
            <span>SCORE {card.score}</span>
          </div>
        </header>
        <h3 className="pokemon-card-name do-hyeon-regular">{card.name}</h3>
        <div className="pokemon-card-art">
          {playerName ? (
            <RecapPlayerPhoto key={playerName} playerName={playerName} alt={playerName} />
          ) : avatarUrl ? (
            <img src={avatarUrl} alt="" className="recap-player-photo" referrerPolicy="no-referrer" />
          ) : (
            <div className="recap-player-photo recap-player-photo--fallback">
              <span>{String(card.trainer || '승').slice(0, 1)}</span>
            </div>
          )}
        </div>
        <p className="pokemon-card-trainer">
          {card.trainer} · {card.wins}승 {card.losses}패
          {card.draws ? ` ${card.draws}무` : ''}
        </p>
        <ul className="pokemon-card-stats">
          {[
            ['공격', card.attack],
            ['수비', card.defense],
            ['스피드', card.speed],
            ['행운', card.luck],
          ].map(([label, value]) => (
            <li key={label}>
              <span>{label}</span>
              <i>
                <b style={{ width: `${Math.max(8, value)}%` }} />
              </i>
              <em>{value}</em>
            </li>
          ))}
        </ul>
        <p className="pokemon-card-flavor">{card.flavor}</p>
        <footer className="pokemon-card-foot">승리요정 · WIN FAIRY RECAP</footer>
      </div>
    </article>
  )
}
