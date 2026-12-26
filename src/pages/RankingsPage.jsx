import { useCallback, useEffect, useMemo, useState } from 'react'
import YearRecapOverlay from '../components/YearRecapOverlay'
import { fetchAttendanceLeaderboard } from '../lib/leaderboard'
import { LEADERBOARD_UPDATED_EVENT } from '../lib/refreshLeaderboard'
import { supabase } from '../lib/supabase'
import { isLocalMockUser } from '../lib/localDev'
import { getLocalMockLeaderboard } from '../lib/localMockData'
import { optimizeAvatarUrl, normalizeAvatarUrl } from '../lib/userDisplay'

const RANKINGS_AVATAR_PX = 40
const PODIUM_AVATAR_PX = { gold: 72, silver: 58, bronze: 58 }

const PODIUM_LAYOUT = [
  { place: 2, medal: '🥈', modifier: 'silver' },
  { place: 1, medal: '🥇', modifier: 'gold' },
  { place: 3, medal: '🥉', modifier: 'bronze' },
]

const SORTABLE_COLUMNS = [
  { key: 'games', label: '경기' },
  { key: 'wins', label: '승' },
  { key: 'losses', label: '패' },
  { key: 'draws', label: '무' },
  { key: 'win_rate', label: '승률' },
]

/** 동률 시 이름 정렬 — 순위 표에는 항상 카카오(프로필) 닉네임만 사용 */
const rankNameLabel = (row) => String(row?.display_name ?? '')

/** 동률 시 2·3차 정렬 (방향: asc | desc) */
const SORT_TIE_BREAKERS = {
  games: [
    ['wins', 'desc'],
    ['losses', 'asc'],
    ['draws', 'asc'],
  ],
  wins: [
    ['losses', 'asc'],
    ['draws', 'asc'],
  ],
  losses: [
    ['wins', 'asc'],
    ['draws', 'asc'],
  ],
  draws: [
    ['wins', 'desc'],
    ['losses', 'asc'],
  ],
  win_rate: [
    ['wins', 'desc'],
    ['losses', 'asc'],
    ['draws', 'asc'],
  ],
}

const compareField = (a, b, field, direction) => {
  const diff = a[field] - b[field]
  if (diff === 0) return 0
  return direction === 'desc' ? -diff : diff
}

const compareRankedRows = (a, b, sortKey, sortDir) => {
  const primaryDir = sortDir === 'desc' ? 'desc' : 'asc'
  let result = compareField(a, b, sortKey, primaryDir)
  if (result !== 0) return result

  for (const [field, direction] of SORT_TIE_BREAKERS[sortKey] ?? []) {
    result = compareField(a, b, field, direction)
    if (result !== 0) return result
  }

  return String(rankNameLabel(a)).localeCompare(String(rankNameLabel(b)), 'ko')
}

const formatPodiumStat = (row, sortKey) => {
  switch (sortKey) {
    case 'games':
      return `${row.games}경기`
    case 'wins':
      return `${row.wins}승`
    case 'losses':
      return `${row.losses}패`
    case 'draws':
      return `${row.draws}무`
    case 'win_rate':
      return `${row.win_rate.toFixed(1)}%`
    default:
      return `${row.wins}승`
  }
}

/** 순위 표는 카카오 닉네임만; 말풍선은 별명이 있을 때만 별명 텍스트 표시 */
function trimmedDisplayAlias(displayAlias) {
  return String(displayAlias ?? '').trim()
}

