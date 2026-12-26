const hashString = (str) => {
  let h = 0
  for (let i = 0; i < str.length; i += 1) {
    h = (Math.imul(31, h) + str.charCodeAt(i)) | 0
  }
  return Math.abs(h)
}

export const CARD_BACKGROUNDS = [
  { id: 'eagle-flame', name: '이글스 플레임', className: 'recap-bg-eagle-flame' },
  { id: 'night-stadium', name: '나이트 스타디움', className: 'recap-bg-night-stadium' },
  { id: 'gold-champion', name: '골드 챔피언', className: 'recap-bg-gold-champion' },
  { id: 'rainy-away', name: '원정 레인', className: 'recap-bg-rainy-away' },
  { id: 'daejeon-sunset', name: '대전 선셋', className: 'recap-bg-daejeon-sunset' },
  { id: 'holo-rainbow', name: '홀로 레인보우', className: 'recap-bg-holo-rainbow' },
  { id: 'dark-spy', name: '다크 스파이', className: 'recap-bg-dark-spy' },
  { id: 'ice-blue', name: '아이스 블루', className: 'recap-bg-ice-blue' },
  { id: 'forest-green', name: '그라운드 그린', className: 'recap-bg-forest-green' },
  { id: 'cosmic-purple', name: '코스믹 퍼플', className: 'recap-bg-cosmic-purple' },
  { id: 'cherry-spring', name: '벚꽃 개막', className: 'recap-bg-cherry-spring' },
  { id: 'retro-scoreboard', name: '레트로 전광판', className: 'recap-bg-retro-scoreboard' },
]

export const CARD_NAME_CATALOG = [
  'The 승리요정',
  '스파이',
  '한화 이글스의 날개',
  '대전 성주',
  '원정 기사',
  '홈 수호신',
  '주말 요정',
  '평일 전사',
  '연승 마법사',
  '직관 수집가',
  '잠실 원정대장',
  '가을야구 기원사',
  '무패 신화',
  '반등 연금술사',
  '보살팬',
  '황금 밸런스',
  '승리 부적',
  '야구의 신',
  '독수리 조련사',
  '이글스 항해사',
  '마운드 수호자',
  '클러치 요정',
  '시즌 개근 후보',
  '전국 구장 탐험가',
  '승리요정의 후예',
  '한화 패밀리',
  '직관 여행자',
  '스코어보드 점술가',
  '불펜의 수호령',
  '응원석의 등대',
  '끝내기 증인',
  '라인업 점쟁이',
  '외야 바람의 아이',
  '더그아웃 친구',
]

export const CARD_FX_COUNT = 10

const pickFxIndex = (userId, recap) =>
  hashString(`${userId || 'fan'}:${recap.season}:${recap.summary?.totalGames || 0}:fx`) % CARD_FX_COUNT

const pickBackground = (recap, userId) => {
  if (recap.ranks.winRateRank === 1) return CARD_BACKGROUNDS[2]
  if (recap.ranks.lossRank === 1) return CARD_BACKGROUNDS[6]
  if (recap.summary.winRate >= 80) return CARD_BACKGROUNDS[5]
  if (recap.summary.winRate >= 60) return CARD_BACKGROUNDS[0]
  if (recap.awayGames > recap.homeGames) return CARD_BACKGROUNDS[3]
  if (recap.homeGames >= 5) return CARD_BACKGROUNDS[4]
  const idx = hashString(`${userId}:${recap.season}:${recap.summary.totalGames}`) % CARD_BACKGROUNDS.length
  return CARD_BACKGROUNDS[idx]
}

