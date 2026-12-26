import {
  getUserDisplayFields,
  normalizeAvatarUrl,
  optimizeAvatarUrl,
} from './userDisplay'

const uniqueUrls = (urls) => {
  const seen = new Set()
  const out = []
  for (const url of urls) {
    if (!url || seen.has(url)) continue
    seen.add(url)
    out.push(url)
  }
  return out
}

export function buildRecapAvatarCandidates(user, profileRow, displaySizePx = 120) {
  const sessionUrl = getUserDisplayFields(user).avatarUrl
  const profileUrl =
    typeof profileRow?.avatar_url === 'string' ? profileRow.avatar_url : ''
  return uniqueUrls([
    optimizeAvatarUrl(profileUrl, displaySizePx, { minRequestPx: displaySizePx }),
    normalizeAvatarUrl(profileUrl),
    optimizeAvatarUrl(sessionUrl, displaySizePx, { minRequestPx: displaySizePx }),
    normalizeAvatarUrl(sessionUrl),
  ])
}
