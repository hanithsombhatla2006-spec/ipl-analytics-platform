"""
Trends routes for IPL Statistics Platform.
Prefix: /api/trends
"""

from flask import Blueprint, jsonify, request
from sqlalchemy import func, desc, case
from app import db
from app.models import Match, Delivery
from app.utils import get_filtered_match_ids

trends_bp = Blueprint('trends', __name__, url_prefix='/api/trends')

@trends_bp.route('/winners', methods=['GET'])
def get_winners():
    try:
        season = request.args.get('season', type=int)
        team = request.args.get('team', type=str)
        venue = request.args.get('venue', type=str)
        player = request.args.get('player', type=str)
        
        match_ids_subq = get_filtered_match_ids(season=season, team=team, venue=venue, player=player)
        
        # Determine the last match of each season by match date/id
        # We use Match.date descending to strictly find the final
        max_id_subq = db.session.query(func.max(Match.date).label('max_date'), Match.season).filter(
            Match.id.in_(db.session.query(match_ids_subq.c.id))
        ).group_by(Match.season).subquery()
        
        winners_q = db.session.query(Match.season, Match.winner).filter(
            Match.season == max_id_subq.c.season,
            Match.date == max_id_subq.c.max_date,
            Match.winner.isnot(None),
            Match.winner != ''
        ).order_by(Match.season).all()
        
        data = [{'season': w.season, 'winner': w.winner} for w in winners_q]
        return jsonify(data)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@trends_bp.route('/runs', methods=['GET'])
def get_season_runs():
    try:
        season = request.args.get('season', type=int)
        team = request.args.get('team', type=str)
        venue = request.args.get('venue', type=str)
        player = request.args.get('player', type=str)
        
        match_ids_subq = get_filtered_match_ids(season=season, team=team, venue=venue, player=player)
        
        q = db.session.query(Match.season, func.sum(Delivery.total_runs).label('runs')).join(
            Delivery, Match.id == Delivery.match_id
        ).filter(Match.id.in_(db.session.query(match_ids_subq.c.id))).group_by(Match.season).order_by(Match.season).all()
        
        data = [{'season': r.season, 'total_runs': r.runs} for r in q]
        return jsonify(data)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@trends_bp.route('/wickets', methods=['GET'])
def get_season_wickets():
    try:
        season = request.args.get('season', type=int)
        team = request.args.get('team', type=str)
        venue = request.args.get('venue', type=str)
        player = request.args.get('player', type=str)
        
        match_ids_subq = get_filtered_match_ids(season=season, team=team, venue=venue, player=player)
        
        q = db.session.query(Match.season, func.count(Delivery.id).label('wickets')).join(
            Delivery, Match.id == Delivery.match_id
        ).filter(
            Match.id.in_(db.session.query(match_ids_subq.c.id)),
            Delivery.player_dismissed.isnot(None),
            Delivery.player_dismissed != ''
        ).group_by(Match.season).order_by(Match.season).all()
        
        data = [{'season': r.season, 'total_wickets': r.wickets} for r in q]
        return jsonify(data)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@trends_bp.route('/partnerships', methods=['GET'])
def get_top_partnerships():
    try:
        season = request.args.get('season', type=int)
        team = request.args.get('team', type=str)
        venue = request.args.get('venue', type=str)
        player = request.args.get('player', type=str)
        limit = request.args.get('limit', 20, type=int)

        match_ids_subq = get_filtered_match_ids(season=season, team=team, venue=venue, player=player)

        # Approximate partnership by batsman + non_striker per match
        results = (
            db.session.query(
                Delivery.match_id,
                Delivery.batsman,
                Delivery.non_striker,
                Delivery.batting_team,
                Match.season,
                func.sum(Delivery.batsman_runs).label('runs')
            )
            .join(Match, Match.id == Delivery.match_id)
            .filter(Delivery.match_id.in_(db.session.query(match_ids_subq.c.id)))
            .group_by(Delivery.match_id, Delivery.batsman, Delivery.non_striker, Delivery.batting_team, Match.season)
            .order_by(func.sum(Delivery.batsman_runs).desc())
            .limit(limit)
            .all()
        )
        data = []
        for r in results:
            data.append({
                'batsman1': r.batsman,
                'batsman2': r.non_striker,
                'runs': r.runs,
                'team': r.batting_team,
                'season': r.season,
                'match_id': r.match_id
            })
        return jsonify(data)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@trends_bp.route('/caps', methods=['GET'])
