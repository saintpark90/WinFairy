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

const pickCardName = (recap, displayName) => {
  const bestPlayer = recap.bestPlayer?.playerName
  const hunt = recap.topHunt
  if (recap.ranks.winRateRank === 1 && recap.summary.totalGames >= 5) return 'The 승리요정'
  if (recap.ranks.lossRank === 1 && recap.summary.losses >= 3) return '스파이'
  if (recap.summary.losses === 0 && recap.summary.wins >= 5) return '무패 신화'
  if (bestPlayer && recap.summary.totalGames >= 3) return `${bestPlayer}의 수호자`
  if (hunt?.wins >= 2) return `${hunt.team} 슬레이어`
  if (recap.bestOpponent?.label) return `${recap.bestOpponent.label} 슬레이어`
  if (recap.summary.winRate >= 90) return '야구의 신'
  if (recap.summary.winRate >= 80) return '승리 부적'
  if (recap.summary.winRate >= 70) return 'The 승리요정'
  if (recap.summary.winRate < 20 && recap.summary.totalGames >= 3) return '스파이'
  if (recap.summary.winRate < 35 && recap.summary.totalGames >= 3) return '보살팬'
  if (recap.summary.winRate >= 48 && recap.summary.winRate <= 55) return '황금 밸런스'
  if (recap.winStreak >= 4) return '연승 마법사'
  if (recap.summary.totalGames >= 30) return '시즌 개근 후보'
  if (recap.summary.totalGames >= 20) return '직관 수집가'
  if (recap.stadiumCount >= 6) return '전국 구장 탐험가'
  if (recap.awayGames >= 5) return '원정 기사'
  if (recap.homeGames >= 8) return '대전 성주'
  if (recap.homeWins >= 4) return '홈 수호신'
  if (recap.weekendCount >= 6) return '주말 요정'
  if (recap.weekdayCount >= 6) return '평일 전사'
  if (recap.closeWins >= 2) return '클러치 요정'
  if (recap.bestPlayer?.positionType === 'pitcher') return '마운드 수호자'
  if (recap.attendedOpening && recap.attendedFinale) return '이글스 항해사'
  if (recap.summary.totalGames === 0) return '한화 패밀리'
  if (recap.summary.winRate < 50) return '반등 연금술사'
  const fallback = CARD_NAME_CATALOG[hashString(displayName || 'fan') % CARD_NAME_CATALOG.length]
  return fallback
}

export function buildRecapCard(recap, { userId, displayName }) {
  const winRate = recap.summary.winRate || 0
  const games = recap.summary.totalGames || 0
  const hp = Math.max(30, Math.round(40 + winRate * 1.6 + Math.min(games, 40)))
  const attack = Math.round(winRate)
  const defense = Math.min(100, recap.summary.wins * 4 + recap.weekendCount * 2)
  const speed = Math.min(100, recap.attendStreak * 12 + recap.weekMax * 6)
  const luck = Math.min(100, recap.closeWins * 15 + recap.winStreak * 10 + Math.round(winRate / 2))
  const score = Math.round(winRate * 10 + games * 1.5 + recap.winStreak * 8)

  return {
    name: pickCardName(recap, displayName),
    trainer: displayName,
    attribute: pickAttribute(recap),
    background: pickBackground(recap, userId),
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
    flavor:
      games === 0
        ? '아직 직관 기록이 없어도, 한화를 응원하는 마음은 이미 레어 카드입니다.'
        : `${recap.season} 시즌, ${displayName}의 직관 ${games}경기. 승률 ${winRate}%의 기운이 카드에 봉인되었습니다.`,
  }
}

export const CARD_NAME_COUNT = CARD_NAME_CATALOG.length + 8
