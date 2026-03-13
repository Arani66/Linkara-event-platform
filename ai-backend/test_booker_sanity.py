import json
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo
import sys
import types

# Allow importing compute_available_slots without requiring SQLAlchemy runtime.
database_pkg = types.ModuleType("database")
connection_module = types.ModuleType("database.connection")
connection_module.fetch_all = lambda *args, **kwargs: []
connection_module.fetch_one = lambda *args, **kwargs: None
connection_module.execute_query = lambda *args, **kwargs: None
sys.modules.setdefault("database", database_pkg)
sys.modules.setdefault("database.connection", connection_module)

from tools.meeting_tools import compute_available_slots


COLOMBO_TZ = ZoneInfo("Asia/Colombo")


def overlaps(existing_start: datetime, existing_end: datetime, new_start: datetime, new_end: datetime) -> bool:
    return existing_start < new_end and existing_end > new_start


def test_compute_available_slots_basic():
    now = datetime.now(COLOMBO_TZ).replace(second=0, microsecond=0)
    tomorrow = now + timedelta(days=1)

    py_weekday = tomorrow.weekday()  # Mon=0
    day_of_week = (py_weekday + 1) % 7  # Sun=0

    rules = [
        {
            "day_of_week": day_of_week,
            "start_time": "09:00",
            "end_time": "12:00",
            "slot_size_minutes": 30,
            "is_active": True,
        }
    ]

    busy_start = tomorrow.replace(hour=10, minute=0)
    busy_end = tomorrow.replace(hour=10, minute=30)
    busy = [
        {
            "start_datetime": busy_start.isoformat(),
            "end_datetime": busy_end.isoformat(),
        }
    ]

    result_raw = compute_available_slots(
        rules=rules,
        busy_meetings=busy,
        range_start=tomorrow.replace(hour=9, minute=0).isoformat(),
        range_end=tomorrow.replace(hour=12, minute=0).isoformat(),
        duration_minutes=30,
        max_slots=5,
    )
    result = json.loads(result_raw)

    assert result["success"] is True
    assert result["count"] >= 3

    slot_starts = [datetime.fromisoformat(slot["start_datetime"]) for slot in result["slots"]]
    assert all(not (slot.hour == 10 and slot.minute == 0) for slot in slot_starts)


def test_overlap_logic():
    base = datetime(2026, 3, 2, 10, 0, tzinfo=COLOMBO_TZ)
    existing_start = base
    existing_end = base + timedelta(minutes=30)

    assert overlaps(existing_start, existing_end, base + timedelta(minutes=15), base + timedelta(minutes=45)) is True
    assert overlaps(existing_start, existing_end, base - timedelta(minutes=30), base) is False
    assert overlaps(existing_start, existing_end, existing_end, existing_end + timedelta(minutes=30)) is False


if __name__ == "__main__":
    test_compute_available_slots_basic()
    test_overlap_logic()
    print("✅ Booker sanity checks passed")
