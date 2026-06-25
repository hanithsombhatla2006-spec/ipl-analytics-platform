"""
Dashboard routes for IPL Statistics Platform.
Provides KPI summaries, season trends, team wins, toss impact, and recent matches.
Prefix: /api/dashboard
"""

from flask import Blueprint, jsonify, request
from sqlalchemy import func, distinct, case, and_, desc
from app import db
from app.models import Match, Delivery
from app.utils import get_filtered_match_ids

dashboard_bp = Blueprint('dashboard', __name__, url_prefix='/api/dashboard')

@dashboard_bp.route('/summary', methods=['GET'])
def get_summary():
    """
    Return dashboard KPI summary:
    total_matches, total_players, total_teams, total_runs, total_wickets,
    highest_score, best_bowling
    """
    try:
        season = request.args.get('season', type=int)
        team = request.args.get('team', type=str)
        venue = request.args.get('venue', type=str)
        player = request.args.get('player', type=str)

        match_ids_subq = get_filtered_match_ids(season=season, team=team, venue=venue, player=player)

        # Total matches
        total_matches = db.session.query(func.count(Match.id)).filter(Match.id.in_(db.session.query(match_ids_subq.c.id))).scalar() or 0

        # Total runs
        total_runs = (
            db.session.query(func.sum(Delivery.total_runs))
            .filter(Delivery.match_id.in_(db.session.query(match_ids_subq.c.id)))
            .scalar()
        ) or 0

        # Total wickets (excluding run outs, retired hurt)
        total_wickets = (
            db.session.query(func.count(Delivery.id))
            .filter(
                Delivery.match_id.in_(db.session.query(match_ids_subq.c.id)),
                Delivery.player_dismissed.isnot(None),
                Delivery.player_dismissed != ''
            )
            .scalar()
        ) or 0

        # Unique players (batsmen + bowlers)
        batsmen = (
            db.session.query(Delivery.batsman)
            .filter(Delivery.match_id.in_(db.session.query(match_ids_subq.c.id)))
            .distinct()
        )
        bowlers = (
            db.session.query(Delivery.bowler)
            .filter(Delivery.match_id.in_(db.session.query(match_ids_subq.c.id)))
            .distinct()
        )
        all_players = set(p[0] for p in batsmen.all()) | set(p[0] for p in bowlers.all())
        total_players = len(all_players)

        # Unique teams
        match_q = db.session.query(Match).filter(Match.id.in_(db.session.query(match_ids_subq.c.id)))
        teams1 = set(t[0] for t in match_q.with_entities(Match.team1).distinct().all())
        teams2 = set(t[0] for t in match_q.with_entities(Match.team2).distinct().all())
        total_teams = len(teams1 | teams2)

        # Highest individual score in an innings
        highest_score_row = (
            db.session.query(
                Delivery.batsman,
                Delivery.match_id,
                func.sum(Delivery.batsman_runs).label('runs')
            )
            .filter(Delivery.match_id.in_(db.session.query(match_ids_subq.c.id)))
            .group_by(Delivery.match_id, Delivery.batsman, Delivery.inning)
            .order_by(func.sum(Delivery.batsman_runs).desc())
            .first()
        )

        highest_score = {
            'player': highest_score_row.batsman if highest_score_row else 'N/A',
            'runs': highest_score_row.runs if highest_score_row else 0,
        } if highest_score_row else {'player': 'N/A', 'runs': 0}

        # Best bowling (most wickets in a match innings)
        best_bowling_row = (
            db.session.query(
                Delivery.bowler,
                Delivery.match_id,
                func.count(Delivery.id).label('wickets'),
                func.sum(Delivery.total_runs).label('runs_conceded')
            )
            .filter(
                Delivery.match_id.in_(db.session.query(match_ids_subq.c.id)),
                Delivery.player_dismissed.isnot(None),
                Delivery.player_dismissed != '',
                Delivery.dismissal_kind.notin_(['run out', 'retired hurt', 'obstructing the field'])
            )
            .group_by(Delivery.match_id, Delivery.bowler, Delivery.inning)
            .order_by(func.count(Delivery.id).desc())
            .first()
        )

        best_bowling = {
            'player': best_bowling_row.bowler if best_bowling_row else 'N/A',
            'wickets': best_bowling_row.wickets if best_bowling_row else 0,
        } if best_bowling_row else {'player': 'N/A', 'wickets': 0}

        return jsonify({
            'total_matches': total_matches,
            'total_players': total_players,
            'total_teams': total_teams,
            'total_runs': total_runs,
            'total_wickets': total_wickets,
            'highest_score': highest_score,
            'best_bowling': best_bowling,
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@dashboard_bp.route('/season-runs', methods=['GET'])
def get_season_runs():
    """Return total runs per season."""
    try:
        season = request.args.get('season', type=int)
        team = request.args.get('team', type=str)
        venue = request.args.get('venue', type=str)
        player = request.args.get('player', type=str)
        match_ids_subq = get_filtered_match_ids(season=season, team=team, venue=venue, player=player)

        query = (
            db.session.query(
                Match.season,
                func.sum(Delivery.total_runs).label('total_runs')
            )
            .join(Delivery, Delivery.match_id == Match.id)
            .filter(Match.id.in_(db.session.query(match_ids_subq.c.id)))
        )

        results = (
            query.group_by(Match.season)
            .order_by(Match.season)
            .all()
        )

        return jsonify([{'season': r.season, 'total_runs': r.total_runs or 0} for r in results])

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@dashboard_bp.route('/season-wickets', methods=['GET'])
def get_season_wickets():
    """Return total wickets per season."""
    try:
        season = request.args.get('season', type=int)
        team = request.args.get('team', type=str)
        venue = request.args.get('venue', type=str)
        player = request.args.get('player', type=str)
        match_ids_subq = get_filtered_match_ids(season=season, team=team, venue=venue, player=player)

        query = (
            db.session.query(
                Match.season,
                func.count(Delivery.id).label('total_wickets')
            )
            .join(Delivery, Delivery.match_id == Match.id)
            .filter(
                Match.id.in_(db.session.query(match_ids_subq.c.id)),
                Delivery.player_dismissed.isnot(None),
                Delivery.player_dismissed != ''
            )
        )

        results = (
            query.group_by(Match.season)
            .order_by(Match.season)
            .all()
        )

        return jsonify([{'season': r.season, 'total_wickets': r.total_wickets} for r in results])

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@dashboard_bp.route('/team-wins', methods=['GET'])
def get_team_wins():
    """Return total wins per team."""
    try:
        season = request.args.get('season', type=int)
        team = request.args.get('team', type=str)
        venue = request.args.get('venue', type=str)
        player = request.args.get('player', type=str)
        match_ids_subq = get_filtered_match_ids(season=season, team=team, venue=venue, player=player)

        query = (
            db.session.query(
                Match.winner,
                func.count(Match.id).label('wins')
            )
            .filter(
                Match.id.in_(db.session.query(match_ids_subq.c.id)),
                Match.winner.isnot(None), 
                Match.winner != ''
            )
        )

        results = (
            query.group_by(Match.winner)
            .order_by(func.count(Match.id).desc())
            .all()
        )

        return jsonify([{'team': r.winner, 'wins': r.wins} for r in results])

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@dashboard_bp.route('/toss-impact', methods=['GET'])
def get_toss_impact():
    """Return toss impact statistics: bat first wins, field first wins, toss=match winner."""
    try:
        season = request.args.get('season', type=int)
        team = request.args.get('team', type=str)
        venue = request.args.get('venue', type=str)
        player = request.args.get('player', type=str)
        match_ids_subq = get_filtered_match_ids(season=season, team=team, venue=venue, player=player)

        base_q = db.session.query(Match).filter(
            Match.id.in_(db.session.query(match_ids_subq.c.id)),
            Match.result == 'normal',
            Match.winner.isnot(None),
            Match.winner != ''
        )

        total_matches = base_q.count()
        bat_first_wins = base_q.filter(Match.win_by_runs > 0).count()
        field_first_wins = base_q.filter(Match.win_by_wickets > 0).count()
        toss_winner_match_winner = base_q.filter(Match.toss_winner == Match.winner).count()

        return jsonify({
            'total_matches': total_matches,
            'bat_first_wins': bat_first_wins,
            'field_first_wins': field_first_wins,
            'toss_winner_match_winner': toss_winner_match_winner,
            'toss_win_pct': round(toss_winner_match_winner / total_matches * 100, 1) if total_matches > 0 else 0,
            'bat_first_win_pct': round(bat_first_wins / total_matches * 100, 1) if total_matches > 0 else 0,
            'field_first_win_pct': round(field_first_wins / total_matches * 100, 1) if total_matches > 0 else 0,
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@dashboard_bp.route('/recent-matches', methods=['GET'])
def get_recent_matches():
    """Return the 10 most recent matches."""
    try:
        season = request.args.get('season', type=int)
        team = request.args.get('team', type=str)
        venue = request.args.get('venue', type=str)
        player = request.args.get('player', type=str)
        match_ids_subq = get_filtered_match_ids(season=season, team=team, venue=venue, player=player)

        matches = (
            db.session.query(Match)
            .filter(Match.id.in_(db.session.query(match_ids_subq.c.id)))
            .order_by(Match.date.desc(), Match.id.desc())
            .limit(10)
            .all()
        )

        return jsonify([m.to_dict() for m in matches])

    except Exception as e:
        return jsonify({'error': str(e)}), 500
