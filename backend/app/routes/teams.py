"""
Teams routes for IPL Statistics Platform.
Provides team listing, team stats, head-to-head, and comparison.
Prefix: /api/teams
"""

from flask import Blueprint, jsonify, request
from sqlalchemy import func, distinct, case, and_, desc
from app import db
from app.models import Match, Delivery
from app.utils import get_filtered_match_ids
from app.services.analytics import calculate_team_strength, get_team_analytics, get_head_to_head_analytics

teams_bp = Blueprint('teams', __name__, url_prefix='/api/teams')

@teams_bp.route('', methods=['GET'], strict_slashes=False)
def list_teams():
    """
    List all teams with basic stats: matches, wins, losses, win%.
    Supports filters: season, venue, player.
    """
    try:
        season = request.args.get('season', type=int)
        venue = request.args.get('venue', type=str)
        player = request.args.get('player', type=str)

        match_ids_subq = get_filtered_match_ids(season=season, venue=venue, player=player)

        q1 = db.session.query(Match.team1.label('team')).filter(Match.id.in_(db.session.query(match_ids_subq.c.id)))
        q2 = db.session.query(Match.team2.label('team')).filter(Match.id.in_(db.session.query(match_ids_subq.c.id)))
        all_teams = sorted(set(t[0] for t in q1.union(q2).all() if t[0]))

        
        teams_data = []
        for team_name in all_teams:
            stats = get_team_analytics(team_name, filters={'season': season, 'venue': venue, 'player': player})
            teams_data.append({
                'name': team_name,
                'matches': stats['matches'],
                'wins': stats['wins'],
                'losses': stats['losses'],
                'win_percentage': stats['win_percentage'],
            })
        teams_data.sort(key=lambda x: x['wins'], reverse=True)
        return jsonify(teams_data)

    except Exception as e:
        return jsonify({'error': str(e)}), 500



@teams_bp.route('/<path:name>/stats', methods=['GET'])
def team_stats(name):
    """Get detailed team statistics."""
    try:
        season = request.args.get('season', type=int)
        venue = request.args.get('venue', type=str)
        player = request.args.get('player', type=str)
        
        filters = {'season': season, 'venue': venue, 'player': player}

        stats = get_team_analytics(name, filters=filters)
        
        strength_filters = {'season': season, 'venue': venue, 'player': player}
        strength_data = calculate_team_strength(name, filters=strength_filters)
        stats['strength_index'] = strength_data.get('strength_index', 0)

        return jsonify(stats)
    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500


@teams_bp.route('/head-to-head', methods=['GET'])
def head_to_head():
    """Head to head record between two teams."""
    try:
        team1 = request.args.get('team1', type=str)
        team2 = request.args.get('team2', type=str)
        season = request.args.get('season', type=int)
        venue = request.args.get('venue', type=str)
        player = request.args.get('player', type=str)

        if not team1 or not team2:
            return jsonify({'error': 'Both team1 and team2 are required'}), 400
            
        filters = {'season': season, 'venue': venue, 'player': player}
        h2h_data = get_head_to_head_analytics(team1, team2, filters)
        return jsonify(h2h_data)

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@teams_bp.route('/compare', methods=['GET'])
def compare_teams():
    """Detailed side-by-side comparison of two teams."""
    try:
        team1 = request.args.get('team1', type=str)
        team2 = request.args.get('team2', type=str)
        season = request.args.get('season', type=int)
        venue = request.args.get('venue', type=str)
        player = request.args.get('player', type=str)

        if not team1 or not team2:
            return jsonify({'error': 'Both team1 and team2 are required'}), 400

        filters = {'season': season, 'venue': venue, 'player': player}

        stats1 = get_team_analytics(team1, filters=filters)
        stats2 = get_team_analytics(team2, filters=filters)

        strength1 = calculate_team_strength(team1, filters=filters)
        strength2 = calculate_team_strength(team2, filters=filters)

        stats1['strength_index'] = strength1.get('strength_index', 0)
        stats2['strength_index'] = strength2.get('strength_index', 0)

        h2h_data = get_head_to_head_analytics(team1, team2, filters)

        return jsonify({
            'team1': stats1,
            'team2': stats2,
            'head_to_head': h2h_data
        })

        return jsonify({
            'team1': stats1,
            'team2': stats2,
            'head_to_head': {
                'total_matches': h2h_total,
                'team1_wins': h2h_team1_wins,
                'team2_wins': h2h_team2_wins,
                'ties_or_no_result': h2h_total - h2h_team1_wins - h2h_team2_wins,
                'matches': matches_list
            }
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500
