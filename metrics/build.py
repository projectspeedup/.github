"""Build the static dashboard from the public demonstration data.

Run: python metrics/build.py
Only fictional data belongs here. Every generated file is public.
"""
from pathlib import Path
import csv
import json
import sqlite3
from collections import defaultdict

HERE = Path(__file__).resolve().parent
COLUMNS = ["shift", "hour", "plan_t", "output_t", "stopped_min", "cause"]


def read_intervals(path):
    with path.open(encoding="utf-8-sig", newline="") as source:
        entries = csv.DictReader(source)
        if entries.fieldnames != COLUMNS:
            raise ValueError("Unexpected input columns")
        for number, row in enumerate(entries, start=2):
            if None in row or None in row.values():
                raise ValueError(f"Missing or extra fields on line {number}")
            shift, hour, plan, output, stopped = (int(row[k]) for k in COLUMNS[:-1])
            cause = row["cause"].strip()
            if shift not in (1, 2) or not 8 * shift < hour <= 8 * (shift + 1):
                raise ValueError(f"Hour outside the shift on line {number}")
            if plan <= 0 or output < 0 or not 0 <= stopped <= 60:
                raise ValueError(f"Invalid quantity on line {number}")
            if bool(stopped) != bool(cause):
                raise ValueError(f"Invalid stop cause on line {number}")
            yield shift, hour, plan, output, stopped, cause


def prepare(path):
    db = sqlite3.connect(":memory:")
    db.row_factory = sqlite3.Row
    try:
        db.execute("""CREATE TABLE log(
            shift INTEGER, hour INTEGER, plan_t INTEGER, output_t INTEGER,
            stopped_min INTEGER, cause TEXT, PRIMARY KEY(shift, hour))""")
        db.executemany("INSERT INTO log VALUES (?,?,?,?,?,?)", read_intervals(path))
        result = defaultdict(list)
        for record in db.execute((HERE / "summary.sql").read_text(encoding="utf-8")):
            result[record["shift"]].append(dict(record))
        if any(len(result[key]) != 8 for key in (1, 2)):
            raise ValueError("Each shift needs eight hourly records")
        return dict(result)
    finally:
        db.close()


if __name__ == "__main__":
    data = prepare(HERE / "shifts.csv")
    target = HERE.parent / "docs" / "shift-data.js"
    target.write_text("const shiftSeries = " + json.dumps(data, ensure_ascii=False, indent=2) + ";\n", encoding="utf-8")
