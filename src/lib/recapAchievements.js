import { TEAM_MASCOTS } from './recapStats'

const ach = (id, title, description, icon, test) => ({
  id,
  title,
  description,
  icon,
  test,
})

const hunterAchievements = Object.entries(TEAM_MASCOTS).map(([team, mascot]) =>
  ach(
    `hunt-${team}`,
    mascot.hunter,
    `${team}를 상대로 직관 승리를 거두면 해금됩니다.`,
    `hunt-${team}`,
    (recap) => (recap.huntRows.find((row) => row.team === team)?.wins ?? 0) >= 1,
  ),
)

export const RECAP_ACHIEVEMENTS = [
  ach(
    'most-winrate',
    '최다승률',
    '직관 5경기 이상 회원 중 승률 1위입니다.',
    'crown',
    (recap) => recap.ranks.winRateRank === 1 && recap.summary.totalGames >= 5,
  ),
  ach(
    'most-losses',
    '최다패',
    '수다방 회원 중 직관 패배가 가장 많습니다.',
    'rain',
    (recap) => recap.ranks.lossRank === 1 && recap.summary.losses >= 3,
  ),
  ach(
    'most-attendance',
    '최다직관',
    '수다방 회원 중 직관 횟수가 가장 많습니다.',
    'ticket',
    (recap) => recap.ranks.attendanceRank === 1 && recap.summary.totalGames >= 1,
  ),
  ach(
    'top3-winrate',
    '승률 포디움',
    '직관 승률이 회원 상위 3위 안에 들었습니다.',
    'podium',
    (recap) =>
      recap.ranks.winRateRank != null &&
      recap.ranks.winRateRank <= 3 &&
      recap.summary.totalGames >= 5,
  ),
  ach(
    'top3-attendance',
    '직관 포디움',
    '직관 횟수가 회원 상위 3위 안에 들었습니다.',
    'podium-ticket',
    (recap) => recap.ranks.attendanceRank != null && recap.ranks.attendanceRank <= 3,
  ),
  ach(
    'peak-month',
    '특정월 최다직관',
    '한 달 동안 가장 많이 야구장을 찾았습니다.',
    'calendar-peak',
    (recap) => Boolean(recap.peakMonth && recap.peakMonth.count >= 3),
  ),
  ach(
    'month-five',
    '특정월 5회 이상 직관',
    '어느 달이든 다섯 번 이상 직관했습니다.',
    'calendar-five',
    (recap) => recap.monthsWithFive.length > 0,
  ),
  ach(
    'weekend-streak',
    '주말경기 연속직관',
    '주말·공휴일 경기를 이어서 직관했습니다.',
    'weekend',
    (recap) => recap.weekendStreak >= 2,
  ),
  ach(
    'series-sweep',
    '3연전 연속직관',
    '같은 상대 3연전을 모두 직관했습니다.',
    'series',
    (recap) => recap.sweptSeriesCount >= 1,
  ),
  ach(
    'six-in-week',
    '일주일 6경기 연속직관',
    '일주일 사이 한화 6경기를 모두 지켰습니다.',
    'week-six',
    (recap) => recap.sixGameWeekCount >= 1 || recap.weekMax >= 6,
  ),
  ach(
    'two-win-streak',
    '두경기 연속 승리',
    '직관 경기에서 2연승을 만들었습니다.',
    'win-two',
    (recap) => recap.winStreak >= 2,
  ),
  ach(
    'three-win-streak',
    '세경기 연속 승리',
    '직관 경기에서 3연승을 만들었습니다.',
    'win-three',
    (recap) => recap.winStreak >= 3,
  ),
  ach(
    'four-win-streak',
    '네경기 연속 승리',
    '직관 경기에서 4연승 이상을 만들었습니다.',
    'win-four',
    (recap) => recap.winStreak >= 4,
  ),
  ach(
    'two-attend-streak',
    '두경기 연속 직관',
    '한화 연속 경기를 두 번 이어서 봤습니다.',
    'attend-two',
    (recap) => recap.attendStreak >= 2,
  ),
  ach(
    'three-attend-streak',
    '세경기 연속 직관',
    '한화 연속 경기를 세 번 이어서 봤습니다.',
    'attend-three',
    (recap) => recap.attendStreak >= 3,
  ),
  ach(
    'five-attend-streak',
    '다섯경기 연속 직관',
    '한화 연속 경기를 다섯 번 이어서 봤습니다.',
    'attend-five',
    (recap) => recap.attendStreak >= 5,
  ),
  ...hunterAchievements,
  ach(
    'master-hunter',
    '마스코트 마스터',
    '가장 많이 이긴 상대의 상징을 완전히 사냥했습니다.',
    'master-hunter',
    (recap) => Boolean(recap.topHunt && recap.topHunt.wins >= 3),
  ),
  ach(
    'opening-day',
    '개막전 증인',
    '시즌 첫 한화 경기를 직관했습니다.',
    'opening',
    (recap) => recap.attendedOpening,
  ),
  ach(
    'finale',
    '시즌 피날레',
    '정규시즌 마지막 한화 경기를 함께했습니다.',
    'finale',
    (recap) => recap.attendedFinale,
  ),
  ach(
    'first-win',
    '첫 직관 승리',
    '올해 첫 직관에서 한화가 이겼습니다.',
    'first-win',
    (recap) => recap.firstAttendanceWin,
  ),
  ach(
    'ten-games',
    '직관 10경기',
    '한 시즌 직관이 10경기를 넘었습니다.',
    'ten',
    (recap) => recap.summary.totalGames >= 10,
  ),
  ach(
    'twenty-games',
    '직관 20경기',
    '한 시즌 직관이 20경기를 넘었습니다.',
    'twenty',
    (recap) => recap.summary.totalGames >= 20,
  ),
  ach(
    'thirty-games',
    '직관 30경기',
    '한 시즌 직관이 30경기를 넘었습니다.',
    'thirty',
    (recap) => recap.summary.totalGames >= 30,
  ),
  ach(
    'winrate-70',
    '승률 7할',
    '직관 승률이 70%를 넘었습니다.',
    'seventy',
    (recap) => recap.summary.totalGames >= 5 && recap.summary.winRate >= 70,
  ),
  ach(
    'winrate-80',
    '승률 8할',
    '직관 승률이 80%를 넘었습니다.',
    'eighty',
    (recap) => recap.summary.totalGames >= 5 && recap.summary.winRate >= 80,
  ),
  ach(
    'undefeated',
    '무패 신화',
    '5경기 이상 직관에서 패배가 없습니다.',
    'undefeated',
    (recap) =>
      recap.summary.totalGames >= 5 &&
      recap.summary.losses === 0 &&
      recap.summary.wins > 0,
  ),
  ach(
    'all-stadiums',
    '전국 구장 순례',
    '서로 다른 구장 6곳 이상에서 직관했습니다.',
    'stadiums',
    (recap) => recap.stadiumCount >= 6,
  ),
  ach(
    'all-opponents',
    '9구단 상대 완료',
    '한화를 제외한 상대를 폭넓게 만났습니다.',
    'nine-teams',
    (recap) => recap.opponentCount >= 8,
  ),
  ach(
    'home-fortress',
    '홈 요새',
    '홈 직관이 원정보다 많고 홈 승리가 있습니다.',
    'home',
    (recap) => recap.homeGames >= 3 && recap.homeGames > recap.awayGames && recap.homeWins >= 2,
  ),
  ach(
    'away-voyager',
    '원정 원정대',
    '원정 직관을 세 번 이상 떠났습니다.',
    'away',
    (recap) => recap.awayGames >= 3,
  ),
  ach(
    'weekend-warrior',
    '주말 전사',
    '주말·공휴일 직관이 다섯 번 이상입니다.',
    'weekend-warrior',
    (recap) => recap.weekendCount >= 5,
  ),
  ach(
    'weekday-hero',
    '평일 히어로',
    '평일 직관을 다섯 번 이상 소화했습니다.',
    'weekday',
    (recap) => recap.weekdayCount >= 5,
  ),
  ach(
    'blowout',
    '대승 목격',
    '5점 차 이상 승리를 직관했습니다.',
    'blowout',
    (recap) => recap.blowoutWins >= 1,
  ),
  ach(
    'close-win',
    '한점 차 승요',
    '1점 차 승리를 직관했습니다.',
    'close',
    (recap) => recap.closeWins >= 1,
  ),
  ach(
    'draw-collector',
    '무승부 수집가',
    '직관 경기에서 무승부를 경험했습니다.',
    'draw',
    (recap) => recap.draws >= 1,
  ),
  ach(
    'daejeon-pilgrim',
    '대전 성지순례',
    '대전 홈경기를 다섯 번 이상 찾았습니다.',
    'daejeon',
    (recap) =>
      recap.records.filter((row) => String(row.match?.stadium || '').includes('대전')).length >= 5,
  ),
  ach(
    'jamsil-away',
    '잠실 원정대',
    '잠실 원정 직관을 두 번 이상 했습니다.',
    'jamsil',
    (recap) =>
      recap.records.filter(
        (row) =>
          String(row.match?.stadium || '').includes('잠실') && row.match?.home_away === 'AWAY',
      ).length >= 2,
  ),
  ach(
    'perfect-home',
    '홈 전승',
    '홈 직관 3경기 이상을 모두 이겼습니다.',
    'perfect-home',
    (recap) => recap.homeGames >= 3 && recap.homeWins === recap.homeGames,
  ),
  ach(
    'perfect-weekend',
    '주말 전승',
    '주말 직관 3경기 이상을 모두 이겼습니다.',
    'perfect-weekend',
    (recap) => recap.weekendGames >= 3 && recap.weekendWins === recap.weekendGames,
  ),
]

