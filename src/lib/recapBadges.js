const publicUrl = (path) => {
  const base = import.meta.env.BASE_URL || '/'
  return `${base}${path.replace(/^\//, '')}`
}

export function getRecapBadgeUrl(icon) {
  const key = String(icon || 'ticket')
  return publicUrl(`recap/badges/${encodeURIComponent(key)}.svg`)
}

export function getLocalHanwhaEmblemUrl() {
  return publicUrl('recap/emblems/HH.png')
}

export function getLocalTeamEmblemUrl(code) {
  if (!code) return null
  return publicUrl(`recap/emblems/${code}.png`)
}

export function getRecapFxUrl(index) {
  const n = String(((Number(index) || 0) % 10) + 1).padStart(2, '0')
  return publicUrl(`recap/fx/${n}.jpg`)
}

export function getRecapEagleUrl() {
  return publicUrl('recap/suri.png')
}
