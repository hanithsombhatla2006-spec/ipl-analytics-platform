"""
Upload routes for IPL Statistics Platform.
CSV upload with validation for matches and deliveries data.
Prefix: /api/upload
"""

import csv
import io
from flask import Blueprint, jsonify, request
from app import db
from sqlalchemy import func, distinct
from app.models import Match, Delivery

upload_bp = Blueprint('upload', __name__, url_prefix='/api/upload')

# Expected columns for validation
MATCH_COLUMNS = {
    'id', 'season', 'city', 'date', 'team1', 'team2',
    'toss_winner', 'toss_decision', 'result', 'dl_applied',
    'winner', 'win_by_runs', 'win_by_wickets', 'player_of_match',
    'venue', 'umpire1', 'umpire2'
}

DELIVERY_COLUMNS = {
    'match_id', 'inning', 'batting_team', 'bowling_team',
    'over', 'ball', 'batsman', 'non_striker', 'bowler',
    'is_super_over', 'wide_runs', 'bye_runs', 'legbye_runs',
    'noball_runs', 'penalty_runs', 'batsman_runs', 'extra_runs',
    'total_runs', 'player_dismissed', 'dismissal_kind', 'fielder'
}


def _safe_int(value, default=0):
    """Safely convert a value to int."""
    if value is None or str(value).strip() == '':
        return default
    try:
        return int(float(value))
    except (ValueError, TypeError):
        return default


def _safe_str(value, default=None):
    """Safely convert a value to string, returning None for empty strings."""
    if value is None:
        return default
    s = str(value).strip()
    return s if s else default

TEAM_MAPPINGS = {
    'Royal Challengers Bangalore': 'Royal Challengers Bengaluru',
    'RCB': 'Royal Challengers Bengaluru',
    'Delhi Daredevils': 'Delhi Capitals',
    'DC': 'Delhi Capitals',
    'Kings XI Punjab': 'Punjab Kings',
    'PBKS': 'Punjab Kings',
    'Deccan Chargers': 'Sunrisers Hyderabad',
    'SRH': 'Sunrisers Hyderabad',
    'CSK': 'Chennai Super Kings',
    'MI': 'Mumbai Indians',
    'KKR': 'Kolkata Knight Riders',
    'RR': 'Rajasthan Royals',
    'GT': 'Gujarat Titans',
    'LSG': 'Lucknow Super Giants',
    'GL': 'Gujarat Lions',
    'RPS': 'Rising Pune Supergiant',
    'Rising Pune Supergiants': 'Rising Pune Supergiant',
    'KTK': 'Kochi Tuskers Kerala',
    'PWI': 'Pune Warriors India'
}

def _safe_team(value, default=None):
    s = _safe_str(value, default)
    if s is None:
        return default
    return TEAM_MAPPINGS.get(s, s)


