# Meeting scheduling tools for Booker Agent
from datetime import datetime, date, time, timedelta
from zoneinfo import ZoneInfo
from database.connection import fetch_all, fetch_one, execute_query
import json

COLOMBO_TZ = ZoneInfo("Asia/Colombo")


def _parse_datetime(value: str) -> datetime:
    if not value:
        raise ValueError("Datetime value is required")

    cleaned = value.strip().replace("Z", "+00:00")
    dt = datetime.fromisoformat(cleaned)
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=COLOMBO_TZ)
    return dt.astimezone(COLOMBO_TZ)


def _parse_time(value: str) -> time:
    if not value:
        raise ValueError("Time value is required")

    value = value.strip()
    for fmt in ["%H:%M:%S", "%H:%M"]:
        try:
            return datetime.strptime(value, fmt).time()
        except ValueError:
            continue
    raise ValueError(f"Invalid time format: {value}")


def _to_json(data) -> str:
    return json.dumps(data, default=str)


def _normalize_rows(rows):
    return rows or []


def _colombo_iso(dt: datetime) -> str:
    return dt.astimezone(COLOMBO_TZ).isoformat()


def _table_columns(table_name: str) -> set:
    rows = fetch_all(
        """
        SELECT column_name
        FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = :table_name
        """,
        {"table_name": table_name}
    )
    return {row["column_name"] for row in rows}


def get_primary_admin_and_link(community_id: int) -> str:
    """Get primary admin and default meeting link for a community."""
    try:
        result = fetch_one(
            """
            SELECT
              COALESCE(primary_admin_id, admin_id) AS admin_id,
              default_meeting_link
            FROM communities
            WHERE id = :community_id
            """,
            {"community_id": community_id}
        )

        if not result:
            return _to_json({"found": False, "message": "Community not found"})

        return _to_json({
            "found": True,
            "admin_id": result.get("admin_id"),
            "default_meeting_link": result.get("default_meeting_link")
        })
    except Exception as e:
        return _to_json({"error": f"Failed to get primary admin: {str(e)}"})


def get_availability_rules(admin_id: int, community_id: int) -> str:
    """Get active availability rules for admin + community."""
    try:
        rows = fetch_all(
            """
            SELECT
              id,
              admin_id,
              community_id,
              day_of_week,
              start_time,
              end_time,
              slot_size_minutes,
              is_active,
              created_at
            FROM admin_availability_rules
            WHERE admin_id = :admin_id
              AND community_id = :community_id
              AND is_active = true
            ORDER BY day_of_week, start_time
            """,
            {"admin_id": admin_id, "community_id": community_id}
        )

        return _to_json({"found": True, "count": len(rows), "rules": rows})
    except Exception as e:
        return _to_json({"error": f"Failed to get availability rules: {str(e)}"})


def upsert_availability_and_link(
    admin_id: int,
    community_id: int,
    rules: list,
    default_meeting_link: str = None
) -> str:
    """
    Replace existing rules for admin/community and update default meeting link.
    """
    try:
        if default_meeting_link:
            link = default_meeting_link.strip()
            if not (link.startswith("http://") or link.startswith("https://")):
                return _to_json({
                    "success": False,
                    "error": "Meeting link must start with http:// or https://"
                })

            execute_query(
                """
                UPDATE communities
                SET default_meeting_link = :default_meeting_link,
                    primary_admin_id = COALESCE(primary_admin_id, :admin_id)
                WHERE id = :community_id
                """,
                {
                    "community_id": community_id,
                    "admin_id": admin_id,
                    "default_meeting_link": link
                }
            )

        execute_query(
            """
            DELETE FROM admin_availability_rules
            WHERE admin_id = :admin_id
              AND community_id = :community_id
            """,
            {"admin_id": admin_id, "community_id": community_id}
        )

        inserted = 0
        for rule in rules or []:
            day_of_week = int(rule.get("day_of_week"))
            start_time = _parse_time(str(rule.get("start_time")))
            end_time = _parse_time(str(rule.get("end_time")))
            slot_size = int(rule.get("slot_size_minutes", 30))
            is_active = bool(rule.get("is_active", True))

            if day_of_week < 0 or day_of_week > 6:
                continue
            if start_time >= end_time:
                continue
            if slot_size not in [15, 30, 45, 60]:
                slot_size = 30

            execute_query(
                """
                INSERT INTO admin_availability_rules
                  (admin_id, community_id, day_of_week, start_time, end_time, slot_size_minutes, is_active)
                VALUES
                  (:admin_id, :community_id, :day_of_week, :start_time, :end_time, :slot_size_minutes, :is_active)
                """,
                {
                    "admin_id": admin_id,
                    "community_id": community_id,
                    "day_of_week": day_of_week,
                    "start_time": start_time,
                    "end_time": end_time,
                    "slot_size_minutes": slot_size,
                    "is_active": is_active
                }
            )
            inserted += 1

        return _to_json({
            "success": True,
            "rules_saved": inserted,
            "default_meeting_link": default_meeting_link
        })
    except Exception as e:
        return _to_json({"success": False, "error": f"Failed to save availability: {str(e)}"})


