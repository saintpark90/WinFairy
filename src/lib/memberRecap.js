import { isLocalMockUser } from './localDev'
import { getLocalMockAttendanceForUser } from './localMockData'

const MATCH_FIELDS =
  'id, game_date, stadium, opponent_team, home_away, winner_team, player_stats, hanwha_score, opponent_score, game_start_time, game_status'

export async function fetchMemberRecapSource({
  supabase,
  viewerUserId,
  subjectUserId,
}) {
  if (!subjectUserId) {
    throw new Error('회원 정보를 찾지 못했습니다.')
  }

  if (!supabase || isLocalMockUser(viewerUserId)) {
    return {
      attendanceRecords: getLocalMockAttendanceForUser(subjectUserId),
      matches: null,
    }
  }

  const matchesPromise = supabase.from('matches').select(MATCH_FIELDS)
  const attendancePromise =
    subjectUserId === viewerUserId
      ? supabase
          .from('user_attendance')
          .select(`attended_at, match_id, match:matches(${MATCH_FIELDS})`)
          .eq('user_id', subjectUserId)
      : supabase.rpc('get_member_recap_attendance', { p_user_id: subjectUserId })

  const [{ data: attendanceRows, error: attendanceError }, { data: matchesRows, error: matchesError }] =
    await Promise.all([attendancePromise, matchesPromise])

  if (attendanceError) throw attendanceError
  if (matchesError) throw matchesError

  const matches = matchesRows ?? []
  const byDate = new Map(matches.map((match) => [match.game_date, match]))
  const byId = new Map(matches.map((match) => [match.id, match]))

  return {
    matches,
    attendanceRecords: (attendanceRows ?? []).map((row) => ({
      attended_at: row.attended_at,
      match_id: row.match_id,
      match: row.match ?? byId.get(row.match_id) ?? byDate.get(row.attended_at) ?? null,
    })),
  }
}
