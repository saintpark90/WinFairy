import { getRecapEagleUrl } from '../lib/recapBadges'

export default function RecapSeasonFx({ variant = 'welcome' }) {
  return (
    <div className={`recap-fx recap-fx--${variant}`} aria-hidden="true">
      <span className="recap-fx-light recap-fx-light--left" />
      <span className="recap-fx-light recap-fx-light--right" />
      {variant === 'welcome' ? (
        <img className="recap-fx-eagle" src={getRecapEagleUrl()} alt="" />
      ) : null}
      <span className="recap-fx-ball recap-fx-ball--a" />
      <span className="recap-fx-ball recap-fx-ball--b" />
      <span className="recap-fx-ball recap-fx-ball--c" />
      <span className="recap-fx-spark recap-fx-spark--a" />
      <span className="recap-fx-spark recap-fx-spark--b" />
      <span className="recap-fx-spark recap-fx-spark--c" />
    </div>
  )
}