def list_busy_meetings(admin_id: int, range_start: str, range_end: str) -> str:
    """List booked/busy meetings for an admin in a time range."""
    try:
        start_dt = _parse_datetime(range_start)
        end_dt = _parse_datetime(range_end)

        rows = fetch_all(
            """
            SELECT
              id,
              sponsor_id,
              community_id,
              community_admin_id AS admin_id,
              (meeting_date::text || ' ' || start_time::text)::timestamp AT TIME ZONE 'Asia/Colombo' AS start_datetime,
              (meeting_date::text || ' ' || end_time::text)::timestamp AT TIME ZONE 'Asia/Colombo' AS end_datetime,
              status,
              description AS agenda,
              meet_link AS meeting_link
            FROM meetings
            WHERE community_admin_id = :admin_id
              AND COALESCE(status, 'pending') IN ('pending', 'confirmed')
              AND (meeting_date::text || ' ' || start_time::text)::timestamp AT TIME ZONE 'Asia/Colombo' < :range_end
              AND (meeting_date::text || ' ' || end_time::text)::timestamp AT TIME ZONE 'Asia/Colombo' > :range_start
            ORDER BY meeting_date, start_time ASC
            """,
            {
                "admin_id": admin_id,
                "range_start": start_dt,
                "range_end": end_dt
            }
        )

        return _to_json({"found": True, "count": len(rows), "meetings": rows})
    except Exception as e:
        return _to_json({"error": f"Failed to list busy meetings: {str(e)}"})


def compute_available_slots(
    rules: list,
    busy_meetings: list,
    range_start: str = None,
    range_end: str = None,
    duration_minutes: int = 30,
    max_slots: int = 5
) -> str:
    """
    Compute available slots in Asia/Colombo timezone.
    Returns 3-7 best slots by default.
    """
    try:
        now_colombo = datetime.now(COLOMBO_TZ)
        start_dt = _parse_datetime(range_start) if range_start else now_colombo
        end_dt = _parse_datetime(range_end) if range_end else (start_dt + timedelta(days=7))

        if end_dt <= start_dt:
            return _to_json({"success": False, "error": "Invalid range"})

        max_range_days = (end_dt - start_dt).days
        if max_range_days > 7 and not range_end:
            end_dt = start_dt + timedelta(days=7)

        duration = max(15, int(duration_minutes or 30))
        output_slots = max(3, min(int(max_slots or 5), 7))

        if isinstance(rules, str):
            rules = json.loads(rules)
        if isinstance(busy_meetings, str):
            busy_meetings = json.loads(busy_meetings)

        rules = _normalize_rows(rules)
        busy_meetings = _normalize_rows(busy_meetings)

        normalized_busy = []
        for meeting in busy_meetings:
            try:
                meeting_start = _parse_datetime(str(meeting.get("start_datetime")))
                meeting_end = _parse_datetime(str(meeting.get("end_datetime")))
                normalized_busy.append((meeting_start, meeting_end))
            except Exception:
                continue

        rule_by_day = {}
        for rule in rules:
            if not rule.get("is_active", True):
                continue
            day = int(rule.get("day_of_week"))
            rule_by_day.setdefault(day, []).append(rule)

        slots = []
        current_day = date(start_dt.year, start_dt.month, start_dt.day)
        last_day = date(end_dt.year, end_dt.month, end_dt.day)

        while current_day <= last_day and len(slots) < output_slots:
            py_weekday = datetime.combine(current_day, time.min).weekday()  # Mon=0
            day_of_week = (py_weekday + 1) % 7  # Sun=0

            day_rules = rule_by_day.get(day_of_week, [])
            for rule in day_rules:
                start_time = _parse_time(str(rule.get("start_time")))
                end_time = _parse_time(str(rule.get("end_time")))
                step = int(rule.get("slot_size_minutes", 30) or 30)

                rule_start = datetime.combine(current_day, start_time, tzinfo=COLOMBO_TZ)
                rule_end = datetime.combine(current_day, end_time, tzinfo=COLOMBO_TZ)

                candidate = max(rule_start, start_dt)

                minute_mod = candidate.minute % step
                if minute_mod != 0:
                    candidate = candidate + timedelta(minutes=(step - minute_mod))
                    candidate = candidate.replace(second=0, microsecond=0)

                while candidate + timedelta(minutes=duration) <= rule_end and candidate < end_dt:
                    candidate_end = candidate + timedelta(minutes=duration)

                    has_conflict = any(
                        busy_start < candidate_end and busy_end > candidate
                        for busy_start, busy_end in normalized_busy
                    )

                    if not has_conflict and candidate >= now_colombo:
                        slots.append({
                            "start_datetime": _colombo_iso(candidate),
                            "end_datetime": _colombo_iso(candidate_end),
                            "label": candidate.strftime("%a, %d %b %Y %I:%M %p")
                        })

                    if len(slots) >= output_slots:
                        break

                    candidate = candidate + timedelta(minutes=step)

                if len(slots) >= output_slots:
                    break

            current_day = current_day + timedelta(days=1)

        return _to_json({
            "success": True,
            "count": len(slots),
            "slots": slots,
            "timezone": "Asia/Colombo"
        })
    except Exception as e:
        return _to_json({"success": False, "error": f"Failed to compute slots: {str(e)}"})


