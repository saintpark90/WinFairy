/**
 * KBO 선수검색 API에서 한화 선수 P_ID를 모아
 * src/data/hanwhaPlayerPhotos.json 을 만듭니다.
 *
 * 사진 URL: KBO CDN person/middle/{season}/{P_ID}.jpg
 */
import { writeFileSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = join(__dirname, '..')
const OUT_PATH = join(ROOT, 'src', 'data', 'hanwhaPlayerPhotos.json')
const ROSTER_PATH = join(ROOT, 'src', 'data', 'hanwhaRosterNumbers.json')

const SEARCH_URL = 'https://www.koreabaseball.com/ws/Controls.asmx/GetSearchPlayer'
const SEASON = Number(process.env.TARGET_SEASON || 2026)
const PHOTO_BASE = `https://6ptotvmi5753.edge.naverncp.com/KBO_IMAGE/person/middle/${SEASON}`
const PHOTO_YEARS = [SEASON, SEASON - 1, SEASON - 2]

const PREFIXES = [
  ...'김이박최정강조윤장임한오서신권황안송류홍문양배백허유남심노하곽성차주구민진지엄원천방공현변석설마길연위표명기반라왕금옥육인제모탁국여어은편용예경',
]

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const normalizeName = (name) => String(name || '').replace(/\s+/g, '').trim()

async function searchPlayers(name) {
  const headers = {
    'User-Agent': 'Mozilla/5.0 (compatible; WinFairy/1.0)',
    'X-Requested-With': 'XMLHttpRequest',
    Referer: 'https://www.koreabaseball.com/Player/Search.aspx',
    'Content-Type': 'application/x-www-form-urlencoded',
  }
  const res = await fetch(SEARCH_URL, {
    method: 'POST',
    headers,
    body: `name=${encodeURIComponent(name)}`,
  })
  if (!res.ok) throw new Error(`search failed ${res.status} for ${name}`)
  const payload = await res.json()
  if (payload?.code !== '100') return []
  return [...(payload.now || []), ...(payload.retire || [])]
}

async function resolvePhotoUrl(pcode) {
  for (const year of PHOTO_YEARS) {
    const url = `https://6ptotvmi5753.edge.naverncp.com/KBO_IMAGE/person/middle/${year}/${pcode}.jpg`
    try {
      const res = await fetch(url, { method: 'GET' })
      if (res.ok && String(res.headers.get('content-type') || '').includes('image')) {
        return url
      }
    } catch {
      /* try next year */
    }
  }
  return null
}

async function main() {
  const roster = JSON.parse(readFileSync(ROSTER_PATH, 'utf8'))
  const queries = new Set(PREFIXES)
  for (const name of Object.keys(roster)) {
    const n = normalizeName(name)
    if (n.length >= 2) queries.add(n)
    if (n.length >= 2) queries.add(n.slice(0, 2))
  }

  /** @type {Map<string, { name: string, pcode: number, backNumber: string | null, team: string }>} */
  const byName = new Map()

  for (const query of [...queries].sort()) {
    let rows = []
    try {
      rows = await searchPlayers(query)
    } catch (err) {
      console.warn('search error', query, err.message)
      await sleep(200)
      continue
    }
    for (const row of rows) {
      if (row.T_ID !== 'HH') continue
      const name = normalizeName(row.P_NM)
      const pcode = Number(row.P_ID)
      if (!name || !Number.isFinite(pcode)) continue
      const prev = byName.get(name)
      if (!prev) {
        byName.set(name, {
          name,
          pcode,
          backNumber: row.BACK_NO != null ? String(row.BACK_NO) : null,
          team: row.T_NM || '한화',
        })
      }
    }
    await sleep(40)
  }

  const players = {}
  const names = [...byName.keys()].sort((a, b) => a.localeCompare(b, 'ko'))
  for (const name of names) {
    const row = byName.get(name)
    players[name] = {
      pcode: row.pcode,
      backNumber: row.backNumber,
      photoUrl: await resolvePhotoUrl(row.pcode),
    }
    await sleep(20)
  }

  const out = {
    season: SEASON,
    source: 'https://www.koreabaseball.com/ws/Controls.asmx/GetSearchPlayer',
    photoBase: PHOTO_BASE,
    generatedAt: new Date().toISOString(),
    players,
  }
  writeFileSync(OUT_PATH, `${JSON.stringify(out, null, 2)}\n`, 'utf8')
  const withPhoto = Object.values(players).filter((p) => p.photoUrl).length
  console.log(`wrote ${OUT_PATH}`)
  console.log(`players ${names.length}, photos ${withPhoto}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
