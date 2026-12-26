import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import RecapAchievementIcon from './RecapAchievementIcon'
import RecapAvatar from './RecapAvatar'
import RecapFinaleFit from './RecapFinaleFit'
import RecapFutCard from './RecapFutCard'
import RecapSeasonFx from './RecapSeasonFx'
import { fetchAttendanceLeaderboard } from '../lib/leaderboard'
import { isLocalMockUser } from '../lib/localDev'
import { getLocalMockLeaderboard, getLocalMockMatches } from '../lib/localMockData'
import { fetchMemberRecapSource } from '../lib/memberRecap'
import { getHanwhaPlayerPhotoUrl } from '../lib/kboPlayerPhotos'
import { getLocalHanwhaEmblemUrl, getRecapEagleUrl } from '../lib/recapBadges'
import { evaluateRecapAchievements } from '../lib/recapAchievements'
import {
  canvasToPngDataUrl,
  captureRecapCardFrame,
  copyCanvasPng,
  downloadCanvasPng,
  needsLongPressImageSave,
  openPngDataUrlWindow,
  RECAP_CARD_FRAME_SELECTOR,
  renderRecapCardCanvas,
} from '../lib/recapCardExport'
import { buildPlayerFutCard, buildRecapCard } from '../lib/recapCards'
import {
  clearRecapResume,
  getRecapSeasonYear,
  writeRecapResume,
  writeRecapSeen,
} from '../lib/recapSeason'
import { buildYearRecap } from '../lib/recapStats'
import { supabase } from '../lib/supabase'
import { getOpponentTeamLogoUrl } from '../lib/teamLogos'
import { buildRecapAvatarCandidates } from '../lib/recapAvatar'
import { getUserDisplayFields } from '../lib/userDisplay'

const PAGE_COUNT = 8
const SWIPE_THRESHOLD = 48

const formatMd = (iso) => {
  if (!iso) return '–'
  const d = new Date(`${iso}T12:00:00`)
  return `${d.getMonth() + 1}월 ${d.getDate()}일`
}

function PlayerHighlight({ player, tone, winRate }) {
  const card = buildPlayerFutCard(player, tone)
  if (!card) {
    return <p className="recap-empty">직관 경기 선수 기록이 아직 부족합니다.</p>
  }
  return <RecapFutCard card={card} playerName={player.playerName} winRate={winRate} />
}

