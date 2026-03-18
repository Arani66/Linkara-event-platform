# Meeting scheduler (Booker Agent)
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo
from database.connection import fetch_one, fetch_all, execute_query
from tools.meeting_tools import (
    get_primary_admin_and_link,
    get_availability_rules,
    upsert_availability_and_link,
    list_busy_meetings,
    compute_available_slots,
    book_meeting,
    create_admin_notification
)
import json
import re

# Module-level state cache: persists booker context (proposed slots, community, admin)
# across multiple HTTP requests for the same user within a single server session.
_booker_state_cache: dict = {}

COLOMBO_TZ = ZoneInfo("Asia/Colombo")

DAY_MAP = {
    "sun": 0,
    "sunday": 0,
    "mon": 1,
    "monday": 1,
    "tue": 2,
    "tues": 2,
    "tuesday": 2,
    "wed": 3,
    "wednesday": 3,
    "thu": 4,
    "thur": 4,
    "thurs": 4,
    "thursday": 4,
    "fri": 5,
    "friday": 5,
    "sat": 6,
    "saturday": 6,
}


def _load_json(value):
    if isinstance(value, str):
        return json.loads(value)
    return value or {}


def _extract_duration_minutes(text: str, default_minutes: int = 30) -> int:
    match = re.search(r"\b(15|30|45|60)\s*(min|mins|minute|minutes)\b", text.lower())
    if match:
        return int(match.group(1))
    return default_minutes


def _extract_community_id(text: str):
    match = re.search(r"community\s*#?\s*(\d+)", text.lower())
    if match:
        return int(match.group(1))
    return None


# ✅ NEW: Extract community name from message
def _extract_community_name(text: str):
    """Extract community name from messages like 'book with IIT Rotaract Club admin'"""
    lowered = text.lower()

    # Remove common booking words to isolate the community name
    patterns = [
        r"(?:book|schedule|meeting|appointment).*?(?:with|for)\s+([a-zA-Z0-9\s]+?)(?:\s+admin|\s+community|\s+club|$)",
        r"(?:with|for)\s+(?:the\s+)?([a-zA-Z0-9\s]+?)(?:\s+admin|\s+community|\s+club|'s\s+admin|$)",
    ]
    for pattern in patterns:
        match = re.search(pattern, lowered)
        if match:
            name = match.group(1).strip()
            # Filter out generic words
            generic = {"a", "an", "the", "my", "this", "that", "community", "admin", "club"}
            if name and name not in generic and len(name) > 2:
                return name
    return None


# ✅ NEW: Find community by partial name match in database
def _find_community_by_name(name: str):
    """Find community ID by partial name match"""
    if not name or len(name) < 3:
        return None
    try:
        result = fetch_one(
            """
            SELECT id, name
            FROM communities
            WHERE LOWER(name) LIKE LOWER(:name)
            ORDER BY id ASC
            LIMIT 1
            """,
            {"name": f"%{name}%"}
        )
        if result:
            return int(result["id"])
    except Exception:
        pass
    return None


def _parse_time_token(time_token: str):
    token = time_token.strip().lower()
    match = re.match(r"(\d{1,2})(?::(\d{2}))?\s*(am|pm)?", token)
    if not match:
        return None

    hour = int(match.group(1))
    minute = int(match.group(2) or 0)
    meridiem = match.group(3)

    if meridiem == "pm" and hour < 12:
        hour += 12
    if meridiem == "am" and hour == 12:
        hour = 0

    if hour > 23 or minute > 59:
        return None

    return hour, minute