function RankingsUserCell({ displayName, displayAlias, avatarUrl }) {
  const [imgStage, setImgStage] = useState(0)
  const label = displayName || '회원'
  const aliasTip = trimmedDisplayAlias(displayAlias)
  const showAliasTip = aliasTip.length > 0
  const initial = label.slice(0, 1)

  const avatarCandidates = useMemo(() => {
    const secured = normalizeAvatarUrl(avatarUrl)
    const dpr =
      typeof window !== 'undefined'
        ? Math.min(Math.max(window.devicePixelRatio || 1, 1), 2)
        : 2

    return [
      optimizeAvatarUrl(avatarUrl, RANKINGS_AVATAR_PX, {
        devicePixelRatio: dpr,
        minRequestPx: RANKINGS_AVATAR_PX,
      }),
      optimizeAvatarUrl(avatarUrl, RANKINGS_AVATAR_PX, {
        devicePixelRatio: 1,
        minRequestPx: RANKINGS_AVATAR_PX,
      }),
      secured,
    ].filter((candidate, index, list) => candidate && list.indexOf(candidate) === index)
  }, [avatarUrl])

  useEffect(() => {
    setImgStage(0)
  }, [avatarUrl])

  const avatarSrc = avatarCandidates[imgStage] ?? ''
  const showImage = Boolean(avatarSrc) && imgStage < avatarCandidates.length

  return (
    <span className="rankings-user-cell">
      {showImage ? (
        <span className="rankings-user-avatar-wrap">
          <img
            key={avatarSrc}
            className="rankings-user-avatar"
            src={avatarSrc}
            alt=""
            width={RANKINGS_AVATAR_PX}
            height={RANKINGS_AVATAR_PX}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImgStage((prev) => prev + 1)}
          />
        </span>
      ) : (
        <span
          className="rankings-user-avatar user-avatar user-avatar-fallback"
          aria-hidden
        >
          {initial}
        </span>
      )}
      <span
        className={`rankings-nickname-hover${showAliasTip ? ' rankings-nickname-hover--has-tip' : ''}`}
      >
        <span className="rankings-name rankings-nickname-hover__label">{label}</span>
        {showAliasTip ? (
          <span className="rankings-nickname-hover__tip" aria-hidden="true">
            {aliasTip}
          </span>
        ) : null}
      </span>
    </span>
  )
}