def book_meeting(
    community_id: int,
    admin_id: int,
    sponsor_id: int,
    start_datetime: str,
    duration_minutes: int = 30,
    agenda: str = None
) -> str:
    """
    Book a meeting if the requested slot:
      1. Falls within the admin's saved availability rules, AND
      2. Does not overlap an existing booked meeting.
    Returns conflict=true + alternatives when either condition fails.
    """
    try:
        start_dt = _parse_datetime(start_datetime)
        duration = max(15, int(duration_minutes or 30))
        end_dt = start_dt + timedelta(minutes=duration)

        # ── Step 1: Validate against availability rules ──────────────────────
        rules_result = json.loads(get_availability_rules(admin_id, community_id))
        rules = rules_result.get("rules", [])

        if rules:
            # day_of_week convention: Sun=0, Mon=1 … Sat=6
            # Python's weekday(): Mon=0 … Sun=6  → convert: (py_weekday + 1) % 7
            slot_day = (start_dt.weekday() + 1) % 7
            slot_start_t = start_dt.time()
            slot_end_t = end_dt.time()

            within_availability = False
            for rule in rules:
                if not rule.get("is_active", True):
                    continue
                if int(rule.get("day_of_week", -1)) != slot_day:
                    continue
                rule_start_t = _parse_time(str(rule["start_time"]))
                rule_end_t = _parse_time(str(rule["end_time"]))
                if rule_start_t <= slot_start_t and slot_end_t <= rule_end_t:
                    within_availability = True
                    break

            if not within_availability:
                busy_result = json.loads(list_busy_meetings(
                    admin_id,
                    start_dt.isoformat(),
                    (start_dt + timedelta(days=7)).isoformat()
                ))
                alternatives = json.loads(compute_available_slots(
                    rules,
                    busy_result.get("meetings", []),
                    start_dt.isoformat(),
                    (start_dt + timedelta(days=7)).isoformat(),
                    duration,
                    5
                ))
                return _to_json({
                    "success": False,
                    "conflict": True,
                    "outside_availability": True,
                    "message": "The requested time is outside the community admin's availability.",
                    "alternative_slots": alternatives.get("slots", [])
                })

        # ── Step 2: Check for double-booking conflict ─────────────────────────
        conflict = fetch_one(
            """
            SELECT
              id,
              (meeting_date::text || ' ' || start_time::text)::timestamp AT TIME ZONE 'Asia/Colombo' AS start_datetime,
              (meeting_date::text || ' ' || end_time::text)::timestamp AT TIME ZONE 'Asia/Colombo' AS end_datetime
            FROM meetings
            WHERE community_admin_id = :admin_id
              AND COALESCE(status, 'pending') IN ('pending', 'confirmed')
              AND (meeting_date::text || ' ' || start_time::text)::timestamp AT TIME ZONE 'Asia/Colombo' < :new_end
              AND (meeting_date::text || ' ' || end_time::text)::timestamp AT TIME ZONE 'Asia/Colombo' > :new_start
            ORDER BY meeting_date, start_time ASC
            LIMIT 1
            """,
            {
                "admin_id": admin_id,
                "new_start": start_dt,
                "new_end": end_dt
            }
        )

        if conflict:
            busy_result = json.loads(list_busy_meetings(
                admin_id,
                (start_dt - timedelta(days=1)).isoformat(),
                (start_dt + timedelta(days=7)).isoformat()
            ))
            alternatives = json.loads(compute_available_slots(
                rules,
                busy_result.get("meetings", []),
                start_dt.isoformat(),
                (start_dt + timedelta(days=7)).isoformat(),
                duration,
                5
            ))

            return _to_json({
                "success": False,
                "conflict": True,
                "outside_availability": False,
                "message": "That slot was just booked. Please choose another time.",
                "alternative_slots": alternatives.get("slots", [])
            })

        community = fetch_one(
            """
            SELECT default_meeting_link
            FROM communities
            WHERE id = :community_id
            """,
            {"community_id": community_id}
        )

        meeting_link = community.get("default_meeting_link") if community else None

        meeting_cols = _table_columns("meetings")
        insert_columns = []
        insert_params = {}

        def add_col(col_name, value):
            if col_name in meeting_cols:
                insert_columns.append(col_name)
                insert_params[col_name] = value

        add_col("community_id", community_id)
        add_col("community_admin_id", admin_id)
        add_col("sponsor_id", sponsor_id)
        add_col("status", "pending")
        add_col("title", "Sponsorship discussion")
        add_col("description", agenda)
        add_col("meeting_date", start_dt.date())
        add_col("start_time", start_dt.time())
        add_col("end_time", end_dt.time())
        add_col("meet_link", meeting_link)

        columns_sql = ", ".join(insert_columns)
        values_sql = ", ".join([f":{col}" for col in insert_columns])

        query = f"""
            INSERT INTO meetings ({columns_sql})
            VALUES ({values_sql})
            RETURNING *
        """

        row = fetch_one(query, insert_params)

        return _to_json({
            "success": True,
            "conflict": False,
            "meeting": row,
            "meeting_link": meeting_link
        })
    except Exception as e:
        return _to_json({"success": False, "error": f"Failed to book meeting: {str(e)}"})


