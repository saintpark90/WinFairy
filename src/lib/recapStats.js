import { getKoreanDayMark, isKoreanPublicHolidayMark } from './koreanHolidays'
import { inSeasonYear } from './recapSeason'
import {
  buildDashboardStats,
  isDraw,
  isHanwhaLoss,
  isHanwhaWin,
  isMatchCancelled,
  isMatchDecided,
  parseInningsPitchedToOuts,
} from './stats'

const HANWHA_NAME = '한화'

export const TEAM_MASCOTS = {
  LG: { animal: '쌍둥이', hunter: '쌍둥이 사냥꾼' },
  두산: { animal: '곰', hunter: '곰 사냥꾼' },
  KIA: { animal: '호랑이', hunter: '호랑이 사냥꾼' },
  롯데: { animal: '갈매기', hunter: '갈매기 사냥꾼' },
  삼성: { animal: '사자', hunter: '사자 사냥꾼' },
  키움: { animal: '영웅', hunter: '영웅 사냥꾼' },
  SSG: { animal: '랜더', hunter: '랜더 사냥꾼' },
  KT: { animal: '위즈', hunter: '위즈 사냥꾼' },
  NC: { animal: '공룡', hunter: '공룡 사냥꾼' },
}

const toNum = (value) => {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string' && value.trim() !== '') {
    const n = Number(value)
    return Number.isFinite(n) ? n : null
  }
  return null
}

const isoOf = (record) =>
  String(record?.match?.game_date || record?.attended_at || '').slice(0, 10)

export const isWeekendOrHoliday = (isoDate) => {
  if (!isoDate) return false
  const day = new Date(`${isoDate}T12:00:00`).getDay()
  if (day === 0 || day === 6) return true
  return isKoreanPublicHolidayMark(getKoreanDayMark(isoDate))
}

const monthKey = (isoDate) => String(isoDate || '').slice(0, 7)

