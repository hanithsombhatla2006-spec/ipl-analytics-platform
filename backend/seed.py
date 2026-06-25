"""
IPL Database Seeder - Loads generated CSV data into the database.

Prerequisites:
  - Run `python generate_data.py` first to create the CSV files.

Usage:
  python seed.py
"""

import os
import sys
import time

import pandas as pd

# Add backend root to path so we can import the app
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app import create_app, db
from app.models import Match, Delivery


DATA_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data")
MATCHES_CSV = os.path.join(DATA_DIR, "matches.csv")
DELIVERIES_CSV = os.path.join(DATA_DIR, "deliveries.csv")
BATCH_SIZE = 5000  # rows per commit batch


def check_files():
    """Verify CSV files exist."""
    for path in [MATCHES_CSV, DELIVERIES_CSV]:
        if not os.path.isfile(path):
            print(f"ERROR: {path} not found.")
            print("Run `python generate_data.py` first to create the data files.")
            sys.exit(1)


def seed_matches(session):
    """Load matches.csv into the matches table."""
    print("\n[1/2] Loading matches ...")
    df = pd.read_csv(MATCHES_CSV)
    df = df.fillna('')

    total = len(df)
    loaded = 0

    for start in range(0, total, BATCH_SIZE):
        chunk = df.iloc[start:start + BATCH_SIZE]
        records = []
        for _, row in chunk.iterrows():
            m = Match(
                id=int(row['id']),
                season=int(row['season']),
                city=str(row['city']),
                date=str(row['date']),
                team1=str(row['team1']),
                team2=str(row['team2']),
                toss_winner=str(row['toss_winner']),
                toss_decision=str(row['toss_decision']),
                result=str(row['result']),
                dl_applied=int(row['dl_applied']),
                winner=str(row['winner']),
                win_by_runs=int(row['win_by_runs']),
                win_by_wickets=int(row['win_by_wickets']),
                player_of_match=str(row['player_of_match']),
                venue=str(row['venue']),
                umpire1=str(row['umpire1']),
                umpire2=str(row['umpire2']),
            )
            records.append(m)
        session.bulk_save_objects(records)
        session.commit()
        loaded += len(chunk)
        pct = loaded / total * 100
        print(f"  {loaded:>6,} / {total:,} matches loaded ({pct:.0f}%)")

    print(f"  OK {total:,} matches loaded successfully.")
    return total


def seed_deliveries(session):
    """Load deliveries.csv into the deliveries table using fast bulk inserts."""
    print("\n[2/2] Loading deliveries ...")
    df = pd.read_csv(DELIVERIES_CSV, low_memory=False)
    df = df.fillna('')

    # Convert to list of dicts for bulk insert (much faster than ORM objects)
    total = len(df)
    loaded = 0

    for start in range(0, total, BATCH_SIZE):
        chunk = df.iloc[start:start + BATCH_SIZE]

        # Use Core-level bulk insert for speed
        mappings = []
        for _, row in chunk.iterrows():
            mappings.append({
                'match_id': int(row['match_id']),
                'inning': int(row['inning']),
                'batting_team': str(row['batting_team']),
                'bowling_team': str(row['bowling_team']),
                'over': int(row['over']),
                'ball': int(row['ball']),
                'batsman': str(row['batsman']),
                'non_striker': str(row['non_striker']),
                'bowler': str(row['bowler']),
                'is_super_over': int(row['is_super_over']),
                'wide_runs': int(row['wide_runs']),
                'bye_runs': int(row['bye_runs']),
                'legbye_runs': int(row['legbye_runs']),
                'noball_runs': int(row['noball_runs']),
                'penalty_runs': int(row['penalty_runs']),
                'batsman_runs': int(row['batsman_runs']),
                'extra_runs': int(row['extra_runs']),
                'total_runs': int(row['total_runs']),
                'player_dismissed': str(row['player_dismissed']),
                'dismissal_kind': str(row['dismissal_kind']),
                'fielder': str(row['fielder']),
            })

        session.bulk_insert_mappings(Delivery, mappings)
        session.commit()
        loaded += len(chunk)
        pct = loaded / total * 100
        print(f"  {loaded:>8,} / {total:,} deliveries loaded ({pct:.0f}%)")

    print(f"  OK {total:,} deliveries loaded successfully.")
    return total


def main():
    print("=" * 60)
    print("  IPL Database Seeder")
    print("=" * 60)

    check_files()

    app = create_app()

    with app.app_context():
        # Check if data already exists
        existing = db.session.query(Match).count()
        if existing > 0:
            print(f"\n  WARNING: Database already contains {existing:,} matches.")
            response = input("  Clear existing data and re-seed? (y/N): ").strip().lower()
            if response != 'y':
                print("  Aborted.")
                return

            print("  Clearing existing data ...")
            db.session.query(Delivery).delete()
            db.session.query(Match).delete()
            db.session.commit()
            print("  OK Existing data cleared.")

        t0 = time.time()

        n_matches = seed_matches(db.session)
        n_deliveries = seed_deliveries(db.session)

        elapsed = time.time() - t0

        print(f"\n{'=' * 60}")
        print(f"  Seeding Complete!")
        print(f"{'=' * 60}")
        print(f"  Matches:    {n_matches:>8,}")
        print(f"  Deliveries: {n_deliveries:>8,}")
        print(f"  Elapsed:    {elapsed:.1f}s")
        print(f"{'=' * 60}")


if __name__ == '__main__':
    main()
