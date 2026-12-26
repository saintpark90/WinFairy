import { LOCAL_MOCK_USER_ID } from './localDev'

const HANWHA = '한화 이글스'

const BATTERS = [
  { name: '강백호', hit: 0.36, hr: 0.09, rbi: 0.9 },
  { name: '노시환', hit: 0.32, hr: 0.07, rbi: 0.7 },
  { name: '문현빈', hit: 0.29, hr: 0.04, rbi: 0.45 },
  { name: '채은성', hit: 0.18, hr: 0.02, rbi: 0.25 },
]

const PITCHERS = [
  { name: '류현진', outs: 18, er: 2, so: 7, h: 5, bb: 1, win: 1 },
  { name: '황준서', outs: 15, er: 3, so: 5, h: 6, bb: 2, win: 0 },
  { name: '김서현', outs: 3, er: 1, so: 1, h: 1, bb: 1, win: 0 },
  { name: '강재민', outs: 4, er: 2, so: 1, h: 3, bb: 2, win: 0 },
]

const OPPONENTS = ['LG', '두산', 'KIA', '롯데', '삼성', '키움', 'SSG', 'KT', 'NC']
const AWAY_STADIUMS = {
  LG: '잠실',
  두산: '잠실',
  KIA: '광주',
  롯데: '사직',
  삼성: '대구',
  키움: '고척',
  SSG: '문학',
  KT: '수원',
  NC: '창원',
}

