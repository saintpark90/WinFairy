export default function RecapSeasonFx({ variant = 'welcome' }) {
  return (
    <div className={`recap-fx recap-fx--${variant}`} aria-hidden="true">
      <span className="recap-fx-light recap-fx-light--left" />
      <span className="recap-fx-light recap-fx-light--right" />
      <svg className="recap-fx-eagle" viewBox="0 0 160 90" focusable="false">
        <path
          d="M80 48 C62 28 34 22 12 34 C34 30 52 40 64 54 C50 50 34 54 22 68 C42 58 62 58 80 70 C98 58 118 58 138 68 C126 54 110 50 96 54 C108 40 126 30 148 34 C126 22 98 28 80 48 Z"
          fill="currentColor"
        />
        <circle cx="80" cy="46" r="5" fill="#f0d78c" />
      </svg>
      <span className="recap-fx-ball recap-fx-ball--a" />
      <span className="recap-fx-ball recap-fx-ball--b" />
      <span className="recap-fx-ball recap-fx-ball--c" />
      <span className="recap-fx-spark recap-fx-spark--a" />
      <span className="recap-fx-spark recap-fx-spark--b" />
      <span className="recap-fx-spark recap-fx-spark--c" />
    </div>
  )
}