const addDays = (isoDate, delta) => {
  const d = new Date(`${isoDate}T12:00:00`)
  d.setDate(d.getDate() + delta)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

const daysBetween = (a, b) => {
  const ms = new Date(`${b}T12:00:00`) - new Date(`${a}T12:00:00`)
  return Math.round(ms / 86400000)
}

const sortByDateAsc = (records) =>
  [...records].sort((a, b) => isoOf(a).localeCompare(isoOf(b)))

const uniqueDates = (records) => {
  const seen = new Set()
  const out = []
  for (const record of sortByDateAsc(records)) {
    const iso = isoOf(record)
    if (!iso || seen.has(iso)) continue
    seen.add(iso)
    out.push(iso)
  }
  return out
}

const longestConsecutiveBy = (dates, predicate) => {
  let best = 0
  let current = 0
  let prev = null
  for (const iso of dates) {
    if (!predicate(iso)) {
      current = 0
      prev = iso
      continue
    }
    if (prev && daysBetween(prev, iso) <= 3) current += 1
    else current = 1
    best = Math.max(best, current)
    prev = iso
  }
  return best
}

const longestWinStreak = (records) => {
  let best = 0
  let current = 0
  for (const record of sortByDateAsc(records)) {
    if (!record.match || !isMatchDecided(record.match)) continue
    if (isHanwhaWin(record.match)) {
      current += 1
      best = Math.max(best, current)
    } else {
      current = 0
    }
  }
  return best
}

const longestAttendStreakOnSchedule = (attendedDates, seasonMatchDates) => {
  const attended = new Set(attendedDates)
  let best = 0
  let current = 0
  for (const iso of seasonMatchDates) {
    if (attended.has(iso)) {
      current += 1
      best = Math.max(best, current)
    } else {
      current = 0
    }
  }
  return best
}

const findSeries = (seasonMatches) => {
  const decidedOrAll = [...seasonMatches]
    .filter((m) => m?.game_date && !isMatchCancelled(m))
    .sort((a, b) => String(a.game_date).localeCompare(String(b.game_date)))
  const series = []
  let bucket = []
  for (const match of decidedOrAll) {
    if (!bucket.length) {
      bucket = [match]
      continue
    }
    const prev = bucket[bucket.length - 1]
    const sameOpp = (prev.opponent_team || '') === (match.opponent_team || '')
    const close = daysBetween(prev.game_date, match.game_date) <= 2
    if (sameOpp && close) bucket.push(match)
    else {
      if (bucket.length) series.push(bucket)
      bucket = [match]
    }
  }
  if (bucket.length) series.push(bucket)
  return series
}

const maxGamesInCalendarWeek = (attendedDates) => {
  let best = 0
  for (let i = 0; i < attendedDates.length; i += 1) {
    const start = attendedDates[i]
    let count = 0
    for (let j = i; j < attendedDates.length; j += 1) {
      if (daysBetween(start, attendedDates[j]) <= 6) count += 1
      else break
    }
    best = Math.max(best, count)
  }
  return best
}

const readPlayerStats = (match) => {
  const raw = match?.player_stats
  if (Array.isArray(raw)) return raw
  if (typeof raw === 'string' && raw.trim()) {
    try {
      const parsed = JSON.parse(raw)
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  }
  return []
}

const pitcherOuts = (player) => {
  const outs = toNum(player?.innings_pitched_outs)
  if (outs != null) return outs
  return parseInningsPitchedToOuts(player?.innings_pitched ?? player?.innings ?? player?.ip) ?? 0
}

/** 해당 경기에서 실제로 타석/이닝이 있는 기록만 집계합니다. */
export const playerAppearedInGame = (player) => {
  if (!player) return false
  if (player.position_type === 'pitcher') return pitcherOuts(player) > 0
  const ab = toNum(player.at_bats ?? player.ab) ?? 0
  const pa = toNum(player.plate_appearances ?? player.pa) ?? 0
  const hits = toNum(player.hits ?? player.h) ?? 0
  const walks = toNum(player.walks ?? player.bb) ?? 0
  return ab > 0 || pa > 0 || hits > 0 || walks > 0
}

/**
 * 경기별 박스스코어 기여도. KBO 저장 WPA는 0 미만이 없어
 * 부진 경기를 가려내지 못하므로, 안타·홈런·자책 등을 signed 점수로 계산합니다.
 */
export const gameContribution = (player) => {
  if (!playerAppearedInGame(player)) return 0
  if (player.position_type === 'pitcher') {
    const outs = pitcherOuts(player)
    const er = toNum(player.earned_runs ?? player.er) ?? 0
    const strikeouts = toNum(player.strikeouts ?? player.so) ?? 0
    const hitsAllowed = toNum(player.hits_allowed) ?? 0
    const walksAllowed = toNum(player.walks_allowed ?? player.bb) ?? 0
    let raw = outs * 0.55 + strikeouts * 0.45 - er * 1.8 - hitsAllowed * 0.35 - walksAllowed * 0.4
    if (toNum(player.wins)) raw += 2.5
    if (toNum(player.saves)) raw += 2
    if (toNum(player.holds)) raw += 1.2
    return raw
  }
  const ab = toNum(player.at_bats ?? player.ab) ?? 0
  const hits = toNum(player.hits ?? player.h) ?? 0
  const hr = toNum(player.home_runs ?? player.hr) ?? 0
  const doubles = toNum(player.doubles) ?? 0
  const triples = toNum(player.triples) ?? 0
  const rbi = toNum(player.rbi) ?? 0
  const runs = toNum(player.runs ?? player.runs_scored ?? player.r) ?? 0
  const walks = toNum(player.walks ?? player.bb) ?? 0
  const strikeouts = toNum(player.strikeouts ?? player.so) ?? 0
  const singles = Math.max(0, hits - hr - doubles - triples)
  const outs = Math.max(0, ab - hits)
  return (
    singles * 1.1 +
    doubles * 2.2 +
    triples * 3.3 +
    hr * 4.4 +
    walks * 0.9 +
    rbi * 1.4 +
    runs * 1.3 -
    outs * 0.45 -
    strikeouts * 0.1
  )
}

const aggregatePlayers = (records) => {
  const stats = new Map()
  records.forEach((record) => {
    if (!record.match || !isMatchDecided(record.match)) return
    readPlayerStats(record.match)
      .filter((player) => player.team_name?.includes(HANWHA_NAME))
      .filter((player) => playerAppearedInGame(player))
      .forEach((player) => {
        const name = player.player_name
        if (!name) return
        const type = player.position_type === 'pitcher' ? 'pitcher' : 'batter'
        const key = `${type}:${name}`
        const current =
          stats.get(key) ??
          {
            playerName: name,
            positionType: type,
            games: 0,
            wpaTotal: 0,
            impactTotal: 0,
            atBats: 0,
            hits: 0,
            homeRuns: 0,
            rbi: 0,
            walks: 0,
            plateAppearances: 0,
            doubles: 0,
            triples: 0,
            opsTotal: 0,
            opsSamples: 0,
            earnedRuns: 0,
            inningsOuts: 0,
            wins: 0,
            saves: 0,
            holds: 0,
            strikeouts: 0,
            hitsAllowed: 0,
            walksAllowed: 0,
          }
        current.games += 1
        current.impactTotal += gameContribution(player)
        const wpa = toNum(player.wpa ?? player.war ?? player.game_wpa)
        if (wpa != null) current.wpaTotal += wpa
        if (type === 'batter') {
          const ab = toNum(player.at_bats ?? player.ab) ?? 0
          const hits = toNum(player.hits ?? player.h) ?? 0
          const walks = toNum(player.walks ?? player.bb) ?? 0
          current.atBats += ab
          current.hits += hits
          current.walks += walks
          current.homeRuns += toNum(player.home_runs ?? player.hr) ?? 0
          current.rbi += toNum(player.rbi) ?? 0
          current.doubles += toNum(player.doubles) ?? 0
          current.triples += toNum(player.triples) ?? 0
          const pa = toNum(player.plate_appearances ?? player.pa)
          current.plateAppearances += pa != null ? pa : ab + walks
          const ops = toNum(player.ops)
          if (ops != null) {
            current.opsTotal += ops
            current.opsSamples += 1
          }
        } else {
          current.earnedRuns += toNum(player.earned_runs ?? player.er) ?? 0
          current.inningsOuts += pitcherOuts(player)
          current.wins += toNum(player.wins) ?? 0
          current.saves += toNum(player.saves) ?? 0
          current.holds += toNum(player.holds) ?? 0
          current.strikeouts += toNum(player.strikeouts ?? player.so) ?? 0
          current.hitsAllowed += toNum(player.hits_allowed) ?? 0
          current.walksAllowed += toNum(player.walks_allowed ?? player.bb) ?? 0
        }
        stats.set(key, current)
      })
  })

  return [...stats.values()].map((player) => {
    const battingAvg =
      player.positionType === 'batter' && player.atBats > 0
        ? Number((player.hits / player.atBats).toFixed(3))
        : null
    const era =
      player.positionType === 'pitcher' && player.inningsOuts > 0
        ? Number(((player.earnedRuns * 27) / player.inningsOuts).toFixed(2))
        : null
    const ops = computeOps(player)
    const whip =
      player.positionType === 'pitcher' && player.inningsOuts > 0
        ? Number(
            (
              ((player.hitsAllowed + player.walksAllowed) * 3) /
              player.inningsOuts
            ).toFixed(2),
          )
        : null
    return {
      ...player,
      wpa: Number(player.wpaTotal.toFixed(1)),
      battingAvg,
      era,
      ops,
      whip,
      impact: Number(player.impactTotal.toFixed(2)),
      war: Number((player.impactTotal / 25).toFixed(1)),
    }
  })
}

const computeOps = (player) => {
  if (player.positionType !== 'batter') return null
  if (player.opsSamples > 0) {
    return Number((player.opsTotal / player.opsSamples).toFixed(3))
  }
  const atBats = player.atBats || 0
  const walks = player.walks || 0
  const hits = player.hits || 0
  const pa = player.plateAppearances || atBats + walks
  if (atBats <= 0 || pa <= 0) return null
  const doubles = player.doubles || 0
  const triples = player.triples || 0
  const homeRuns = player.homeRuns || 0
  const singles = Math.max(0, hits - doubles - triples - homeRuns)
  const totalBases = singles + doubles * 2 + triples * 3 + homeRuns * 4
  const obp = (hits + walks) / pa
  const slg = totalBases / atBats
  return Number((obp + slg).toFixed(3))
}

const isQualifiedPlayer = (player, attendedGames) => {
  const minGames = attendedGames >= 8 ? 3 : attendedGames >= 3 ? 2 : 1
  if (player.games < minGames) return false
  if (player.positionType === 'pitcher') return player.inningsOuts >= minGames * 3
  return (player.plateAppearances || player.atBats) >= minGames * 2
}

const pickBestWorstPlayers = (players, attendedGames = 0) => {
  if (!players.length) return { best: null, worst: null }
  const qualified = players.filter((player) => isQualifiedPlayer(player, attendedGames))
  const pool = qualified.length ? qualified : players
  const ranked = [...pool].sort(
    (a, b) => b.impact - a.impact || b.games - a.games || a.playerName.localeCompare(b.playerName, 'ko'),
  )
  const best = ranked[0] ?? null
  const worstRanked = [...pool]
    .filter((p) => !best || p.playerName !== best.playerName || p.positionType !== best.positionType)
    .sort(
      (a, b) => a.impact - b.impact || b.games - a.games || a.playerName.localeCompare(b.playerName, 'ko'),
    )
  return { best, worst: worstRanked[0] ?? null }
}

const rankLeaderboard = (rows, userId) => {
  const list = Array.isArray(rows) ? rows : []
  const byWinRate = [...list]
    .filter((row) => Number(row.games) >= 5)
    .sort(
      (a, b) =>
        Number(b.win_rate) - Number(a.win_rate) ||
        Number(b.wins) - Number(a.wins) ||
        Number(b.games) - Number(a.games),
    )
  const byLosses = [...list].sort(
    (a, b) => Number(b.losses ?? 0) - Number(a.losses ?? 0) || Number(b.games) - Number(a.games),
  )
  const byGames = [...list].sort(
    (a, b) => Number(b.games) - Number(a.games) || Number(b.wins) - Number(a.wins),
  )
  const findRank = (sorted) => {
    const idx = sorted.findIndex((row) => String(row.user_id) === String(userId))
    return idx >= 0 ? idx + 1 : null
  }
  return {
    totalMembers: list.length,
    winRateRank: findRank(byWinRate),
    lossRank: findRank(byLosses),
    attendanceRank: findRank(byGames),
    winRateLeader: byWinRate[0] ?? null,
    lossLeader: byLosses[0] ?? null,
    attendanceLeader: byGames[0] ?? null,
  }
}

export function filterSeasonRecords(records, season) {
  return (records ?? []).filter((row) => inSeasonYear(isoOf(row), season))
}

export function filterSeasonMatches(matches, season) {
  return (matches ?? []).filter((match) => inSeasonYear(match?.game_date, season))
}

export function buildAttendanceAudit(seasonRecords, seasonMatches) {
  const attended = new Set(seasonRecords.map((row) => isoOf(row)).filter(Boolean))
  const decidedDates = seasonMatches
    .filter((match) => isMatchDecided(match))
    .map((match) => String(match.game_date).slice(0, 10))
  const orphanDates = [...attended].filter(
    (iso) => !seasonMatches.some((match) => String(match.game_date).slice(0, 10) === iso),
  )
  const monthsWithGames = new Set(decidedDates.map((iso) => iso.slice(5, 7)))
  const monthsWithAttendance = new Set([...attended].map((iso) => iso.slice(5, 7)))
  const emptyMonths = [...monthsWithGames]
    .filter((month) => !monthsWithAttendance.has(month))
    .sort()
  const pendingResults = seasonRecords.filter(
    (row) => row.match && !isMatchDecided(row.match) && !isMatchCancelled(row.match),
  )
  const needsInput = seasonRecords.length === 0 || orphanDates.length > 0
  return {
    attendedCount: attended.size,
    seasonGameCount: decidedDates.length,
    orphanDates,
    emptyMonths,
    pendingResults: pendingResults.length,
    needsInput,
    looksComplete: seasonRecords.length > 0 && orphanDates.length === 0,
  }
}

export function buildYearRecap({
  season,
  userId,
  attendanceRecords,
  allMatches,
  leaderboardRows,
}) {
  const seasonRecords = filterSeasonRecords(attendanceRecords, season)
  const seasonMatches = filterSeasonMatches(allMatches, season)
  const stats = buildDashboardStats(seasonRecords)
  const decided = seasonRecords.filter((row) => row.match && isMatchDecided(row.match))
  const attendedDates = uniqueDates(seasonRecords)
  const seasonMatchDates = [
    ...new Set(
      seasonMatches
        .filter((match) => !isMatchCancelled(match))
        .map((match) => String(match.game_date).slice(0, 10)),
    ),
  ].sort()

  const monthCounts = new Map()
  attendedDates.forEach((iso) => {
    const key = monthKey(iso)
    monthCounts.set(key, (monthCounts.get(key) ?? 0) + 1)
  })
  const monthRows = [...monthCounts.entries()]
    .map(([key, count]) => ({ key, month: Number(key.slice(5, 7)), count }))
    .sort((a, b) => b.count - a.count || a.month - b.month)
  const peakMonth = monthRows[0] ?? null
  const monthsWithFive = monthRows.filter((row) => row.count >= 5)

  const weekendDates = attendedDates.filter((iso) => isWeekendOrHoliday(iso))
  const weekdayDates = attendedDates.filter((iso) => !isWeekendOrHoliday(iso))
  const weekendStreak = longestConsecutiveBy(attendedDates, (iso) => isWeekendOrHoliday(iso))
  const attendStreak = longestAttendStreakOnSchedule(attendedDates, seasonMatchDates)
  const winStreak = longestWinStreak(seasonRecords)
  const weekMax = maxGamesInCalendarWeek(attendedDates)

  const seriesList = findSeries(seasonMatches)
  const attendedSet = new Set(attendedDates)
  const sweptSeries = seriesList.filter(
    (series) => series.length >= 3 && series.every((match) => attendedSet.has(match.game_date)),
  )
  const sixGameWeeks = []
  for (let i = 0; i <= seasonMatchDates.length - 6; i += 1) {
    const window = seasonMatchDates.slice(i, i + 6)
    if (daysBetween(window[0], window[5]) <= 6 && window.every((iso) => attendedSet.has(iso))) {
      sixGameWeeks.push(window)
    }
  }

  const opponentWins = new Map()
  decided.forEach((row) => {
    if (!isHanwhaWin(row.match)) return
    const opp = (row.match.opponent_team || '미상').trim()
    opponentWins.set(opp, (opponentWins.get(opp) ?? 0) + 1)
  })
  const huntRows = [...opponentWins.entries()]
    .map(([team, wins]) => ({ team, wins, mascot: TEAM_MASCOTS[team] ?? null }))
    .sort((a, b) => b.wins - a.wins || a.team.localeCompare(b.team, 'ko'))
  const topHunt = huntRows[0] ?? null

  const stadiums = new Set(
    decided.map((row) => row.match.stadium).filter(Boolean),
  )
  const opponentsFaced = new Set(
    decided.map((row) => (row.match.opponent_team || '').trim()).filter(Boolean),
  )

  const homeDecided = decided.filter((row) => row.match.home_away === 'HOME')
  const awayDecided = decided.filter((row) => row.match.home_away === 'AWAY')
  const homeWins = homeDecided.filter((row) => isHanwhaWin(row.match)).length
  const awayWins = awayDecided.filter((row) => isHanwhaWin(row.match)).length
  const weekendDecided = decided.filter((row) =>
    isWeekendOrHoliday(isoOf(row)),
  )
  const weekendWins = weekendDecided.filter((row) => isHanwhaWin(row.match)).length

  const blowoutWins = decided.filter((row) => {
    if (!isHanwhaWin(row.match)) return false
    const hs = row.match.hanwha_score
    const os = row.match.opponent_score
    return typeof hs === 'number' && typeof os === 'number' && hs - os >= 5
  }).length
  const closeWins = decided.filter((row) => {
    if (!isHanwhaWin(row.match)) return false
    const hs = row.match.hanwha_score
    const os = row.match.opponent_score
    return typeof hs === 'number' && typeof os === 'number' && hs - os === 1
  }).length

  const firstGame = seasonMatchDates[0] ?? null
  const lastGame = seasonMatchDates[seasonMatchDates.length - 1] ?? null
  const firstAttendance = attendedDates[0] ?? null
  const lastAttendance = attendedDates[attendedDates.length - 1] ?? null

  const players = aggregatePlayers(seasonRecords)
  const { best, worst } = pickBestWorstPlayers(players, decided.length)
  const ranks = rankLeaderboard(leaderboardRows, userId)
  const audit = buildAttendanceAudit(seasonRecords, seasonMatches)

  const bestOpponent = [...stats.byOpponent]
    .filter((row) => row.total >= 2)
    .sort((a, b) => b.winRate - a.winRate || b.wins - a.wins)[0] ?? null
  const worstOpponent = [...stats.byOpponent]
    .filter((row) => row.total >= 2)
    .sort((a, b) => a.winRate - b.winRate || b.losses - a.losses)[0] ?? null

  const homeRow = stats.byHomeAway.find((row) => row.label === '홈경기')
  const awayRow = stats.byHomeAway.find((row) => row.label === '원정경기')
  const weekendRow = stats.byWeekType.find((row) => row.label === '주말(공휴일)')
  const weekdayRow = stats.byWeekType.find((row) => row.label === '평일')

  return {
    season,
    records: seasonRecords,
    matches: seasonMatches,
    stats,
    summary: stats.summary,
    attendedDates,
    firstAttendance,
    lastAttendance,
    firstGame,
    lastGame,
    monthRows,
    peakMonth,
    monthsWithFive,
    weekendCount: weekendDates.length,
    weekdayCount: weekdayDates.length,
    weekendStreak,
    attendStreak,
    winStreak,
    weekMax,
    sweptSeriesCount: sweptSeries.length,
    sixGameWeekCount: sixGameWeeks.length,
    huntRows,
    topHunt,
    stadiumCount: stadiums.size,
    opponentCount: opponentsFaced.size,
    homeWins,
    awayWins,
    homeGames: homeDecided.length,
    awayGames: awayDecided.length,
    weekendWins,
    weekendGames: weekendDecided.length,
    blowoutWins,
    closeWins,
    draws: decided.filter((row) => isDraw(row.match)).length,
    losses: decided.filter((row) => isHanwhaLoss(row.match)).length,
    bestPlayer: best,
    worstPlayer: worst,
    players,
    ranks,
    audit,
    bestOpponent,
    worstOpponent,
    homeRow,
    awayRow,
    weekendRow,
    weekdayRow,
    attendedOpening: Boolean(firstGame && attendedSet.has(firstGame)),
    attendedFinale: Boolean(lastGame && attendedSet.has(lastGame)),
    firstAttendanceWin: Boolean(
      decided[0] && isHanwhaWin(sortByDateAsc(decided)[0]?.match),
    ),
  }
}

export { addDays }