const pickAttribute = (recap) => {
  if (recap.ranks.lossRank === 1 || recap.summary.winRate < 30) {
    return { type: '악', emoji: '🌑', color: '#4c1d95' }
  }
  if (recap.ranks.winRateRank === 1 || recap.summary.winRate >= 80) {
    return { type: '페어리', emoji: '🧚', color: '#db2777' }
  }
  if (recap.winStreak >= 3) return { type: '전기', emoji: '⚡', color: '#ca8a04' }
  if (recap.summary.totalGames >= 20) return { type: '에스퍼', emoji: '🔮', color: '#7c3aed' }
  if (recap.awayGames > recap.homeGames) return { type: '물', emoji: '💧', color: '#0284c7' }
  if (recap.weekendCount >= recap.weekdayCount && recap.weekendCount >= 3) {
    return { type: '격투', emoji: '🥊', color: '#c2410c' }
  }
  if (recap.stadiumCount >= 5) return { type: '비행', emoji: '🪽', color: '#0369a1' }
  if (recap.summary.winRate >= 55) return { type: '불꽃', emoji: '🔥', color: '#ea580c' }
  if (recap.homeGames >= 3) return { type: '풀', emoji: '🌿', color: '#15803d' }
  if (recap.summary.draws >= 2) return { type: '강철', emoji: '🛡️', color: '#475569' }
  return { type: '노말', emoji: '⚾', color: '#b45309' }
}

const attendedStadium = (recap, keyword) =>
  (recap.stats?.byStadium || []).some(
    (row) => row.total > 0 && String(row.label || '').includes(keyword),
  )

const attendedAutumn = (recap) =>
  (recap.monthRows || []).some((row) => Number(row.month) >= 9 && row.count > 0)

const pickFromNames = (names, seed) => {
  const unique = [...new Set(names.filter(Boolean))]
  if (!unique.length) return CARD_NAME_CATALOG[hashString(seed) % CARD_NAME_CATALOG.length]
  return unique[hashString(seed) % unique.length]
}

const pickCardName = (recap, displayName, userId) => {
  const games = recap.summary.totalGames || 0
  const winRate = recap.summary.winRate || 0
  const bestPlayer = recap.bestPlayer?.playerName
  const hunt = recap.topHunt
  const seed = `${userId || displayName || 'fan'}:${recap.season || ''}:${games}:name`

  if (games === 0) {
    return pickFromNames(['한화 패밀리', '더그아웃 친구', '승리요정의 후예'], seed)
  }
  if (recap.ranks.winRateRank === 1 && games >= 5) return 'The 승리요정'
  if (recap.ranks.lossRank === 1 && recap.summary.losses >= 3) return '스파이'
  if (recap.summary.losses === 0 && recap.summary.wins >= 5) return '무패 신화'

  const names = []
  const add = (name) => {
    if (name) names.push(name)
  }

  if (bestPlayer && games >= 3) add(`${bestPlayer}의 수호자`)
  if (hunt?.wins >= 2) add(`${hunt.team} 슬레이어`)
  if (recap.bestOpponent?.label) add(`${recap.bestOpponent.label} 슬레이어`)
  if (winRate >= 90) add('야구의 신')
  if (winRate >= 80) add('승리 부적')
  if (winRate >= 65) add('승리요정의 후예')
  if (winRate < 35 && games >= 3) add('보살팬')
  if (winRate >= 45 && winRate <= 55) add('황금 밸런스')
  if (winRate < 50) add('반등 연금술사')
  if (recap.winStreak >= 3) add('연승 마법사')
  if (games >= 20) add('시즌 개근 후보')
  if (games >= 10) add('직관 수집가')
  if (recap.stadiumCount >= 4) add('전국 구장 탐험가')
  if (recap.stadiumCount >= 2) add('한화 이글스의 날개')
  if (recap.awayGames >= 2) add('원정 기사')
  if (recap.awayGames >= 1) add('외야 바람의 아이')
  if (recap.awayGames >= 1 || recap.stadiumCount >= 2) add('직관 여행자')
  if (attendedStadium(recap, '잠실')) add('잠실 원정대장')
  if (recap.homeGames >= 5) add('대전 성주')
  if (recap.homeWins >= 2) add('홈 수호신')
  if (recap.homeGames >= 2) add('응원석의 등대')
  if (recap.weekendCount >= 3) add('주말 요정')
  if (recap.weekdayCount >= 3) add('평일 전사')
  if (recap.closeWins >= 1) add('클러치 요정')
  if (recap.closeWins >= 1 || recap.summary.draws >= 1) add('끝내기 증인')
  if (recap.bestPlayer?.positionType === 'pitcher') add('마운드 수호자')
  if ((recap.players || []).some((player) => player.positionType === 'pitcher')) add('불펜의 수호령')
  if (recap.bestPlayer?.positionType === 'batter') add('라인업 점쟁이')
  if ((recap.players || []).some((player) => player.positionType === 'pitcher')) add('독수리 조련사')
  if (recap.attendedOpening || recap.attendedFinale) add('이글스 항해사')
  if (attendedAutumn(recap)) add('가을야구 기원사')
  if (recap.closeWins >= 1 || recap.summary.draws >= 1 || games >= 5) add('스코어보드 점술가')
  if (games >= 1) add('더그아웃 친구')

  const flavor = [
    '한화 이글스의 날개',
    '독수리 조련사',
    '승리요정의 후예',
    '직관 여행자',
    '스코어보드 점술가',
    '응원석의 등대',
    '라인업 점쟁이',
    '외야 바람의 아이',
    '더그아웃 친구',
  ].filter((name) => !names.includes(name))
  if (flavor.length) {
    add(flavor[hashString(`${seed}:flavor-a`) % flavor.length])
    add(flavor[hashString(`${seed}:flavor-b`) % flavor.length])
  }

  return pickFromNames(names, seed)
}