def get_caps_timeline():
    """Returns the top run scorer and top wicket taker for each season."""
    try:
        team = request.args.get('team', type=str)
        venue = request.args.get('venue', type=str)
        player = request.args.get('player', type=str)
        season_filter = request.args.get('season', type=int)

        match_ids_subq = get_filtered_match_ids(season=season_filter, team=team, venue=venue, player=player)

        # Group by season, batsman
        season_batsmen = db.session.query(
            Match.season,
            Delivery.batsman,
            func.sum(Delivery.batsman_runs).label('runs')
        ).join(Delivery, Match.id == Delivery.match_id).filter(
            Match.id.in_(db.session.query(match_ids_subq.c.id))
        ).group_by(Match.season, Delivery.batsman).subquery()

        # Get max runs per season
        orange_caps_q = db.session.query(
            season_batsmen.c.season,
            season_batsmen.c.batsman.label('player'),
            season_batsmen.c.runs
        ).order_by(season_batsmen.c.season.desc(), season_batsmen.c.runs.desc()).all()

        orange_caps = {}
        for row in orange_caps_q:
            if row.season not in orange_caps:
                orange_caps[row.season] = {'player': row.player, 'runs': row.runs}

        season_bowlers = db.session.query(
            Match.season,
            Delivery.bowler,
            func.count(Delivery.id).label('wickets')
        ).join(Delivery, Match.id == Delivery.match_id).filter(
            Match.id.in_(db.session.query(match_ids_subq.c.id)),
            Delivery.player_dismissed.isnot(None),
            Delivery.player_dismissed != '',
            Delivery.dismissal_kind.notin_(['run out', 'retired hurt', 'obstructing the field'])
        ).group_by(Match.season, Delivery.bowler).subquery()

        purple_caps_q = db.session.query(
            season_bowlers.c.season,
            season_bowlers.c.bowler.label('player'),
            season_bowlers.c.wickets
        ).order_by(season_bowlers.c.season.desc(), season_bowlers.c.wickets.desc()).all()

        purple_caps = {}
        for row in purple_caps_q:
            if row.season not in purple_caps:
                purple_caps[row.season] = {'player': row.player, 'wickets': row.wickets}

        data = []
        all_seasons = sorted(set(list(orange_caps.keys()) + list(purple_caps.keys())), reverse=True)
        for s in all_seasons:
            data.append({
                'season': s,
                'orange_cap': orange_caps.get(s),
                'purple_cap': purple_caps.get(s)
            })

        return jsonify(data)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@trends_bp.route('/totals', methods=['GET'])
def get_totals():
    try:
        season = request.args.get('season', type=int)
        team = request.args.get('team', type=str)
        venue = request.args.get('venue', type=str)
        player = request.args.get('player', type=str)

        match_ids_subq = get_filtered_match_ids(season=season, team=team, venue=venue, player=player)

        innings_totals = db.session.query(
            Delivery.match_id,
            Delivery.batting_team,
            Match.season,
            func.sum(Delivery.total_runs).label('runs')
        ).join(Match, Match.id == Delivery.match_id).filter(
            Match.id.in_(db.session.query(match_ids_subq.c.id))
        ).group_by(Delivery.match_id, Delivery.batting_team, Match.season).all()

        if not innings_totals:
            return jsonify({'highest': [], 'lowest': []})

        sorted_totals = sorted(innings_totals, key=lambda x: x.runs, reverse=True)
        highest = [{'team': r.batting_team, 'total': r.runs, 'season': r.season} for r in sorted_totals[:10]]
        
        lowest_filtered = [r for r in sorted_totals if r.runs > 20]  # Filter out DL weird targets or abandoned
        lowest_sorted = sorted(lowest_filtered, key=lambda x: x.runs)
        lowest = [{'team': r.batting_team, 'total': r.runs, 'season': r.season} for r in lowest_sorted[:10]]

        return jsonify({'highest': highest, 'lowest': lowest})
    except Exception as e:
        return jsonify({'error': str(e)}), 500