def _parse_specific_datetime(text: str):
    now = datetime.now(COLOMBO_TZ)
    lowered = text.lower()

    # 2026-03-02 3pm / 2026-03-02 15:30
    explicit = re.search(
        r"(\d{4}-\d{2}-\d{2})(?:\s+(\d{1,2}(?::\d{2})?\s*(?:am|pm)?))?",
        lowered
    )
    if explicit:
        date_part = explicit.group(1)
        time_part = explicit.group(2)
        year, month, day = [int(x) for x in date_part.split("-")]
        hour, minute = (9, 0)
        if time_part:
            parsed = _parse_time_token(time_part)
            if parsed:
                hour, minute = parsed
        dt = datetime(year, month, day, hour, minute, tzinfo=COLOMBO_TZ)
        return {"kind": "datetime", "start_datetime": dt.isoformat()}

    # tomorrow 3pm
    tomorrow_match = re.search(r"tomorrow(?:\s+at)?\s+(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)", lowered)
    if tomorrow_match:
        parsed = _parse_time_token(tomorrow_match.group(1))
        if parsed:
            hour, minute = parsed
            target = (now + timedelta(days=1)).replace(hour=hour, minute=minute, second=0, microsecond=0)
            return {"kind": "datetime", "start_datetime": target.isoformat()}

    # friday afternoon / monday morning / tuesday evening
    weekday_match = re.search(
        r"(sunday|monday|tuesday|wednesday|thursday|friday|saturday)(?:\s+(morning|afternoon|evening))?",
        lowered
    )
    if weekday_match:
        day_name = weekday_match.group(1)
        period = weekday_match.group(2)

        day_index = DAY_MAP[day_name]
        today_index = (now.weekday() + 1) % 7
        days_ahead = (day_index - today_index) % 7
        if days_ahead == 0:
            days_ahead = 7

        hour = 10
        if period == "afternoon":
            hour = 15
        elif period == "evening":
            hour = 18

        target = (now + timedelta(days=days_ahead)).replace(hour=hour, minute=0, second=0, microsecond=0)
        return {"kind": "datetime", "start_datetime": target.isoformat()}

    # next week => availability range
    if "next week" in lowered:
        next_week_start = (now + timedelta(days=(7 - now.weekday()))).replace(
            hour=0, minute=0, second=0, microsecond=0
        )
        next_week_end = next_week_start + timedelta(days=7)
        return {
            "kind": "range",
            "range_start": next_week_start.isoformat(),
            "range_end": next_week_end.isoformat()
        }

    return None


def _extract_agenda(text: str):
    match = re.search(r"agenda\s*:\s*(.+)$", text, re.IGNORECASE)
    if match:
        return match.group(1).strip()
    return None


def _guess_sponsor_community(sponsor_user_id: int):
    sponsor = fetch_one("SELECT id FROM sponsors WHERE user_id = :user_id", {"user_id": sponsor_user_id})
    sponsor_id = sponsor.get("id") if sponsor else None

    if sponsor_id:
        proposal = fetch_one(
            """
            SELECT community_id
            FROM proposals
            WHERE sponsor_id = :sponsor_id
            ORDER BY created_at DESC
            LIMIT 1
            """,
            {"sponsor_id": sponsor_id}
        )
        if proposal and proposal.get("community_id"):
            return int(proposal["community_id"])

    single = fetch_one("SELECT id FROM communities ORDER BY id ASC LIMIT 1")
    if single:
        return int(single["id"])

    return None


def _resolve_admin_context(user_id: int, user_role: str, state: dict, message: str):
    # ✅ First try explicit community ID (e.g. "community 1")
    explicit_community_id = _extract_community_id(message)
    if explicit_community_id:
        state["community_id"] = explicit_community_id
        state["admin_id"] = None  # reset admin so it gets re-resolved for new community
    else:
        # ✅ Try to find community by name (e.g. "IIT Rotaract Club")
        community_name = _extract_community_name(message)
        if community_name:
            found_id = _find_community_by_name(community_name)
            if found_id:
                state["community_id"] = found_id
                state["admin_id"] = None  # reset admin so it gets re-resolved

    if user_role in ["community_admin", "admin"]:
        if not state.get("community_id"):
            own_community = fetch_one(
                """
                SELECT id
                FROM communities
                WHERE COALESCE(primary_admin_id, admin_id) = :user_id
                ORDER BY id ASC
                LIMIT 1
                """,
                {"user_id": user_id}
            )
            if own_community:
                state["community_id"] = int(own_community["id"])
        state["admin_id"] = user_id
        return

    # Sponsor path
    if not state.get("community_id"):
        guessed = _guess_sponsor_community(user_id)
        if guessed:
            state["community_id"] = guessed

    if state.get("community_id") and not state.get("admin_id"):
        admin = _load_json(get_primary_admin_and_link(int(state["community_id"])))
        if admin.get("found") and admin.get("admin_id"):
            state["admin_id"] = int(admin["admin_id"])


