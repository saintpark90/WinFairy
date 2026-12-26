-- 순위 페이지에서 다른 회원의 리캡 카드를 볼 수 있도록
-- 인증된 회원에게 대상 회원의 직관 날짜만 반환합니다.

create or replace function public.get_member_recap_attendance(p_user_id uuid)
returns table (
  attended_at date,
  match_id uuid
)
language plpgsql
security definer
set search_path = public
stable
as $$
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;

  if p_user_id is null then
    raise exception 'invalid user';
  end if;

  if not exists (
    select 1
    from public.profiles p
    where p.id = p_user_id
      and coalesce(p.is_blocked, false) = false
  ) then
    return;
  end if;

  return query
  select
    ua.attended_at,
    ua.match_id
  from public.user_attendance ua
  where ua.user_id = p_user_id
  order by ua.attended_at asc;
end;
$$;

revoke all on function public.get_member_recap_attendance(uuid) from public;
grant execute on function public.get_member_recap_attendance(uuid) to authenticated;