const clamp = (min, max, value) => Math.max(min, Math.min(max, value))

const rarityFromOvr = (ovr, special = false) => {
  if (special || ovr >= 88) return 'gold'
  if (ovr >= 74) return 'silver'
  return 'bronze'
}

const fanOvr = (recap) => {
  const winRate = recap.summary.winRate || 0
  const games = recap.summary.totalGames || 0
  const enteredCount =
    recap.attendedDates?.length || recap.records?.length || recap.audit?.attendedCount || 0
  if (!enteredCount) return 0
  return clamp(
    48,
    99,
    Math.round(50 + winRate * 0.38 + Math.min(games, 36) * 0.32 + recap.winStreak * 0.9),
  )
}

const playerOvr = (player, tone) => {
  if (!player) return tone === 'worst' ? 58 : 72
  if (player.positionType === 'pitcher') {
    const era = player.era ?? 6
    const so = player.strikeouts ?? 0
    const raw = 92 - era * 4.2 + Math.min(so, 40) * 0.28 + Math.min(player.games, 12) * 0.4
    return clamp(42, 99, Math.round(tone === 'worst' ? Math.min(raw, 68) : raw))
  }
  const avg = player.battingAvg ?? 0.2
  const ops = player.ops ?? avg + 0.3
  const raw =
    46 + avg * 90 + ops * 18 + (player.homeRuns || 0) * 0.7 + (player.rbi || 0) * 0.18
  return clamp(42, 99, Math.round(tone === 'worst' ? Math.min(raw, 67) : raw))
}

const formatRate = (value) => {
  if (value == null || !Number.isFinite(Number(value))) return '–'
  return Number(value).toFixed(3).replace(/^0/, '')
}

const batterCardStats = (player) => {
  const atBats = player.atBats || 0
  const hits = player.hits || 0
  const walks = player.walks || 0
  const pa = player.plateAppearances || atBats + walks
  const doubles = player.doubles || 0
  const triples = player.triples || 0
  const homeRuns = player.homeRuns || 0
  const singles = Math.max(0, hits - doubles - triples - homeRuns)
  const totalBases = singles + doubles * 2 + triples * 3 + homeRuns * 4
  const obp = pa > 0 ? (hits + walks) / pa : null
  const slg = atBats > 0 ? totalBases / atBats : null
  return [
    { label: '경기', value: String(player.games ?? 0) },
    { label: '타율', value: formatAvg(player.battingAvg) },
    { label: '안타', value: String(hits) },
    { label: '홈런', value: String(homeRuns) },
    { label: '타점', value: String(player.rbi ?? 0) },
    { label: '볼넷', value: String(walks) },
    { label: '출루율', value: formatRate(obp) },
    { label: '장타율', value: formatRate(slg) },
    { label: 'OPS', value: player.ops == null ? '–' : Number(player.ops).toFixed(3) },
  ]
}

const pitcherCardStats = (player) => [
  { label: '경기', value: String(player.games ?? 0) },
  { label: '이닝', value: formatIp(player.inningsOuts) },
  { label: '승', value: String(player.wins ?? 0) },
  { label: '평균자책', value: player.era == null ? '–' : Number(player.era).toFixed(2) },
  { label: '탈삼진', value: String(player.strikeouts ?? 0) },
  { label: 'WHIP', value: player.whip == null ? '–' : Number(player.whip).toFixed(2) },
  { label: '세이브', value: String(player.saves ?? 0) },
  { label: '홀드', value: String(player.holds ?? 0) },
  { label: '피안타', value: String(player.hitsAllowed ?? 0) },
]