def _parse_availability_command(text: str, default_duration: int):
    lowered = text.lower()

    day_start = None
    day_end = None

    day_range = re.search(
        r"(mon|monday|tue|tuesday|wed|wednesday|thu|thursday|fri|friday|sat|saturday|sun|sunday)\s*-\s*"
        r"(mon|monday|tue|tuesday|wed|wednesday|thu|thursday|fri|friday|sat|saturday|sun|sunday)",
        lowered
    )
    if day_range:
        day_start = DAY_MAP[day_range.group(1)]
        day_end = DAY_MAP[day_range.group(2)]
    elif "weekdays" in lowered or "mon-fri" in lowered:
        day_start, day_end = 1, 5

    if day_start is None or day_end is None:
        return None

    time_range = re.search(
        r"(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)\s*-\s*(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)",
        lowered
    )
    if not time_range:
        return None

    start_token = time_range.group(1)
    end_token = time_range.group(2)
    start_parsed = _parse_time_token(start_token)
    end_parsed = _parse_time_token(end_token)
    if not start_parsed or not end_parsed:
        return None

    start_hour, start_min = start_parsed
    end_hour, end_min = end_parsed

    link_match = re.search(r"(https?://\S+)", text)
    link = link_match.group(1) if link_match else None

    duration = _extract_duration_minutes(text, default_duration)

    rules = []
    day = day_start
    while True:
        rules.append({
            "day_of_week": day,
            "start_time": f"{start_hour:02d}:{start_min:02d}",
            "end_time": f"{end_hour:02d}:{end_min:02d}",
            "slot_size_minutes": duration,
            "is_active": True
        })
        if day == day_end:
            break
        day = (day + 1) % 7

    return {"rules": rules, "link": link, "slot_size": duration}


def _format_slots(slots: list):
    lines = ["Here are available slots (Asia/Colombo):"]
    for idx, slot in enumerate(slots, start=1):
        label = slot.get("label")
        if not label and slot.get("start_datetime"):
            dt = datetime.fromisoformat(str(slot["start_datetime"]).replace("Z", "+00:00")).astimezone(COLOMBO_TZ)
            label = dt.strftime("%a, %d %b %Y %I:%M %p")
        lines.append(f"{idx}. {label}")
    lines.append("Reply with the slot number to confirm (for example: 1).")
    return "\n".join(lines)