@upload_bp.route('/matches', methods=['POST'])
def upload_matches():
    """
    Upload matches CSV file with validation.
    Expects a multipart form with file field 'file'.
    Validates column names, data types, and referential integrity.
    """
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'No file uploaded. Use form field name "file".'}), 400

        file = request.files['file']
        if file.filename == '' or not file.filename:
            return jsonify({'error': 'No file selected'}), 400

        if not file.filename.lower().endswith('.csv'):
            return jsonify({'error': 'File must be a CSV file'}), 400

        # Read and decode CSV
        stream = io.StringIO(file.stream.read().decode('utf-8-sig'))
        reader = csv.DictReader(stream)

        # Validate columns
        if reader.fieldnames is None:
            return jsonify({'error': 'CSV file is empty or has no headers'}), 400

        actual_cols = set(col.strip().lower() for col in reader.fieldnames)
        required = {'season', 'team1', 'team2'}
        missing_required = required - actual_cols
        if missing_required:
            return jsonify({
                'error': f'Missing required columns: {", ".join(missing_required)}',
                'expected': sorted(MATCH_COLUMNS),
                'found': sorted(actual_cols),
            }), 400

        # Parse rows
        rows = []
        errors = []
        for i, row in enumerate(reader, start=2):
            # Normalize keys
            row = {k.strip().lower(): v for k, v in row.items()}

            try:
                match = Match(
                    id=_safe_int(row.get('id')) or None,
                    season=_safe_int(row.get('season')),
                    city=_safe_str(row.get('city')),
                    date=_safe_str(row.get('date')),
                    team1=_safe_team(row.get('team1'), ''),
                    team2=_safe_team(row.get('team2'), ''),
                    toss_winner=_safe_team(row.get('toss_winner')),
                    toss_decision=_safe_str(row.get('toss_decision')),
                    result=_safe_str(row.get('result'), 'normal'),
                    dl_applied=_safe_int(row.get('dl_applied')),
                    winner=_safe_team(row.get('winner')),
                    win_by_runs=_safe_int(row.get('win_by_runs')),
                    win_by_wickets=_safe_int(row.get('win_by_wickets')),
                    player_of_match=_safe_str(row.get('player_of_match')),
                    venue=_safe_str(row.get('venue')),
                    umpire1=_safe_str(row.get('umpire1')),
                    umpire2=_safe_str(row.get('umpire2')),
                )

                if not match.season or not match.team1 or not match.team2:
                    errors.append(f'Row {i}: Missing required field (season, team1, or team2)')
                    continue

                rows.append(match)

            except Exception as e:
                errors.append(f'Row {i}: {str(e)}')

        if not rows:
            return jsonify({
                'error': 'No valid rows found in CSV',
                'row_errors': errors[:20],
            }), 400

        # Insert into database
        # Clear existing matches if replacing
        mode = request.args.get('mode', 'append')
        if mode == 'replace':
            db.session.query(Delivery).delete()
            db.session.query(Match).delete()
            db.session.commit()

        for match in rows:
            db.session.merge(match) if match.id else db.session.add(match)

        db.session.commit()

        return jsonify({
            'message': f'Successfully uploaded {len(rows)} matches',
            'total_rows': len(rows),
            'errors': errors[:20],
            'error_count': len(errors),
            'mode': mode,
        })

    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@upload_bp.route('/deliveries', methods=['POST'])