export function buildPlayerFutCard(player, tone = 'best') {
  if (!player) return null
  const isPitcher = player.positionType === 'pitcher'
  const ovr = playerOvr(player, tone)
  const stats = isPitcher ? pitcherCardStats(player) : batterCardStats(player)
  return {
    kind: 'player',
    name: player.playerName,
    trainer: isPitcher ? '투수' : '타자',
    position: isPitcher ? '투수' : '타자',
    ovr,
    rarity: rarityFromOvr(ovr, tone === 'best' && ovr >= 85),
    background: { id: tone === 'worst' ? 'dark-spy' : 'gold-champion', className: '' },
    fxIndex: hashString(`${player.playerName}:${tone}`) % CARD_FX_COUNT,
    stats,
    flavor: `직관 ${player.games}경기 합산`,
    playerName: player.playerName,
    photoPlayers: [player.playerName],
    tone,
  }
}

const formatIp = (outs) => {
  if (outs == null || !Number.isFinite(outs) || outs < 0) return '–'
  const full = Math.floor(outs / 3)
  const rem = outs % 3
  return rem === 0 ? `${full}.0` : `${full}.${rem}`
}

const formatAvg = (avg) => {
  if (avg == null || !Number.isFinite(Number(avg))) return '–'
  return Number(avg).toFixed(3).replace(/^0/, '')
}

const pickBestByType = (players, type) => {
  const pool = (players || []).filter((player) => player.positionType === type)
  if (!pool.length) return null
  return [...pool].sort(
    (a, b) => b.impact - a.impact || b.games - a.games || a.playerName.localeCompare(b.playerName, 'ko'),
  )[0]
}

const pickTopStats = (rows, count = 2) =>
  [...rows]
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score || a.label.localeCompare(b.label, 'ko'))
    .slice(0, count)
    .map(({ label, value, emblemUrl }) => ({ label, value, emblemUrl }))

const batterHighlights = (batter) => {
  if (!batter) {
    return [
      { label: '타자 기록', value: '–' },
      { label: '타자 기록', value: '–' },
    ]
  }
  const war = batter.war ?? Number(((batter.impact || 0) / 25).toFixed(1))
  const picked = pickTopStats([
    {
      label: `${batter.playerName} 타율`,
      value: formatAvg(batter.battingAvg),
      score: (batter.battingAvg || 0) / 0.33,
    },
    {
      label: `${batter.playerName} 홈런`,
      value: String(batter.homeRuns ?? 0),
      score: (batter.homeRuns || 0) / 5,
    },
    {
      label: `${batter.playerName} OPS`,
      value: batter.ops == null ? '–' : Number(batter.ops).toFixed(3),
      score: (batter.ops || 0) / 0.9,
    },
    {
      label: `${batter.playerName} WAR`,
      value: Number(war).toFixed(1),
      score: Number(war) / 1.4,
    },
  ])
  while (picked.length < 2) picked.push({ label: '타자 기록', value: '–' })
  return picked
}

const pitcherHighlights = (pitcher) => {
  if (!pitcher) {
    return [
      { label: '투수 기록', value: '–' },
      { label: '투수 기록', value: '–' },
    ]
  }
  const eraScore = pitcher.era == null ? 0 : Math.max(0, (5.2 - pitcher.era) / 5.2)
  const whipScore = pitcher.whip == null ? 0 : Math.max(0, (1.8 - pitcher.whip) / 1.8)
  const picked = pickTopStats([
    {
      label: `${pitcher.playerName} 승`,
      value: String(pitcher.wins ?? 0),
      score: (pitcher.wins || 0) / 3,
    },
    {
      label: `${pitcher.playerName} 평균자책`,
      value: pitcher.era == null ? '–' : Number(pitcher.era).toFixed(2),
      score: eraScore,
    },
    {
      label: `${pitcher.playerName} 세이브`,
      value: String(pitcher.saves ?? 0),
      score: (pitcher.saves || 0) / 3,
    },
    {
      label: `${pitcher.playerName} 홀드`,
      value: String(pitcher.holds ?? 0),
      score: (pitcher.holds || 0) / 4,
    },
    {
      label: `${pitcher.playerName} 탈삼진`,
      value: String(pitcher.strikeouts ?? 0),
      score: (pitcher.strikeouts || 0) / 18,
    },
    {
      label: `${pitcher.playerName} WHIP`,
      value: pitcher.whip == null ? '–' : Number(pitcher.whip).toFixed(2),
      score: whipScore,
    },
  ])
  while (picked.length < 2) picked.push({ label: '투수 기록', value: '–' })
  return picked
}

