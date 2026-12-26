/** 연말·다음 해 초에는 직전 시즌 리캡을 보여 줍니다. */
export function getRecapSeasonYear(now = new Date()) {
  const kst = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Seoul' }))
  const year = kst.getFullYear()
  const month = kst.getMonth() + 1
  if (month <= 2) return year - 1
  return year
}

export const RECAP_SEEN_KEY = (season) => `winfairy-recap-${season}-seen`
export const RECAP_RESUME_KEY = (season) => `winfairy-recap-${season}-resume`

export function readRecapSeen(season) {
  try {
    return window.localStorage.getItem(RECAP_SEEN_KEY(season)) === '1'
  } catch {
    return false
  }
}

export function writeRecapSeen(season) {
  try {
    window.localStorage.setItem(RECAP_SEEN_KEY(season), '1')
  } catch {
    /* ignore */
  }
}

export function readRecapResume(season) {
  try {
    const raw = window.sessionStorage.getItem(RECAP_RESUME_KEY(season))
    if (raw == null) return null
    const page = Number(raw)
    return Number.isFinite(page) ? page : 0
  } catch {
    return null
  }
}

export function writeRecapResume(season, pageIndex) {
  try {
    window.sessionStorage.setItem(RECAP_RESUME_KEY(season), String(pageIndex))
  } catch {
    /* ignore */
  }
}

export function clearRecapResume(season) {
  try {
    window.sessionStorage.removeItem(RECAP_RESUME_KEY(season))
  } catch {
    /* ignore */
  }
}

export function inSeasonYear(isoDate, season) {
  return String(isoDate || '').slice(0, 4) === String(season)
}