def upload_deliveries():
    """
    Upload deliveries CSV file with validation.
    Expects a multipart form with file field 'file'.
    """
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'No file uploaded. Use form field name "file".'}), 400

        file = request.files['file']
        if file.filename == '' or not file.filename:
            return jsonify({'error': 'No file selected'}), 400

        if not file.filename.lower().endswith('.csv'):
            return jsonify({'error': 'File must be a CSV file'}), 400

        # Read and decode CSV
        stream = io.StringIO(file.stream.read().decode('utf-8-sig'))
        reader = csv.DictReader(stream)

        if reader.fieldnames is None:
            return jsonify({'error': 'CSV file is empty or has no headers'}), 400

        actual_cols = set(col.strip().lower() for col in reader.fieldnames)
        required = {'match_id', 'inning', 'batting_team', 'bowling_team', 'over', 'ball', 'batsman', 'bowler'}
        missing_required = required - actual_cols
        if missing_required:
            return jsonify({
                'error': f'Missing required columns: {", ".join(missing_required)}',
                'expected': sorted(DELIVERY_COLUMNS),
                'found': sorted(actual_cols),
            }), 400

        # Get valid match IDs for validation
        valid_match_ids = set(
            m[0] for m in db.session.query(Match.id).all()
        )

        # Parse rows in batches for performance
        batch_size = 5000
        total_inserted = 0
        errors = []
        batch = []

        mode = request.args.get('mode', 'append')
        if mode == 'replace':
            db.session.query(Delivery).delete()
            db.session.commit()

        for i, row in enumerate(reader, start=2):
            row = {k.strip().lower(): v for k, v in row.items()}

            try:
                match_id = _safe_int(row.get('match_id'))
                if match_id not in valid_match_ids:
                    errors.append(f'Row {i}: Invalid match_id {match_id}')
                    continue

                delivery = Delivery(
                    match_id=match_id,
                    inning=_safe_int(row.get('inning')),
                    batting_team=_safe_team(row.get('batting_team'), ''),
                    bowling_team=_safe_team(row.get('bowling_team'), ''),
                    over=_safe_int(row.get('over')),
                    ball=_safe_int(row.get('ball')),
                    batsman=_safe_str(row.get('batsman'), ''),
                    non_striker=_safe_str(row.get('non_striker')),
                    bowler=_safe_str(row.get('bowler'), ''),
                    is_super_over=_safe_int(row.get('is_super_over')),
                    wide_runs=_safe_int(row.get('wide_runs')),
                    bye_runs=_safe_int(row.get('bye_runs')),
                    legbye_runs=_safe_int(row.get('legbye_runs')),
                    noball_runs=_safe_int(row.get('noball_runs')),
                    penalty_runs=_safe_int(row.get('penalty_runs')),
                    batsman_runs=_safe_int(row.get('batsman_runs')),
                    extra_runs=_safe_int(row.get('extra_runs')),
                    total_runs=_safe_int(row.get('total_runs')),
                    player_dismissed=_safe_str(row.get('player_dismissed')),
                    dismissal_kind=_safe_str(row.get('dismissal_kind')),
                    fielder=_safe_str(row.get('fielder')),
                )

                batch.append(delivery)

                if len(batch) >= batch_size:
                    db.session.bulk_save_objects(batch)
                    db.session.commit()
                    total_inserted += len(batch)
                    batch = []

            except Exception as e:
                errors.append(f'Row {i}: {str(e)}')

        # Insert remaining batch
        if batch:
            db.session.bulk_save_objects(batch)
            db.session.commit()
            total_inserted += len(batch)

        return jsonify({
            'message': f'Successfully uploaded {total_inserted} deliveries',
            'total_rows': total_inserted,
            'errors': errors[:20],
            'error_count': len(errors),
            'mode': mode,
        })

    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@upload_bp.route('/rebuild', methods=['POST'])
def rebuild_analytics():
    """
    Trigger analytics data integrity check and report stats.
    Validates referential integrity between matches and deliveries.
    """
    try:
        # Count records
        match_count = db.session.query(Match).count()
        delivery_count = db.session.query(Delivery).count()

        # Check orphaned deliveries (deliveries with no matching match)
        orphaned = (
            db.session.query(func.count(Delivery.id))
            .filter(~Delivery.match_id.in_(db.session.query(Match.id)))
            .scalar()
        ) or 0

        # Unique seasons, teams, players
        from sqlalchemy import func as sqla_func, distinct

        seasons = db.session.query(func.count(distinct(Match.season))).scalar() or 0
        teams1 = set(t[0] for t in db.session.query(distinct(Match.team1)).all() if t[0])
        teams2 = set(t[0] for t in db.session.query(distinct(Match.team2)).all() if t[0])
        total_teams = len(teams1 | teams2)

        batsmen = set(p[0] for p in db.session.query(distinct(Delivery.batsman)).all() if p[0])
        bowlers = set(p[0] for p in db.session.query(distinct(Delivery.bowler)).all() if p[0])
        total_players = len(batsmen | bowlers)

        return jsonify({
            'message': 'Analytics rebuild check completed',
            'stats': {
                'matches': match_count,
                'deliveries': delivery_count,
                'seasons': seasons,
                'teams': total_teams,
                'players': total_players,
                'orphaned_deliveries': orphaned,
            },
            'integrity': 'OK' if orphaned == 0 else f'WARNING: {orphaned} orphaned deliveries found',
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500