const bestWinStadium = (recap) => {
  const rows = [...(recap.stats?.byStadium || [])].filter((row) => row.total > 0)
  if (!rows.length) return null
  return rows.sort((a, b) => b.wins - a.wins || b.winRate - a.winRate || a.label.localeCompare(b.label, 'ko'))[0]
}

export function buildFanCardStats(recap) {
  const winRate = recap.summary?.winRate || 0
  const games = recap.summary?.totalGames || 0
  const batter = pickBestByType(recap.players, 'batter')
  const pitcher = pickBestByType(recap.players, 'pitcher')
  const stadium = bestWinStadium(recap)
  const hunt = recap.topHunt
  const homeRate = recap.homeRow?.winRate
  return [
    { label: '내 승률', value: `${winRate}%` },
    { label: '직관', value: `${games}경기` },
    ...batterHighlights(batter),
    ...pitcherHighlights(pitcher),
    {
      label: '최다승 구장',
      value: stadium ? `${stadium.label} ${stadium.wins}승` : '–',
    },
    {
      label: '최다승 구단',
      value: hunt ? `${hunt.team} ${hunt.wins}승` : '–',
      emblemTeam: hunt?.team ?? null,
    },
    { label: '최다 연승', value: recap.winStreak ? `${recap.winStreak}연승` : '–' },
    {
      label: '홈 승률',
      value: homeRate == null ? '–' : `${homeRate}%`,
    },
  ]
}

export function buildRecapCard(recap, { userId, displayName, achievements } = {}) {
  const winRate = recap.summary.winRate || 0
  const games = recap.summary.totalGames || 0
  const hp = Math.max(30, Math.round(40 + winRate * 1.6 + Math.min(games, 40)))
  const attack = Math.round(winRate)
  const defense = Math.min(100, recap.summary.wins * 4 + recap.weekendCount * 2)
  const speed = Math.min(100, recap.attendStreak * 12 + recap.weekMax * 6)
  const luck = Math.min(100, recap.closeWins * 15 + recap.winStreak * 10 + Math.round(winRate / 2))
  const score = Math.round(winRate * 10 + games * 1.5 + recap.winStreak * 8)
  const ovr = fanOvr(recap)
  const special = recap.ranks?.winRateRank === 1 && games >= 5
  const playstyles = (achievements?.unlocked ?? []).slice(0, 6).map((item) => ({
    id: item.id,
    icon: item.icon,
    title: item.title,
  }))
  const fxIndex = pickFxIndex(userId, recap)

  return {
    kind: 'fan',
    name: pickCardName(recap, displayName, userId),
    trainer: displayName,
    position: 'FAN',
    ovr,
    rarity: rarityFromOvr(ovr, special),
    attribute: pickAttribute(recap),
    background: pickBackground(recap, userId),
    fxIndex,
    hp,
    score,
    attack,
    defense,
    speed,
    luck,
    winRate,
    games,
    wins: recap.summary.wins,
    losses: recap.summary.losses,
    draws: recap.summary.draws,
    bestPlayer: recap.bestPlayer?.playerName ?? null,
    photoPlayers: [
      pickBestByType(recap.players, 'batter')?.playerName,
      pickBestByType(recap.players, 'pitcher')?.playerName,
    ].filter(Boolean),
    stats: buildFanCardStats(recap),
    playstyles,
    flavor:
      games === 0
        ? '아직 직관 기록이 없어도, 한화를 응원하는 마음은 이미 레어 카드입니다.'
        : `${recap.season} 시즌, ${displayName}의 직관 ${games}경기. 승률 ${winRate}%의 기운이 카드에 봉인되었습니다.`,
  }
}

export const CARD_NAME_COUNT = CARD_NAME_CATALOG.length + 8