export function evaluateRecapAchievements(recap) {
  const unlocked = []
  const locked = []
  for (const item of RECAP_ACHIEVEMENTS) {
    const earned = Boolean(item.test(recap))
    const dynamicTitle =
      item.id === 'peak-month' && recap.peakMonth
        ? `${recap.peakMonth.month}월 최다직관`
        : item.id === 'month-five' && recap.monthsWithFive[0]
          ? `${recap.monthsWithFive[0].month}월 5회 이상 직관`
          : item.id === 'master-hunter' && recap.topHunt?.mascot
            ? recap.topHunt.mascot.hunter
            : item.title
    const dynamicDesc =
      item.id === 'peak-month' && recap.peakMonth
        ? `${recap.peakMonth.month}월에 ${recap.peakMonth.count}번 직관했습니다.`
        : item.id === 'master-hunter' && recap.topHunt
          ? `${recap.topHunt.team}를 상대로 ${recap.topHunt.wins}승을 거뒀습니다.`
          : item.description
    const row = {
      ...item,
      title: dynamicTitle,
      description: dynamicDesc,
      earned,
    }
    if (earned) unlocked.push(row)
    else locked.push(row)
  }
  return { unlocked, locked, total: RECAP_ACHIEVEMENTS.length }
}

export const RECAP_ACHIEVEMENT_COUNT = RECAP_ACHIEVEMENTS.length