export default function YearRecapOverlay({
  user,
  userId,
  viewerUserId = userId,
  userDisplayName,
  initialPage = 0,
  onClose,
  cardOnly = false,
  subjectProfile = null,
}) {
  const navigate = useNavigate()
  const season = getRecapSeasonYear()
  const [page, setPage] = useState(initialPage)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [attendanceRecords, setAttendanceRecords] = useState([])
  const [allMatches, setAllMatches] = useState([])
  const [leaderboardRows, setLeaderboardRows] = useState([])
  const [profileRow, setProfileRow] = useState(subjectProfile)
  const [cardMessage, setCardMessage] = useState('')
  const [cardBusy, setCardBusy] = useState(false)
  const [savePreviewUrl, setSavePreviewUrl] = useState('')
  const touchStartX = useRef(null)
  const pointerStartX = useRef(null)
  const viewportRef = useRef(null)

  const viewingSelf = Boolean(viewerUserId && userId === viewerUserId)
  const displayName =
    profileRow?.display_alias?.trim() ||
    profileRow?.display_name?.trim() ||
    userDisplayName ||
    (viewingSelf ? getUserDisplayFields(user).displayName : '회원')
  const avatarSrc =
    buildRecapAvatarCandidates(viewingSelf ? user : null, profileRow, 120)[0] ?? ''

  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setLoading(true)
      setError('')
      try {
        if (!supabase || isLocalMockUser(viewerUserId)) {
          const source = await fetchMemberRecapSource({
            supabase,
            viewerUserId,
            subjectUserId: userId,
          })
          if (cancelled) return
          setAttendanceRecords(source.attendanceRecords)
          setAllMatches(getLocalMockMatches())
          setLeaderboardRows(getLocalMockLeaderboard())
          if (subjectProfile) setProfileRow(subjectProfile)
          setLoading(false)
          return
        }
        const [source, leaderboard, profileRes] = await Promise.all([
          fetchMemberRecapSource({
            supabase,
            viewerUserId,
            subjectUserId: userId,
          }),
          fetchAttendanceLeaderboard(supabase),
          viewingSelf
            ? supabase
                .from('profiles')
                .select('display_name, display_alias, avatar_url')
                .eq('id', userId)
                .maybeSingle()
            : Promise.resolve({ data: subjectProfile, error: null }),
        ])
        if (cancelled) return
        if (profileRes.error) {
          setError(profileRes.error.message)
          setLoading(false)
          return
        }
        setAllMatches(source.matches ?? [])
        setAttendanceRecords(source.attendanceRecords)
        setLeaderboardRows(leaderboard.data ?? [])
        if (profileRes.data) setProfileRow(profileRes.data)
        else if (subjectProfile) setProfileRow(subjectProfile)
        setLoading(false)
      } catch (loadError) {
        if (cancelled) return
        setError(loadError.message || '리캡 카드를 불러오지 못했습니다.')
        setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [
    userId,
    viewerUserId,
    viewingSelf,
    subjectProfile,
  ])

  const recap = useMemo(
    () =>
      buildYearRecap({
        season,
        userId,
        attendanceRecords,
        allMatches,
        leaderboardRows,
      }),
    [season, userId, attendanceRecords, allMatches, leaderboardRows],
  )
  const achievements = useMemo(() => evaluateRecapAchievements(recap), [recap])
  const card = useMemo(
    () => buildRecapCard(recap, { userId, displayName, achievements }),
    [recap, userId, displayName, achievements],
  )

  const go = useCallback((next) => {
    setPage(Math.max(0, Math.min(PAGE_COUNT - 1, next)))
    if (viewportRef.current) viewportRef.current.scrollLeft = 0
  }, [])

  const finish = useCallback(() => {
    if (!cardOnly && viewingSelf) {
      writeRecapSeen(season)
      clearRecapResume(season)
    }
    onClose?.()
  }, [cardOnly, onClose, season, viewingSelf])

  const goAttendance = () => {
    writeRecapResume(season, 1)
    onClose?.()
    navigate('/attendance')
  }

  const onTouchStart = (e) => {
    touchStartX.current = e.changedTouches[0]?.clientX ?? null
  }
  const onTouchEnd = (e) => {
    const start = touchStartX.current
    const end = e.changedTouches[0]?.clientX
    touchStartX.current = null
    if (start == null || end == null) return
    const dx = end - start
    if (Math.abs(dx) < SWIPE_THRESHOLD) return
    if (dx < 0) go(page + 1)
    else go(page - 1)
  }
  const onPointerDown = (e) => {
    if (e.pointerType === 'touch') return
    if (e.target.closest('button, a, input')) return
    pointerStartX.current = e.clientX
  }
  const onPointerUp = (e) => {
    if (e.pointerType === 'touch') return
    const start = pointerStartX.current
    pointerStartX.current = null
    if (start == null) return
    const dx = e.clientX - start
    if (Math.abs(dx) < SWIPE_THRESHOLD) return
    if (dx < 0) go(page + 1)
    else go(page - 1)
  }

  const exportCard = async () => {
    setCardBusy(true)
    setCardMessage('')
    try {
      const frame = document.querySelector(RECAP_CARD_FRAME_SELECTOR)
      if (frame) {
        try {
          return await captureRecapCardFrame(frame)
        } catch {
          /* 화면 캡처가 실패하면 기존 캔버스 렌더로 저장합니다. */
        }
      }
      const photoNames = card.photoPlayers?.length
        ? card.photoPlayers
        : [recap.bestPlayer?.playerName].filter(Boolean)
      return await renderRecapCardCanvas(card, {
        playerPhotoUrl: getHanwhaPlayerPhotoUrl(photoNames[0]),
        playerPhotoUrls: photoNames.map((name) => getHanwhaPlayerPhotoUrl(name)),
        emblemUrl: getLocalHanwhaEmblemUrl(),
        winRate: card.winRate,
      })
    } finally {
      setCardBusy(false)
    }
  }

  const openCardImageForLongPress = (canvas) => {
    const dataUrl = canvasToPngDataUrl(canvas)
    const filename = `winfairy-recap-${season}-${displayName}.png`
    const opened = openPngDataUrlWindow(dataUrl, filename)
    if (!opened) setSavePreviewUrl(dataUrl)
    setCardMessage(
      opened
        ? '오류가 나서 새 창으로 띄웠습니다. 이미지를 길게 눌러 저장해 주세요.'
        : '오류가 나서 이미지를 띄웠습니다. 이미지를 길게 눌러 저장해 주세요.',
    )
  }

  const handleCopy = async () => {
    let canvas = null
    try {
      canvas = await exportCard()
      if (needsLongPressImageSave()) {
        openCardImageForLongPress(canvas)
        return
      }
      await copyCanvasPng(canvas)
      setCardMessage('카드 이미지를 복사했습니다.')
    } catch (err) {
      try {
        if (!canvas) canvas = await exportCard()
        openCardImageForLongPress(canvas)
      } catch {
        setCardMessage(err.message || '복사에 실패했습니다.')
      }
    }
  }

  const handleSave = async () => {
    let canvas = null
    try {
      canvas = await exportCard()
      if (needsLongPressImageSave()) {
        openCardImageForLongPress(canvas)
        return
      }
      await downloadCanvasPng(canvas, `winfairy-recap-${season}-${displayName}.png`)
      setCardMessage('카드 이미지를 저장했습니다.')
    } catch (err) {
      try {
        if (!canvas) canvas = await exportCard()
        openCardImageForLongPress(canvas)
      } catch {
        setCardMessage(err.message || '저장에 실패했습니다.')
      }
    }
  }

  const opponentRows = recap.stats.byOpponent.filter((row) => row.total > 0)
  const rankedOpponents = [...opponentRows].sort(
    (a, b) => b.winRate - a.winRate || b.wins - a.wins || b.total - a.total || a.label.localeCompare(b.label, 'ko'),
  )
  const bestOpponent = rankedOpponents[0] ?? null
  const worstOpponent = rankedOpponents.length
    ? [...rankedOpponents].sort(
        (a, b) => a.winRate - b.winRate || b.losses - a.losses || b.total - a.total || a.label.localeCompare(b.label, 'ko'),
      )[0]
    : null
  const hasBatchim = (name) => {
    const code = String(name || '').slice(-1).charCodeAt(0)
    return code >= 0xac00 && code <= 0xd7a3 && (code - 0xac00) % 28 !== 0
  }
  const wasTeam = (name) => `${name}${hasBatchim(name) ? '이었어요' : '였어요'}`
  const wasTeamAnd = (name) => `${name}${hasBatchim(name) ? '이었고' : '였고'}`
  const wasDate = (label) => `${label}${hasBatchim(label) ? '이었습니다' : '였습니다'}`
  const opponentStory = (() => {
    if (!bestOpponent) return ''
    if (!worstOpponent || bestOpponent.label === worstOpponent.label) {
      return `올해 함께한 상대는 ${wasTeamAnd(bestOpponent.label)}, 승률 ${bestOpponent.winRate}%로 그 팀과의 하루하루가 오래 남을 것 같아요.`
    }
    return `올해 나와 함께했을 때 가장 승률이 높았던 팀은 ${wasTeam(bestOpponent.label)}. ${bestOpponent.wins}승 ${bestOpponent.losses}패, ${bestOpponent.winRate}%의 기운이 참 든든했답니다. 반대로 가장 승률이 낮았던 팀은 ${wasTeamAnd(worstOpponent.label)}, ${worstOpponent.wins}승 ${worstOpponent.losses}패로 조금 아쉬운 날이 더 많았어요. 그래도 그 경기들까지 함께해 준 마음이 올해를 더 따뜻하게 만들어 주었습니다.`
  })()

  if (cardOnly) {
    return (
      <div
        className="recap-overlay"
        role="dialog"
        aria-modal="true"
        aria-label={`${displayName} 리캡 카드`}
      >
        <div className="recap-backdrop" onClick={finish} />
        <div className="recap-stage recap-stage--card-only">
          <header className="recap-top">
            <p className="recap-season-label">{season} SEASON RECAP</p>
            <button type="button" className="recap-skip" onClick={finish}>
              닫기
            </button>
          </header>
          {loading ? <p className="recap-status">카드를 불러오는 중...</p> : null}
          {error ? <p className="recap-status recap-status--error">{error}</p> : null}
          {!loading && !error ? (
            <section className="recap-page recap-page--finale recap-card-only">
              <p className="recap-kicker">ITEM CARD</p>
              <h2 className="do-hyeon-regular">{displayName} 님의 승리요정 카드</h2>
              <RecapFinaleFit>
                <RecapFutCard
                  card={card}
                  avatarUrl={avatarSrc}
                  playstyles={card.playstyles}
                  winRate={card.winRate}
                />
              </RecapFinaleFit>
            </section>
          ) : null}
        </div>
      </div>
    )
  }

  return (
    <div className="recap-overlay" role="dialog" aria-modal="true" aria-label={`${season} 시즌 리캡`}>
      <div className="recap-backdrop" />
      <div
        className="recap-stage"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
      >
        <header className="recap-top">
          <p className="recap-season-label">{season} SEASON RECAP</p>
          <button type="button" className="recap-skip" onClick={finish}>
            건너뛰기
          </button>
        </header>

        {loading ? <p className="recap-status">한 해 기록을 모으는 중...</p> : null}
        {error ? <p className="recap-status recap-status--error">{error}</p> : null}

        {!loading && !error ? (
          <div className="recap-viewport" ref={viewportRef}>
            <div
              className="recap-track"
              style={{ transform: `translateX(-${page * 100}%)` }}
            >
              <section className="recap-page recap-page--story recap-page--welcome">
                <RecapSeasonFx variant="welcome" />
                <div className="recap-welcome">
                  <RecapAvatar
                    user={user}
                    profileRow={profileRow}
                    displayName={displayName}
                  />
                  <p className="recap-kicker">{season} 시즌</p>
                  <h2 className="do-hyeon-regular">{displayName}님, 한 해 동안 수고 많으셨어요</h2>
                  <p>
                    대전 구장의 조명 아래서도, 원정 버스가 달리던 밤에도 한화의 이름은
                    늘 당신 하루의 한가운데에 있었습니다. 이긴 날의 함성도, 아쉽게
                    돌아서던 저녁도 모두 올해를 만든 장면이에요.
                  </p>
                  <p>
                    {recap.summary.totalGames
                      ? `당신이 야구장을 지킨 날은 ${recap.summary.totalGames}경기, 그중 한화가 웃은 날은 ${recap.summary.wins}번이었습니다. 승률 ${recap.summary.winRate}%의 온기가 이 리캡 안에 고스란히 남아 있어요.`
                      : '아직 올해 직관 기록이 비어 있어도 괜찮아요. 한화를 응원한 마음부터가 이 리캡의 첫 장입니다.'}
                  </p>
                  {recap.summary.totalGames ? (
                    <div className="recap-welcome-chips">
                      <span>{recap.summary.wins}승 {recap.summary.losses}패{recap.summary.draws ? ` ${recap.summary.draws}무` : ''}</span>
                      <span>승률 {recap.summary.winRate}%</span>
                      <span>직관 {recap.summary.totalGames}경기</span>
                    </div>
                  ) : null}
                  <p>
                    이제 왼쪽으로 넘기며, 나와 한화 이글스가 함께 만든 올해의
                    이야기를 천천히 열어볼게요. 날개짓처럼 가볍게, 그래도 오래
                    남을 장면들로 채워 두었습니다.
                  </p>
                </div>
              </section>

              <section className="recap-page recap-page--story">
                <RecapSeasonFx variant="attendance" />
                <p className="recap-kicker">ATTENDANCE</p>
                <h2 className="do-hyeon-regular">올해의 직관 기록</h2>
                <p className="recap-lead recap-story">
                  {recap.summary.totalGames
                    ? `${displayName}님이 한화의 경기를 직접 지킨 날은 ${recap.summary.totalGames}번이었어요. 평일 퇴근길에도, 주말 아침에도 야구장으로 향한 그 발걸음이 올해 응원의 뼈대가 되었습니다.`
                    : '아직 올해 직관 기록이 없습니다. 갔던 경기가 있다면 아래에서 채워 주세요.'}
                </p>
                <div className="recap-stat-grid">
                  <div>
                    <strong>{recap.summary.totalGames}</strong>
                    <span>확정 직관</span>
                  </div>
                  <div>
                    <strong>{recap.weekendCount}</strong>
                    <span>주말·공휴일</span>
                  </div>
                  <div>
                    <strong>{recap.homeGames}</strong>
                    <span>홈 직관</span>
                  </div>
                  <div>
                    <strong>{recap.awayGames}</strong>
                    <span>원정 직관</span>
                  </div>
                </div>
                <p className="recap-lead">
                  {recap.firstAttendance
                    ? `첫 직관은 ${formatMd(recap.firstAttendance)}, 마지막 직관은 ${wasDate(formatMd(recap.lastAttendance))}. 시즌의 시작과 끝을 잇는 긴 응원이었네요.`
                    : '첫 직관 날짜를 아직 기록하지 못했습니다.'}
                </p>
                {recap.peakMonth ? (
                  <p className="recap-lead">
                    가장 뜨거웠던 달은 {recap.peakMonth.month}월이었어요. 그달에만 {recap.peakMonth.count}번이나 야구장을 찾았고, 한화와 가장 가까이 숨 쉬던 시간이었습니다.
                  </p>
                ) : null}
                {recap.summary.totalGames ? (
                  <p className="recap-lead recap-story">
                    홈에서는 {recap.homeGames}경기 중 {recap.homeWins}승, 원정에서는 {recap.awayGames}경기 중 {recap.awayWins}승을 함께했습니다.
                    서로 다른 구장 {recap.stadiumCount}곳, 상대 {recap.opponentCount}팀을 만났고
                    가장 긴 연속 직관은 {recap.attendStreak}경기, 가장 긴 연승은 {recap.winStreak}경기였습니다.
                    평일 {recap.weekdayCount}번, 주말·공휴일 {recap.weekendCount}번의 직관이 올해의 달력을 주황빛으로 물들였어요.
                  </p>
                ) : null}
                {recap.monthRows.length ? (
                  <ul className="recap-month-bars" aria-label="월별 직관">
                    {[...recap.monthRows]
                      .sort((a, b) => a.month - b.month)
                      .map((row) => {
                        const max = Math.max(...recap.monthRows.map((item) => item.count), 1)
                        return (
                          <li key={row.key}>
                            <span>{row.month}월</span>
                            <i style={{ width: `${Math.max(12, (row.count / max) * 100)}%` }} />
                            <em>{row.count}</em>
                          </li>
                        )
                      })}
                  </ul>
                ) : null}
                {recap.audit.needsInput || recap.audit.emptyMonths.length ? (
                  <div className="recap-audit">
                    <p>
                      {recap.summary.totalGames === 0
                        ? '입력된 직관이 없어요. 올해 갔던 경기가 있다면 지금 채워 주세요.'
                        : recap.audit.emptyMonths.length
                          ? `${recap.audit.emptyMonths.map((m) => `${Number(m)}월`).join(', ')} 기록이 비어 있어요. 빠진 날이 있다면 추가할 수 있습니다.`
                          : '경기와 연결되지 않은 날짜가 있습니다. 기록을 한 번 확인해 주세요.'}
                    </p>
                    <button type="button" className="recap-primary" onClick={goAttendance}>
                      직관일 입력하러 가기
                    </button>
                    <button type="button" className="recap-ghost" onClick={() => go(page + 1)}>
                      기록은 괜찮아요, 다음
                    </button>
                  </div>
                ) : (
                  <div className="recap-audit recap-audit--ok">
                    <p>직관 기록이 잘 정리되어 있습니다. 바로 다음 장으로 넘어갈 수 있어요.</p>
                    <button type="button" className="recap-ghost" onClick={goAttendance}>
                      빠진 날이 있으면 추가하기
                    </button>
                  </div>
                )}
              </section>

              <section className="recap-page">
                <p className="recap-kicker">WIN RATE</p>
                <h2 className="do-hyeon-regular">승률과 팀별 상대 전적</h2>
                <p className="recap-big-rate">{recap.summary.winRate}%</p>
                <p className="recap-lead">
                  {recap.summary.wins}승 {recap.summary.losses}패
                  {recap.summary.draws ? ` ${recap.summary.draws}무` : ''} · 총{' '}
                  {recap.summary.totalGames}경기
                </p>
                {recap.ranks.winRateRank ? (
                  <p className="recap-lead">수다방 승률 순위 {recap.ranks.winRateRank}위</p>
                ) : null}
                {opponentStory ? <p className="recap-lead recap-story">{opponentStory}</p> : null}
                <ul className="recap-opponent-list">
                  {opponentRows.length ? (
                    opponentRows.map((row) => {
                      const logo = getOpponentTeamLogoUrl(row.label)
                      return (
                        <li key={row.label}>
                          {logo ? <img src={logo} alt="" /> : <span className="recap-logo-fallback" />}
                          <strong>{row.label}</strong>
                          <span>
                            {row.wins}승 {row.losses}패
                          </span>
                          <em>{row.winRate}%</em>
                        </li>
                      )
                    })
                  ) : (
                    <li className="recap-empty">아직 상대팀 전적이 없습니다.</li>
                  )}
                </ul>
              </section>

              <section className="recap-page">
                <p className="recap-kicker">BEST PLAYER</p>
                <h2 className="do-hyeon-regular">올해 나와 함께 빛난 선수</h2>
                <p className="recap-lead">
                  내가 직관한 경기마다의 타격·투구 기록을 합산해, 가장 큰 힘을 보탠 한화
                  선수입니다.
                </p>
                <PlayerHighlight
                  key={recap.bestPlayer?.playerName || 'best'}
                  player={recap.bestPlayer}
                  tone="best"
                  winRate={recap.summary.winRate}
                />
              </section>

              <section className="recap-page">
                <p className="recap-kicker">TOUGH DAYS</p>
                <h2 className="do-hyeon-regular">아쉬움이 남았던 선수</h2>
                <p className="recap-lead">
                  직관 경기에서 실제로 출전한 선수 가운데 기여도가 가장 낮았던 선수입니다.
                  다음 시즌엔 반등을 같이 응원해요.
                </p>
                <PlayerHighlight
                  key={recap.worstPlayer?.playerName || 'worst'}
                  player={recap.worstPlayer}
                  tone="worst"
                  winRate={recap.summary.winRate}
                />
              </section>

              <section className="recap-page recap-page--scroll">
                <p className="recap-kicker">ACHIEVEMENTS</p>
                <h2 className="do-hyeon-regular">올해 달성한 업적</h2>
                <p className="recap-lead">
                  {achievements.unlocked.length} / {achievements.total}개 달성
                </p>
                <div className="recap-ach-grid">
                  {achievements.unlocked.map((item) => (
                    <article key={item.id} className="recap-ach-card">
                      <RecapAchievementIcon icon={item.icon} earned />
                      <div>
                        <strong>{item.title}</strong>
                        <p>{item.description}</p>
                      </div>
                    </article>
                  ))}
                </div>
                {achievements.unlocked.length === 0 ? (
                  <p className="recap-empty">아직 해금된 업적이 없습니다. 직관을 채워 보세요.</p>
                ) : null}
                {achievements.locked.length ? (
                  <>
                    <h3 className="recap-locked-title">아직 잠긴 업적</h3>
                    <div className="recap-ach-grid recap-ach-grid--locked">
                      {achievements.locked.slice(0, 8).map((item) => (
                        <article key={item.id} className="recap-ach-card is-locked">
                          <RecapAchievementIcon icon={item.icon} earned={false} />
                          <div>
                            <strong>{item.title}</strong>
                            <p>{item.description}</p>
                          </div>
                        </article>
                      ))}
                    </div>
                  </>
                ) : null}
              </section>

              <section className="recap-page">
                <p className="recap-kicker">ITEM CARD</p>
                <h2 className="do-hyeon-regular">올해의 승리요정 카드</h2>
                <RecapFutCard
                  card={card}
                  avatarUrl={avatarSrc}
                  playstyles={card.playstyles}
                  winRate={card.winRate}
                />
              </section>

              <section className="recap-page recap-page--finale">
                <p className="recap-kicker">THANK YOU</p>
                <h2 className="do-hyeon-regular">한 해 동안 수다방과 함께 해주셔서 감사합니다.</h2>
                <p className="recap-lead">내년에도 잘 지내봐요.</p>
                <RecapFinaleFit>
                  <RecapFutCard
                    card={card}
                    avatarUrl={avatarSrc}
                    playstyles={card.playstyles}
                    winRate={card.winRate}
                  />
                </RecapFinaleFit>
                <div className="recap-card-actions">
                  <button
                    type="button"
                    className="recap-primary"
                    disabled={cardBusy}
                    onClick={() => void handleCopy()}
                  >
                    카드 이미지 복사
                  </button>
                  <button
                    type="button"
                    className="recap-ghost"
                    disabled={cardBusy}
                    onClick={() => void handleSave()}
                  >
                    카드 이미지 저장
                  </button>
                </div>
                {cardMessage ? <p className="recap-card-message">{cardMessage}</p> : null}
                <button type="button" className="recap-primary recap-finish" onClick={finish}>
                  메인으로 돌아가기
                </button>
              </section>
            </div>
          </div>
        ) : null}

        {page === 0 && !loading && !error ? (
          <img className="recap-welcome-suri" src={getRecapEagleUrl()} alt="" />
        ) : null}

        <footer className="recap-nav">
          <button type="button" className="recap-ghost" disabled={page === 0} onClick={() => go(page - 1)}>
            이전
          </button>
          <div className="recap-dots" aria-hidden>
            {Array.from({ length: PAGE_COUNT }, (_, i) => (
              <span key={i} className={i === page ? 'is-active' : ''} />
            ))}
          </div>
          {page < PAGE_COUNT - 1 ? (
            <button type="button" className="recap-primary" onClick={() => go(page + 1)}>
              다음
            </button>
          ) : (
            <button type="button" className="recap-primary" onClick={finish}>
              완료
            </button>
          )}
        </footer>
        <p className="recap-swipe-hint">왼쪽으로 밀어 다음 페이지를 볼 수 있어요</p>
      </div>
      {savePreviewUrl ? (
        <div className="recap-save-preview" role="dialog" aria-modal="true" aria-label="카드 이미지 저장">
          <p>오류가 나서 이미지를 띄웠습니다. 이미지를 길게 눌러 저장해 주세요.</p>
          <img src={savePreviewUrl} alt="승리요정 카드" />
          <button type="button" className="recap-primary" onClick={() => setSavePreviewUrl('')}>
            닫기
          </button>
        </div>
      ) : null}
    </div>
  )
}
