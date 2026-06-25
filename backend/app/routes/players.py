"""
Players routes for IPL Statistics Platform.
Prefix: /api/players
"""

from flask import Blueprint, jsonify, request
from sqlalchemy import func, distinct, case
from app import db
from app.models import Match, Delivery
from app.utils import get_filtered_match_ids
from app.services.analytics import get_player_career_stats, get_player_season_stats, calculate_player_consistency

players_bp = Blueprint('players', __name__, url_prefix='/api/players')


@players_bp.route('', methods=['GET'], strict_slashes=False)
def list_players():
    try:
        search = request.args.get('q', '', type=str).strip()
        limit = request.args.get('limit', 50, type=int)
        season = request.args.get('season', type=int)
        team = request.args.get('team', type=str)
        venue = request.args.get('venue', type=str)
        player_filter = request.args.get('player', type=str)

        filters = {'season': season, 'team': team, 'venue': venue, 'player': player_filter}
        match_ids_subq = get_filtered_match_ids(**filters)

        bat_q = db.session.query(
            Delivery.batsman.label('name'),
            func.count(distinct(Delivery.match_id)).label('matches'),
            func.sum(Delivery.batsman_runs).label('runs'),
            func.cast(0, db.Integer).label('wickets')
        ).filter(Delivery.match_id.in_(db.session.query(match_ids_subq.c.id)))

        bowl_q = db.session.query(
            Delivery.bowler.label('name'),
            func.count(distinct(Delivery.match_id)).label('matches'),
            func.cast(0, db.Integer).label('runs'),
            func.count(Delivery.id).label('wickets')
        ).filter(
            Delivery.match_id.in_(db.session.query(match_ids_subq.c.id)),
            Delivery.player_dismissed.isnot(None),
            Delivery.player_dismissed != '',
            Delivery.dismissal_kind != 'run out'
        )

        if search:
            bat_q = bat_q.filter(Delivery.batsman.ilike(f'%{search}%'))
            bowl_q = bowl_q.filter(Delivery.bowler.ilike(f'%{search}%'))

        bat_q = bat_q.group_by(Delivery.batsman)
        bowl_q = bowl_q.group_by(Delivery.bowler)

        combined_subq = bat_q.union_all(bowl_q).subquery()

        final_q = db.session.query(
            combined_subq.c.name,
            func.sum(combined_subq.c.matches).label('matches'), # Approx
            func.sum(combined_subq.c.runs).label('runs'),
            func.sum(combined_subq.c.wickets).label('wickets')
        ).group_by(combined_subq.c.name)

        if search:
            final_q = final_q.order_by(
                case((combined_subq.c.name.ilike(f'{search}%'), 1), else_=2),
                func.sum(combined_subq.c.runs).desc()
            )
        else:
            final_q = final_q.order_by(func.sum(combined_subq.c.runs).desc())

        results = final_q.limit(limit).all()

        return jsonify([{
            'name': r.name,
            'matches': int(r.matches) if r.matches else 0, # Note: this sum is an approximation since a player might bat and bowl in same match
            'runs': int(r.runs) if r.runs else 0,
            'wickets': int(r.wickets) if r.wickets else 0
        } for r in results])

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@players_bp.route('/<path:name>/profile', methods=['GET'])
def player_profile(name):
    """
    Return full career stats for a player, applying any global filters.
    """
    try:
        season = request.args.get('season', type=int)
        team = request.args.get('team', type=str)
        venue = request.args.get('venue', type=str)
        player_filter = request.args.get('player', type=str)
        filters = {'season': season, 'team': team, 'venue': venue, 'player': player_filter}

        stats = get_player_career_stats(name, filters=filters)

        if 'error' in stats:
            return jsonify({'error': stats['error']}), 500

        consistency = calculate_player_consistency(name, filters=filters)
        stats['consistency_score'] = consistency.get('consistency_score', 0)
        
        # INFER ROLE DYNAMICALLY
        runs = stats.get('runs', 0)
        balls_bowled = stats.get('balls_bowled', 0) # We need to ensure get_player_career_stats returns balls_bowled or wickets
        wickets = stats.get('wickets', 0)
        
        role = "Batter"
        if wickets >= 15 and runs >= 300:
            role = "All-Rounder"
        elif wickets >= 20 and runs < 300:
            role = "Bowler"
            
        stats['player_role'] = role

        return jsonify(stats)

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@players_bp.route('/<path:name>/seasons', methods=['GET'])
def player_seasons(name):
    """Return season-by-season stats for a player."""
    try:
        season = request.args.get('season', type=int)
        team = request.args.get('team', type=str)
        venue = request.args.get('venue', type=str)
        player_filter = request.args.get('player', type=str)
        filters = {'season': season, 'team': team, 'venue': venue, 'player': player_filter}

        seasons = get_player_season_stats(name, filters=filters)

        if seasons and 'error' in seasons[0]:
            return jsonify({'error': seasons[0]['error']}), 500

        return jsonify(seasons)

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@players_bp.route('/compare', methods=['GET'])
def compare_players():
    """Side-by-side comparison of two players."""
    try:
        player1 = request.args.get('player1', type=str)
        player2 = request.args.get('player2', type=str)
        season = request.args.get('season', type=int)
        team = request.args.get('team', type=str)
        venue = request.args.get('venue', type=str)
        player_filter = request.args.get('player', type=str)
        filters = {'season': season, 'team': team, 'venue': venue, 'player': player_filter}

        if not player1 or not player2:
            return jsonify({'error': 'Both player1 and player2 query parameters are required.'}), 400

        stats1 = get_player_career_stats(player1, filters=filters)
        stats2 = get_player_career_stats(player2, filters=filters)

        if 'error' in stats1 or 'error' in stats2:
            return jsonify({'error': 'Failed to retrieve stats for one or both players.'}), 500

        c1 = calculate_player_consistency(player1, filters=filters)
        c2 = calculate_player_consistency(player2, filters=filters)

        stats1['consistency_score'] = c1.get('consistency_score', 0)
        stats2['consistency_score'] = c2.get('consistency_score', 0)

        return jsonify({
            'player1': stats1,
            'player2': stats2
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@players_bp.route('/leaderboard', methods=['GET'])
def leaderboard():
    """Top performers based on type."""
    try:
        stat_type = request.args.get('type', 'batting', type=str)
        limit = request.args.get('limit', 20, type=int)
        season = request.args.get('season', type=int)
        team = request.args.get('team', type=str)
        venue = request.args.get('venue', type=str)
        player_filter = request.args.get('player', type=str)
        filters = {'season': season, 'team': team, 'venue': venue, 'player': player_filter}

        match_ids_subq = get_filtered_match_ids(**filters)

        if stat_type == 'batting':
            q = db.session.query(
                Delivery.batsman.label('name'),
                func.count(distinct(Delivery.match_id)).label('matches'),
                func.sum(Delivery.batsman_runs).label('runs'),
                func.count(Delivery.id).label('balls_faced'),
                func.sum(case((Delivery.player_dismissed == Delivery.batsman, 1), else_=0)).label('dismissals')
            ).filter(Delivery.match_id.in_(db.session.query(match_ids_subq.c.id))).group_by(Delivery.batsman).having(func.sum(Delivery.batsman_runs) > 0).order_by(func.sum(Delivery.batsman_runs).desc()).limit(limit)

            data = []
            for i, r in enumerate(q.all()):
                avg = r.runs / r.dismissals if r.dismissals and r.dismissals > 0 else float(r.runs)
                data.append({
                    'rank': i + 1, 'name': r.name, 'matches': r.matches,
                    'value': r.runs, 'secondary_value': round(avg, 2),
                    'secondary_label': 'Avg'
                })
            return jsonify(data)

        elif stat_type == 'bowling':
            q = db.session.query(
                Delivery.bowler.label('name'),
                func.count(distinct(Delivery.match_id)).label('matches'),
                func.sum(case((Delivery.player_dismissed.isnot(None), 1), else_=0)).label('wickets'),
                func.sum(Delivery.total_runs).label('runs_conceded'),
                func.count(Delivery.id).label('balls_bowled')
            ).filter(
                Delivery.match_id.in_(db.session.query(match_ids_subq.c.id)),
                (Delivery.dismissal_kind != 'run out') | (Delivery.dismissal_kind.is_(None))
            ).group_by(Delivery.bowler).having(func.sum(case((Delivery.player_dismissed.isnot(None), 1), else_=0)) > 0).order_by(func.sum(case((Delivery.player_dismissed.isnot(None), 1), else_=0)).desc()).limit(limit)

            data = []
            for i, r in enumerate(q.all()):
                overs = r.balls_bowled / 6
                econ = r.runs_conceded / overs if overs > 0 else 0
                data.append({
                    'rank': i + 1, 'name': r.name, 'matches': r.matches,
                    'value': r.wickets, 'secondary_value': round(econ, 2),
                    'secondary_label': 'Econ'
                })
            return jsonify(data)

        elif stat_type == 'strike_rate':
            q = db.session.query(
                Delivery.batsman.label('name'),
                func.count(distinct(Delivery.match_id)).label('matches'),
                func.sum(Delivery.batsman_runs).label('runs'),
                func.count(Delivery.id).label('balls_faced')
            ).filter(Delivery.match_id.in_(db.session.query(match_ids_subq.c.id))).group_by(Delivery.batsman).having(func.sum(Delivery.batsman_runs) >= 100).all()
            
            scored = [{'name': r.name, 'matches': r.matches, 'runs': r.runs, 'sr': (r.runs / r.balls_faced * 100) if r.balls_faced > 0 else 0} for r in q]
            scored.sort(key=lambda x: x['sr'], reverse=True)
            
            return jsonify([{
                'rank': i + 1, 'name': r['name'], 'matches': r['matches'],
                'value': round(r['sr'], 2), 'secondary_value': r['runs'],
                'secondary_label': 'Runs'
            } for i, r in enumerate(scored[:limit])])

        elif stat_type == 'economy':
            q = db.session.query(
                Delivery.bowler.label('name'),
                func.count(distinct(Delivery.match_id)).label('matches'),
                func.sum(Delivery.total_runs).label('runs_conceded'),
                func.count(Delivery.id).label('balls_bowled'),
                func.sum(case((Delivery.player_dismissed.isnot(None), 1), else_=0)).label('wickets')
            ).filter(Delivery.match_id.in_(db.session.query(match_ids_subq.c.id)), Delivery.wide_runs == 0, Delivery.noball_runs == 0).group_by(Delivery.bowler).having(func.count(Delivery.id) >= 120).all()
            
            scored = [{'name': r.name, 'matches': r.matches, 'wickets': r.wickets, 'econ': (r.runs_conceded / (r.balls_bowled / 6)) if r.balls_bowled > 0 else 0} for r in q]
            scored.sort(key=lambda x: x['econ'])
            
            return jsonify([{
                'rank': i + 1, 'name': r['name'], 'matches': r['matches'],
                'value': round(r['econ'], 2), 'secondary_value': r['wickets'],
                'secondary_label': 'Wickets'
            } for i, r in enumerate(scored[:limit])])

        elif stat_type in ['sixes', 'fours']:
            target_runs = 6 if stat_type == 'sixes' else 4
            q = db.session.query(
                Delivery.batsman.label('name'),
                func.count(distinct(Delivery.match_id)).label('matches'),
                func.sum(case((Delivery.batsman_runs == target_runs, 1), else_=0)).label('boundaries'),
                func.sum(Delivery.batsman_runs).label('runs')
            ).filter(Delivery.match_id.in_(db.session.query(match_ids_subq.c.id))).group_by(Delivery.batsman).having(func.sum(case((Delivery.batsman_runs == target_runs, 1), else_=0)) > 0).order_by(func.sum(case((Delivery.batsman_runs == target_runs, 1), else_=0)).desc()).limit(limit)

            return jsonify([{
                'rank': i + 1, 'name': r.name, 'matches': r.matches,
                'value': r.boundaries, 'secondary_value': r.runs,
                'secondary_label': 'Runs'
            } for i, r in enumerate(q.all())])

        elif stat_type in ['hundreds', 'fifties']:
            # Milestone logic
            innings_runs = db.session.query(
                Delivery.batsman.label('name'),
                Delivery.match_id,
                func.sum(Delivery.batsman_runs).label('runs')
            ).filter(Delivery.match_id.in_(db.session.query(match_ids_subq.c.id))).group_by(Delivery.batsman, Delivery.match_id).all()

            from collections import defaultdict
            player_milestones = defaultdict(lambda: {'fifties': 0, 'hundreds': 0, 'total_runs': 0, 'matches': 0})
            
            for r in innings_runs:
                player_milestones[r.name]['matches'] += 1
                player_milestones[r.name]['total_runs'] += r.runs
                if r.runs >= 100:
                    player_milestones[r.name]['hundreds'] += 1
                elif r.runs >= 50:
                    player_milestones[r.name]['fifties'] += 1

            scored = []
            for name, data in player_milestones.items():
                val = data['hundreds'] if stat_type == 'hundreds' else data['fifties']
                if val > 0:
                    scored.append({
                        'name': name, 'matches': data['matches'],
                        'value': val, 'secondary_value': data['total_runs']
                    })
            
            scored.sort(key=lambda x: (x['value'], x['secondary_value']), reverse=True)

            return jsonify([{
                'rank': i + 1, 'name': r['name'], 'matches': r['matches'],
                'value': r['value'], 'secondary_value': r['secondary_value'],
                'secondary_label': 'Runs'
            } for i, r in enumerate(scored[:limit])])

        else:
            return jsonify({'error': 'Invalid leaderboard type'}), 400

    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500