def create_booker_agent(user_id: int, user_role: str = "sponsor"):
    """
    Booker Agent for meeting scheduling and admin availability setup.
    State is persisted in _booker_state_cache keyed by user_id so that
    multi-turn conversations (e.g. slot listing then slot confirmation) work
    even though create_booker_agent is re-instantiated on every API request.
    """

    cached = _booker_state_cache.get(user_id)
    if cached:
        state = cached
        # Refresh role-derived fields in case of re-login
        if user_role == "sponsor" and not state.get("sponsor_id"):
            state["sponsor_id"] = user_id
        if user_role in ["community_admin", "admin"] and not state.get("admin_id"):
            state["admin_id"] = user_id
    else:
        state = {
            "community_id": None,
            "sponsor_id": user_id if user_role == "sponsor" else None,
            "admin_id": user_id if user_role in ["community_admin", "admin"] else None,
            "last_proposed_slots": [],
            "duration_minutes": 30,
            "agenda": None
        }

    def _chat_inner(user_message: str, history: list = None) -> dict:
        history = history or []
        message = user_message.strip()
        lowered = message.lower()

        _resolve_admin_context(user_id, user_role, state, message)
        state["duration_minutes"] = _extract_duration_minutes(message, state.get("duration_minutes", 30))

        agenda = _extract_agenda(message)
        if agenda:
            state["agenda"] = agenda

        # Confirm by slot number (e.g., "1")
        if re.fullmatch(r"\d+", lowered) and state.get("last_proposed_slots"):
            index = int(lowered) - 1
            if index < 0 or index >= len(state["last_proposed_slots"]):
                return {
                    "agent": "booker",
                    "response": "Please select a valid slot number from the list I shared."
                }

            if not state.get("community_id") or not state.get("admin_id"):
                return {
                    "agent": "booker",
                    "response": "Please tell me which community to book this for (example: community 1)."
                }

            selected = state["last_proposed_slots"][index]
            booking = _load_json(book_meeting(
                community_id=int(state["community_id"]),
                admin_id=int(state["admin_id"]),
                sponsor_id=int(state.get("sponsor_id") or user_id),
                start_datetime=selected["start_datetime"],
                duration_minutes=int(state.get("duration_minutes", 30)),
                agenda=state.get("agenda")
            ))

            if booking.get("conflict"):
                alternatives = booking.get("alternative_slots", [])
                state["last_proposed_slots"] = alternatives
                text = "That slot is no longer available."
                if alternatives:
                    text += "\n\n" + _format_slots(alternatives)
                return {"agent": "booker", "response": text}

            if not booking.get("success"):
                return {
                    "agent": "booker",
                    "response": "Sorry, I couldn't save that booking. Please check the time is valid and try again."
                }

            meeting = booking.get("meeting", {})
            create_admin_notification(int(state["admin_id"]), meeting)
            link = booking.get("meeting_link") or meeting.get("meet_link") or meeting.get("meeting_link") or "(No meeting link set by community admin yet)"

            start_text = selected.get("label") or selected.get("start_datetime")
            # ✅ Clear booking session so explorer works again
            state["last_proposed_slots"] = []
            state["community_id"] = None
            return {
                "agent": "booker",
                "response": f"✅ Meeting booked for {start_text}.\nMeeting link: {link}"
            }

        # Admin availability setup
        set_availability_intent = (
            ("set" in lowered or "update" in lowered)
            and "availability" in lowered
        )

        if set_availability_intent:
            if user_role not in ["community_admin", "admin"]:
                return {
                    "agent": "booker",
                    "response": "Availability setup is only available for community admins."
                }

            parsed = _parse_availability_command(message, state.get("duration_minutes", 30))
            if not parsed:
                return {
                    "agent": "booker",
                    "response": "Please use this format: Set my availability Mon-Fri 9am-5pm, slot 30 mins, link https://..."
                }

            if not state.get("community_id"):
                return {
                    "agent": "booker",
                    "response": "I couldn't find your community. Please include it like: community 1"
                }

            saved = _load_json(upsert_availability_and_link(
                admin_id=int(state["admin_id"]),
                community_id=int(state["community_id"]),
                rules=parsed["rules"],
                default_meeting_link=parsed.get("link")
            ))

            if not saved.get("success"):
                return {
                    "agent": "booker",
                    "response": saved.get("error", "Failed to save availability settings.")
                }

            return {
                "agent": "booker",
                "response": f"✅ Availability updated with {saved.get('rules_saved', 0)} rule(s)."
            }

        # Optional cancel intent
        if "cancel meeting" in lowered:
            meeting_id_match = re.search(r"(\d+)", lowered)
            if not meeting_id_match:
                return {
                    "agent": "booker",
                    "response": "Please provide the meeting ID to cancel (example: cancel meeting 12)."
                }

            meeting_id = int(meeting_id_match.group(1))
            params = {"meeting_id_text": str(meeting_id)}

            if user_role == "sponsor":
                query = """
                    UPDATE meetings
                    SET status = 'cancelled'
                    WHERE CAST(id AS TEXT) = :meeting_id_text AND sponsor_id = :user_id
                """
                params["user_id"] = user_id
            else:
                query = """
                    UPDATE meetings
                    SET status = 'cancelled'
                    WHERE CAST(id AS TEXT) = :meeting_id_text AND admin_id = :user_id
                """
                params["user_id"] = user_id

            execute_query(query, params)
            return {
                "agent": "booker",
                "response": "Meeting cancellation request has been processed."
            }

        # Booking/scheduling intent
        booking_intent = any(
            keyword in lowered
            for keyword in ["book", "meeting", "schedule", "availability", "slot", "reschedule",
                            "time slot", "time slots", "appointment"]
        )

        if booking_intent:
            if not state.get("community_id"):
                return {
                    "agent": "booker",
                    "response": "Please tell me which community this is for (example: 'IIT Rotaract Club' or 'community 1')."
                }

            if not state.get("admin_id"):
                return {
                    "agent": "booker",
                    "response": "I couldn't find the primary admin for that community yet."
                }

            parsed_time = _parse_specific_datetime(message)
            if parsed_time and parsed_time.get("kind") == "datetime":
                booking = _load_json(book_meeting(
                    community_id=int(state["community_id"]),
                    admin_id=int(state["admin_id"]),
                    sponsor_id=int(state.get("sponsor_id") or user_id),
                    start_datetime=parsed_time["start_datetime"],
                    duration_minutes=int(state.get("duration_minutes", 30)),
                    agenda=state.get("agenda")
                ))

                if booking.get("conflict"):
                    alternatives = booking.get("alternative_slots", [])
                    state["last_proposed_slots"] = alternatives
                    if booking.get("outside_availability"):
                        text = "⚠️ That time is outside the community admin's availability."
                    else:
                        text = "⚠️ That exact time is already taken."
                    if alternatives:
                        text += "\n\n" + _format_slots(alternatives)
                    else:
                        text += "\nTry asking for available slots: e.g. 'Show me slots for next week'."
                    return {"agent": "booker", "response": text}

                if not booking.get("success"):
                    return {
                        "agent": "booker",
                        "response": "Sorry, I couldn't save that booking. Please check the time is valid and try again."
                    }

                meeting = booking.get("meeting", {})
                create_admin_notification(int(state["admin_id"]), meeting)
                link = booking.get("meeting_link") or meeting.get("meet_link") or meeting.get("meeting_link") or "(No meeting link set by community admin yet)"
                start_dt = datetime.fromisoformat(parsed_time["start_datetime"]).astimezone(COLOMBO_TZ)
                label = start_dt.strftime("%a, %d %b %Y %I:%M %p")
                # ✅ Clear booking session so explorer works again
                state["last_proposed_slots"] = []
                state["community_id"] = None
                return {
                    "agent": "booker",
                    "response": f"✅ Meeting booked for {label}.\nMeeting link: {link}"
                }

            if "tomorrow" not in lowered and "next week" not in lowered and not re.search(r"\d{4}-\d{2}-\d{2}", lowered) and not re.search(r"\b(mon|tue|wed|thu|fri|sat|sun)\b", lowered):
                return {
                    "agent": "booker",
                    "response": "What time should I check? For example: tomorrow 3pm, Friday afternoon, or next week."
                }

            if parsed_time and parsed_time.get("kind") == "range":
                range_start = parsed_time["range_start"]
                range_end = parsed_time["range_end"]
            else:
                now = datetime.now(COLOMBO_TZ)
                range_start = now.isoformat()
                range_end = (now + timedelta(days=7)).isoformat()

            rules_payload = _load_json(get_availability_rules(int(state["admin_id"]), int(state["community_id"])))
            rules = rules_payload.get("rules", [])
            if not rules:
                return {
                    "agent": "booker",
                    "response": "The community admin has not set availability yet. Please ask them to set it first."
                }

            busy_payload = _load_json(list_busy_meetings(int(state["admin_id"]), range_start, range_end))
            busy = busy_payload.get("meetings", [])

            slots_payload = _load_json(compute_available_slots(
                rules=rules,
                busy_meetings=busy,
                range_start=range_start,
                range_end=range_end,
                duration_minutes=int(state.get("duration_minutes", 30)),
                max_slots=5
            ))

            slots = slots_payload.get("slots", [])
            if not slots:
                return {
                    "agent": "booker",
                    "response": "I couldn't find free slots in that window. Try a different day or week."
                }

            state["last_proposed_slots"] = slots
            return {"agent": "booker", "response": _format_slots(slots)}

        return {
            "agent": "booker",
            "response": "I can help with meeting scheduling. Ask me to book a meeting, suggest time slots, or (for admins) set availability."
        }

    def chat(user_message: str, history: list = None) -> dict:
        result = _chat_inner(user_message, history)
        # Persist state after every call so multi-turn slot selection survives
        # across the fresh create_booker_agent() call on every API request.
        _booker_state_cache[user_id] = state
        return result

    return chat