def create_admin_notification(admin_id: int, meeting: dict) -> str:
    """Create in-app notification for the admin when meeting is booked."""
    try:
        meeting = meeting or {}
        meeting_id = meeting.get("id")

        # Resolve meeting date/time from actual column names
        meeting_date = meeting.get("meeting_date")
        start_time_val = meeting.get("start_time")
        start_dt = None
        if meeting_date and start_time_val:
            try:
                from datetime import date as _date, time as _time
                date_part = meeting_date if isinstance(meeting_date, _date) else _date.fromisoformat(str(meeting_date))
                time_part = start_time_val if isinstance(start_time_val, _time) else _parse_time(str(start_time_val))
                from datetime import datetime as _datetime
                start_dt = _datetime.combine(date_part, time_part, tzinfo=COLOMBO_TZ)
            except Exception:
                start_dt = None

        # Fall back to start_datetime column if somehow present
        if not start_dt:
            raw_dt = meeting.get("start_datetime")
            if raw_dt:
                try:
                    start_dt = _parse_datetime(str(raw_dt)) if isinstance(raw_dt, str) else raw_dt
                except Exception:
                    pass

        when_text = start_dt.strftime("%a, %d %b %Y %I:%M %p") if start_dt else "soon"

        # Look up sponsor display name
        # meetings.sponsor_id references users.id
        sponsor_user_id = meeting.get("sponsor_id")
        sponsor_name = "A sponsor"
        if sponsor_user_id:
            try:
                sponsor_row = fetch_one(
                    """
                    SELECT u.full_name, u.first_name, s.company_name
                    FROM users u
                    LEFT JOIN sponsors s ON s.user_id = u.id
                    WHERE u.id = :user_id
                    LIMIT 1
                    """,
                    {"user_id": sponsor_user_id}
                )
                if sponsor_row:
                    sponsor_name = (
                        sponsor_row.get("company_name")
                        or sponsor_row.get("full_name")
                        or sponsor_row.get("first_name")
                        or "A sponsor"
                    )
            except Exception:
                pass

        message = f"New meeting booked by {sponsor_name} on {when_text}."

        notification_cols = _table_columns("notifications")
        insert_columns = []
        insert_params = {}

        def add_col(col_name, value):
            if col_name in notification_cols:
                insert_columns.append(col_name)
                insert_params[col_name] = value

        add_col("user_id", admin_id)
        add_col("type", "meeting")
        add_col("message", message)
        add_col("related_id", meeting_id if isinstance(meeting_id, int) else None)
        add_col("is_read", False)

        columns_sql = ", ".join(insert_columns)
        values_sql = ", ".join([f":{col}" for col in insert_columns])

        query = f"""
            INSERT INTO notifications ({columns_sql})
            VALUES ({values_sql})
            RETURNING *
        """

        row = fetch_one(query, insert_params)

        return _to_json({"success": True, "notification": row})
    except Exception as e:
        return _to_json({"success": False, "error": f"Failed to create notification: {str(e)}"})