function RankingsPodiumAvatar({ displayName, displayAlias, avatarUrl, modifier }) {
  const [imgStage, setImgStage] = useState(0)
  const label = displayName || '회원'
  const aliasTip = trimmedDisplayAlias(displayAlias)
  const showAliasTip = aliasTip.length > 0
  const initial = label.slice(0, 1)
  const avatarPx = modifier === 'gold' ? PODIUM_AVATAR_PX.gold : PODIUM_AVATAR_PX.silver

  const avatarCandidates = useMemo(() => {
    const secured = normalizeAvatarUrl(avatarUrl)
    const dpr =
      typeof window !== 'undefined'
        ? Math.min(Math.max(window.devicePixelRatio || 1, 1), 2)
        : 2

    return [
      optimizeAvatarUrl(avatarUrl, avatarPx, {
        devicePixelRatio: dpr,
        minRequestPx: avatarPx,
      }),
      optimizeAvatarUrl(avatarUrl, avatarPx, {
        devicePixelRatio: 1,
        minRequestPx: avatarPx,
      }),
      secured,
    ].filter((candidate, index, list) => candidate && list.indexOf(candidate) === index)
  }, [avatarUrl, avatarPx])

  useEffect(() => {
    setImgStage(0)
  }, [avatarUrl, avatarPx])

  const avatarSrc = avatarCandidates[imgStage] ?? ''
  const showImage = Boolean(avatarSrc) && imgStage < avatarCandidates.length

  const handleImageError = () => {
    setImgStage((prev) => prev + 1)
  }

  return (
    <div className={`rankings-podium-avatar rankings-podium-avatar--${modifier}`}>
      {showImage ? (
        <img
          key={avatarSrc}
          className="rankings-podium-avatar-img"
          src={avatarSrc}
          alt=""
          width={avatarPx}
          height={avatarPx}
          loading="eager"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={handleImageError}
        />
      ) : (
        <span className="rankings-podium-avatar-fallback" aria-hidden="true">
          {initial}
        </span>
      )}
      <div
        className={[
          'rankings-nickname-hover',
          'rankings-nickname-hover--podium',
          showAliasTip ? 'rankings-nickname-hover--has-tip' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <span className="rankings-podium-avatar-name rankings-nickname-hover__label">{label}</span>
        {showAliasTip ? (
          <span className="rankings-nickname-hover__tip" aria-hidden="true">
            {aliasTip}
          </span>
        ) : null}
      </div>
    </div>
  )
}

function RankingsPodiumSlot({ place, medal, modifier, row, userId, sortKey }) {
  const isMe = Boolean(userId && row?.user_id === userId)

  return (
    <div
      className={[
        'rankings-podium-slot',
        `rankings-podium-slot--${modifier}`,
        row ? '' : 'rankings-podium-slot--empty',
        isMe ? 'rankings-podium-slot--me' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="rankings-podium-medal" aria-hidden="true">
        {medal}
      </div>
      {row ? (
        <>
          <RankingsPodiumAvatar
            displayName={row.display_name}
            displayAlias={row.display_alias}
            avatarUrl={row.avatar_url}
            modifier={modifier}
          />
          <p className="rankings-podium-stats">
            <span>{formatPodiumStat(row, sortKey)}</span>
          </p>
        </>
      ) : (
        <div className="rankings-podium-placeholder">
          <span className="rankings-podium-placeholder-avatar" aria-hidden="true">
            —
          </span>
          <span className="rankings-podium-placeholder-name">—</span>
        </div>
      )}
      <div className="rankings-podium-block" aria-label={`${place}위`}>
        {place}
      </div>
    </div>
  )
}

function RankingsPodium({ topThree, userId, sortKey }) {
  return (
    <div className="rankings-podium" aria-label="1위부터 3위까지 시상대">
      {PODIUM_LAYOUT.map(({ place, medal, modifier }) => (
        <RankingsPodiumSlot
          key={place}
          place={place}
          medal={medal}
          modifier={modifier}
          row={topThree[place - 1] ?? null}
          userId={userId}
          sortKey={sortKey}
        />
      ))}
    </div>
  )
}

function RankingsSortBar({ sortKey, sortDir, onSort }) {
  return (
    <div className="rankings-sort-bar" role="group" aria-label="정렬 기준">
      {SORTABLE_COLUMNS.map((column) => {
        const active = sortKey === column.key
        return (
          <button
            key={column.key}
            type="button"
            className={`rankings-sort-bar-button${active ? ' rankings-sort-bar-button--active' : ''}`}
            onClick={() => onSort(column.key)}
            aria-pressed={active}
          >
            {column.label}
            {active ? (
              <span className="rankings-sort-bar-icon" aria-hidden="true">
                {sortDir === 'desc' ? '▼' : '▲'}
              </span>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}

function RankingsTableRow({ row, userId, onViewCard }) {
  const isMe = Boolean(userId && row.user_id === userId)
  const label = row.display_name || '회원'
  return (
    <tr className={isMe ? 'rankings-row-me' : undefined}>
      <td>{row.rank}</td>
      <td>
        <RankingsUserCell
          displayName={row.display_name}
          displayAlias={row.display_alias}
          avatarUrl={row.avatar_url}
        />
      </td>
      <td>{row.games}</td>
      <td>{row.wins}</td>
      <td>{row.losses}</td>
      <td>{row.draws}</td>
      <td>{row.win_rate.toFixed(1)}%</td>
      <td>
        <button
          type="button"
          className="rankings-card-button"
          onClick={() => onViewCard(row)}
          aria-label={`${label} 카드보기`}
        >
          카드보기
        </button>
      </td>
    </tr>
  )
}

function SortableHeader({ column, sortKey, sortDir, onSort }) {
  const active = sortKey === column.key
  return (
    <th scope="col">
      <button
        type="button"
        className={`rankings-sort-button${active ? ' rankings-sort-button--active' : ''}`}
        onClick={() => onSort(column.key)}
        aria-sort={
          active ? (sortDir === 'desc' ? 'descending' : 'ascending') : 'none'
        }
      >
        <span className="rankings-sort-label">{column.label}</span>
        <span
          className={`rankings-sort-icon${active ? '' : ' rankings-sort-icon--placeholder'}`}
          aria-hidden
        >
          {active ? (sortDir === 'desc' ? '▼' : '▲') : '▼'}
        </span>
      </button>
    </th>
  )
}

function RankingsPage({ userId }) {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [sortKey, setSortKey] = useState('wins')
  const [sortDir, setSortDir] = useState('desc')
  const [cardMember, setCardMember] = useState(null)
  const cardSubjectProfile = useMemo(
    () =>
      cardMember
        ? {
            display_name: cardMember.display_name,
            display_alias: cardMember.display_alias,
            avatar_url: cardMember.avatar_url,
          }
        : null,
    [cardMember],
  )

  useEffect(() => {
    let cancelled = false

    const load = async ({ background = false } = {}) => {
      if (!supabase || isLocalMockUser(userId)) {
        setRows(getLocalMockLeaderboard())
        setError('')
        setLoading(false)
        return
      }
      if (!background) {
        setLoading(true)
        setError('')
      }
      const { data, error: loadError } = await fetchAttendanceLeaderboard(supabase)
      if (cancelled) return
      if (loadError) {
        if (!background) {
          setError(loadError.message)
          setRows([])
        }
      } else {
        setRows(data ?? [])
        setError('')
      }
      if (!background) setLoading(false)
    }

    void load()

    const onRefresh = () => {
      void load({ background: true })
    }
    window.addEventListener(LEADERBOARD_UPDATED_EVENT, onRefresh)

    return () => {
      cancelled = true
      window.removeEventListener(LEADERBOARD_UPDATED_EVENT, onRefresh)
    }
  }, [userId])

  const handleSort = useCallback((key) => {
    if (key === sortKey) {
      setSortDir((prevDir) => (prevDir === 'desc' ? 'asc' : 'desc'))
    } else {
      setSortKey(key)
      setSortDir('desc')
    }
  }, [sortKey])

  const rankedRows = useMemo(() => {
    const prepared = rows.map((row) => ({
      ...row,
      games: Number(row.games),
      wins: Number(row.wins),
      losses: Number(row.losses ?? 0),
      draws: Number(row.draws ?? 0),
      win_rate: Number(row.win_rate),
    }))

    prepared.sort((a, b) => compareRankedRows(a, b, sortKey, sortDir))

    return prepared.map((row, index) => ({
      ...row,
      rank: index + 1,
    }))
  }, [rows, sortKey, sortDir])

  const isDrawsSortWithNoDraws = useMemo(
    () =>
      sortKey === 'draws' &&
      rankedRows.length > 0 &&
      rankedRows.every((row) => row.draws === 0),
    [sortKey, rankedRows],
  )

  const showPodium = !isDrawsSortWithNoDraws && rankedRows.length > 0
  const podiumRows = useMemo(
    () => (isDrawsSortWithNoDraws ? [] : rankedRows.slice(0, 3)),
    [rankedRows, isDrawsSortWithNoDraws],
  )

  return (
    <section className="rankings-page">
      <div className="card" style={{ textAlign: 'center' }}>
        <h2>승리기운 순위</h2>
        <p className="muted" style={{ textAlign: 'center' }}>
          수다방에서 누가 가장 승리요정일까요?
        </p>

        {loading ? <p>순위를 불러오는 중...</p> : null}
        {error ? <p className="error">{error}</p> : null}

        {!loading && !error && !rankedRows.length ? (
          <p className="muted">아직 직관 데이터가 있는 회원이 없습니다.</p>
        ) : null}

        {!loading && !error && rankedRows.length ? (
          <>
            <RankingsSortBar sortKey={sortKey} sortDir={sortDir} onSort={handleSort} />

            {isDrawsSortWithNoDraws ? (
              <p className="rankings-no-draws-notice" role="status">
                아직 무승부 기록이 없습니다.
              </p>
            ) : null}

            {showPodium ? (
              <RankingsPodium topThree={podiumRows} userId={userId} sortKey={sortKey} />
            ) : null}

            {rankedRows.length ? (
              <div className="table-wrap rankings-table-wrap">
                <table className="rankings-table">
                  <thead>
                    <tr>
                      <th scope="col">순위</th>
                      <th scope="col">닉네임</th>
                      {SORTABLE_COLUMNS.map((column) => (
                        <SortableHeader
                          key={column.key}
                          column={column}
                          sortKey={sortKey}
                          sortDir={sortDir}
                          onSort={handleSort}
                        />
                      ))}
                      <th scope="col">리캡</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rankedRows.map((row) => (
                      <RankingsTableRow
                        key={row.user_id}
                        row={row}
                        userId={userId}
                        onViewCard={setCardMember}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
          </>
        ) : null}
      </div>
      {cardMember ? (
        <YearRecapOverlay
          user={null}
          userId={cardMember.user_id}
          viewerUserId={userId}
          userDisplayName={cardMember.display_alias || cardMember.display_name}
          cardOnly
          subjectProfile={cardSubjectProfile}
          onClose={() => setCardMember(null)}
        />
      ) : null}
    </section>
  )
}

export default RankingsPage
