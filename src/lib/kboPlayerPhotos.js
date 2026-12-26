import photoCatalog from '../data/hanwhaPlayerPhotos.json'

const PHOTO_CDN =
  'https://6ptotvmi5753.edge.naverncp.com/KBO_IMAGE/person/middle'

const normalizePlayerName = (name) => String(name || '').replace(/\s+/g, '').trim()

const catalogPlayers = photoCatalog?.players ?? {}
const catalogSeason = Number(photoCatalog?.season) || 2026

export function getHanwhaPlayerPhotoMeta(playerName) {
  if (!playerName) return null
  const trimmed = String(playerName).trim()
  if (catalogPlayers[trimmed]) return catalogPlayers[trimmed]
  const compact = normalizePlayerName(trimmed)
  if (catalogPlayers[compact]) return catalogPlayers[compact]
  for (const [key, meta] of Object.entries(catalogPlayers)) {
    if (normalizePlayerName(key) === compact) return meta
  }
  return null
}

/** KBO 공식 CDN 후보 URL. 시즌 사진이 없으면 이전 연도로 내려갑니다. */
export function getHanwhaPlayerPhotoCandidates(playerName) {
  const meta = getHanwhaPlayerPhotoMeta(playerName)
  const urls = []
  if (meta?.photoUrl) urls.push(meta.photoUrl)
  const pcode = meta?.pcode
  if (pcode) {
    for (const year of [catalogSeason, catalogSeason - 1, catalogSeason - 2]) {
      const url = `${PHOTO_CDN}/${year}/${pcode}.jpg`
      if (!urls.includes(url)) urls.push(url)
    }
  }
  return urls
}

export function getHanwhaPlayerPhotoUrl(playerName) {
  return getHanwhaPlayerPhotoCandidates(playerName)[0] ?? null
}

export function getHanwhaPlayerPcode(playerName) {
  return getHanwhaPlayerPhotoMeta(playerName)?.pcode ?? null
}