const mulberry32 = (seed) => {
  let t = seed >>> 0
  return () => {
    t += 0x6d2b79f5
    let r = Math.imul(t ^ (t >>> 15), 1 | t)
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r)
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

const pick = (rand, list) => list[Math.floor(rand() * list.length)]

const batterLine = (rand, spec, hot) => {
  const atBats = 3 + Math.floor(rand() * 2)
  const hits = Math.min(atBats, Math.round(atBats * (hot ? spec.hit + 0.08 : spec.hit) + (rand() - 0.4)))
  const homeRuns = hits > 0 && rand() < (hot ? spec.hr + 0.04 : spec.hr) ? 1 : 0
  const doubles = hits - homeRuns > 0 && rand() < 0.22 ? 1 : 0
  const walks = rand() < 0.28 ? 1 : 0
  const rbi = homeRuns ? 1 + Math.floor(rand() * 2) : hits > 0 && rand() < spec.rbi ? 1 : 0
  return {
    player_name: spec.name,
    team_name: HANWHA,
    position_type: 'batter',
    at_bats: atBats,
    hits: Math.max(0, hits),
    doubles,
    triples: 0,
    home_runs: homeRuns,
    rbi,
    walks,
    plate_appearances: atBats + walks,
    strikeouts: Math.max(0, atBats - hits - (rand() < 0.3 ? 1 : 0)),
    runs: hits > 0 && rand() < 0.4 ? 1 : 0,
    wpa: null,
    ops: null,
  }
}

const pitcherLine = (rand, spec, start) => {
  const outs = start ? spec.outs : Math.max(3, spec.outs)
  const earned = Math.max(0, spec.er + (rand() < 0.35 ? 1 : 0) - (rand() < 0.25 ? 1 : 0))
  return {
    player_name: spec.name,
    team_name: HANWHA,
    position_type: 'pitcher',
    innings_pitched_outs: outs,
    earned_runs: earned,
    strikeouts: Math.max(0, spec.so + Math.floor(rand() * 3) - 1),
    hits_allowed: Math.max(0, spec.h + Math.floor(rand() * 3) - 1),
    walks_allowed: Math.max(0, spec.bb + (rand() < 0.3 ? 1 : 0)),
    wins: start && spec.win && rand() < 0.55 ? 1 : 0,
    saves: 0,
    holds: start ? 0 : rand() < 0.3 ? 1 : 0,
    wpa: null,
  }
}

const buildMatch = (rand, index, date) => {
  const opponent = OPPONENTS[index % OPPONENTS.length]
  const home = index % 3 !== 2
  const hanwhaScore = 2 + Math.floor(rand() * 7)
  const oppScore = rand() < 0.62 ? Math.max(0, hanwhaScore - 1 - Math.floor(rand() * 3)) : hanwhaScore + 1 + Math.floor(rand() * 3)
  const draw = rand() < 0.06
  const hs = draw ? 3 : hanwhaScore
  const os = draw ? 3 : oppScore
  const winner = hs === os ? '' : hs > os ? HANWHA : opponent
  const starter = PITCHERS[index % 3]
  const player_stats = [
    ...BATTERS.map((spec) => batterLine(rand, spec, spec.name === '강백호' || spec.name === '노시환')),
    pitcherLine(rand, starter, true),
    pitcherLine(rand, PITCHERS[3], false),
    pitcherLine(rand, PITCHERS[2], false),
  ]
  return {
    id: `local-match-${index + 1}`,
    game_date: date,
    stadium: home ? '대전' : AWAY_STADIUMS[opponent],
    opponent_team: opponent,
    home_away: home ? 'HOME' : 'AWAY',
    winner_team: winner,
    hanwha_score: hs,
    opponent_score: os,
    game_start_time: '18:30',
    game_status: '',
    player_stats,
  }
}

const SEASON_DATES = [
  '2026-04-02',
  '2026-04-05',
  '2026-04-11',
  '2026-04-18',
  '2026-04-25',
  '2026-05-02',
  '2026-05-06',
  '2026-05-14',
  '2026-05-21',
  '2026-05-30',
  '2026-06-04',
  '2026-06-11',
  '2026-06-18',
  '2026-06-25',
  '2026-07-02',
  '2026-07-09',
  '2026-07-16',
  '2026-07-23',
  '2026-08-01',
  '2026-08-08',
  '2026-08-15',
  '2026-08-22',
  '2026-09-03',
  '2026-09-12',
  '2026-09-19',
  '2026-09-26',
]

const rand = mulberry32(20260402)
const ALL_MATCHES = SEASON_DATES.map((date, index) => buildMatch(rand, index, date))
const ATTENDED_DATES = SEASON_DATES.filter(
  (_, index) => index !== 0 && index !== 4 && index !== 11 && index !== 18 && index !== 23 && index !== 25,
)

export function getLocalMockMatches() {
  return ALL_MATCHES.map((match) => ({ ...match, player_stats: [...match.player_stats] }))
}

const attendanceFromDates = (dates) => {
  const byDate = new Map(ALL_MATCHES.map((match) => [match.game_date, match]))
  return dates.map((date) => ({
    attended_at: date,
    match_id: byDate.get(date)?.id ?? null,
    match: byDate.get(date) ?? null,
  }))
}

export function getLocalMockAttendance() {
  return attendanceFromDates(ATTENDED_DATES)
}

export function getLocalMockAttendanceForUser(userId) {
  if (!userId || userId === LOCAL_MOCK_USER_ID) return getLocalMockAttendance()
  if (userId === 'local-rival-1') {
    return attendanceFromDates(SEASON_DATES.filter((_, index) => index % 2 === 0).slice(0, 16))
  }
  if (userId === 'local-rival-2') {
    return attendanceFromDates(SEASON_DATES.filter((_, index) => index % 3 !== 1).slice(0, 12))
  }
  return []
}

export function getLocalMockAttendedDates() {
  return [...ATTENDED_DATES]
}

export function getLocalMockLeaderboard() {
  const attendance = getLocalMockAttendance()
  const decided = attendance.filter((row) => row.match?.winner_team || row.match?.hanwha_score != null)
  const wins = decided.filter((row) => String(row.match.winner_team).includes('한화')).length
  const draws = decided.filter((row) => row.match.hanwha_score === row.match.opponent_score).length
  const losses = decided.length - wins - draws
  const games = decided.length
  return [
    {
      user_id: LOCAL_MOCK_USER_ID,
      display_name: '로컬테스트',
      games,
      wins,
      losses,
      draws,
      win_rate: wins + losses ? Number(((wins / (wins + losses)) * 100).toFixed(1)) : 0,
    },
    {
      user_id: 'local-rival-1',
      display_name: '대전직관러',
      games: 16,
      wins: 9,
      losses: 7,
      draws: 0,
      win_rate: 56.3,
    },
    {
      user_id: 'local-rival-2',
      display_name: '원정요정',
      games: 12,
      wins: 5,
      losses: 7,
      draws: 0,
      win_rate: 41.7,
    },
  ]
}

export const LOCAL_MOCK_ATTENDANCE_COUNT = ATTENDED_DATES.length
