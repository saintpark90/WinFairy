"""
GitHub Actions 등에서 KBO 동기화 후 DB 스코어가 반영됐는지 검증합니다.
KBO 일정에 종료된 한화 경기가 있는데 DB 스코어가 비어 있으면 실패(exit 1).
오늘 경기뿐 아니라 시즌 전체 종료 경기를 확인합니다.
"""

from __future__ import annotations

import datetime as dt
import os
import sys

import requests

from fetch_kbo_2026 import (
  _load_local_env,
  fetch_schedule_from_schedule_page,
  normalize_match_core_only,
  require_env,
)


def main() -> None:
  _load_local_env()
  supabase_url = require_env("SUPABASE_URL")
  service_role_key = require_env("SUPABASE_SERVICE_ROLE_KEY")
  season = int(os.getenv("TARGET_SEASON", str(dt.date.today().year)))

  project_ref = supabase_url.rstrip("/").split("//", 1)[-1].split(".", 1)[0]
  print(f"Supabase project ref: {project_ref}")

  finished: list[dict] = []
  for row in fetch_schedule_from_schedule_page(season):
    normalized = normalize_match_core_only(row, season)
    if not normalized:
      continue
    if normalized.get("hanwha_score") is None or normalized.get("opponent_score") is None:
      continue
    finished.append(normalized)

  if not finished:
    print(f"OK: no finished Hanwha games on KBO schedule for {season}")
    return

  headers = {
    "apikey": service_role_key,
    "Authorization": f"Bearer {service_role_key}",
  }
  resp = requests.get(
    f"{supabase_url.rstrip('/')}/rest/v1/matches",
    headers=headers,
    params={
      "select": "game_date,hanwha_score,opponent_score,winner_team",
      "season": f"eq.{season}",
      "order": "game_date.asc",
    },
    timeout=30,
  )
  resp.raise_for_status()
  db_by_date = {str(row.get("game_date"))[:10]: row for row in resp.json()}

  missing: list[str] = []
  mismatched: list[str] = []
  for game in finished:
    game_date = game["game_date"]
    db_row = db_by_date.get(game_date)
    kbo_score = f"{game['hanwha_score']}:{game['opponent_score']}"
    if not db_row:
      missing.append(f"{game_date} (KBO {kbo_score}, DB row missing)")
      continue
    if db_row.get("hanwha_score") is None or db_row.get("opponent_score") is None:
      missing.append(
        f"{game_date} (KBO {kbo_score}, "
        f"DB {db_row.get('hanwha_score')}:{db_row.get('opponent_score')})"
      )
      continue
    if (
      db_row.get("hanwha_score") != game["hanwha_score"]
      or db_row.get("opponent_score") != game["opponent_score"]
    ):
      mismatched.append(
        f"{game_date} (KBO {kbo_score}, "
        f"DB {db_row.get('hanwha_score')}:{db_row.get('opponent_score')})"
      )

  if missing or mismatched:
    if missing:
      print("FAIL: finished KBO games missing DB scores:")
      for line in missing:
        print(f"  {line}")
    if mismatched:
      print("FAIL: DB scores do not match KBO:")
      for line in mismatched:
        print(f"  {line}")
    sys.exit(1)

  last = finished[-1]
  print(
    f"OK: {len(finished)} finished games in DB; "
    f"last {last['game_date']} {last['hanwha_score']}:{last['opponent_score']}"
  )


if __name__ == "__main__":
  main()
