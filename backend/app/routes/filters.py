"""
Filters routes for IPL Statistics Platform.
Provides global filter options: seasons, teams, players, venues.
Prefix: /api/filters
"""

from flask import Blueprint, jsonify, request
from sqlalchemy import distinct, func
from app import db
from app.models import Match, Delivery

filters_bp = Blueprint('filters', __name__, url_prefix='/api/filters')


@filters_bp.route('/seasons', methods=['GET'])
def get_seasons():
    """Return all distinct seasons, ordered descending."""
    try:
        seasons = (
            db.session.query(distinct(Match.season))
            .order_by(Match.season.desc())
            .all()
        )
        return jsonify([s[0] for s in seasons])
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@filters_bp.route('/teams', methods=['GET'])
def get_teams():
    """Return all distinct team names from both team1 and team2 columns."""
    try:
        season = request.args.get('season', type=int)

        query1 = db.session.query(Match.team1.label('team'))
        query2 = db.session.query(Match.team2.label('team'))

        if season:
            query1 = query1.filter(Match.season == season)
            query2 = query2.filter(Match.season == season)

        teams_union = query1.union(query2).order_by('team').all()
        teams = sorted(set(t[0] for t in teams_union if t[0]))

        return jsonify(teams)
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@filters_bp.route('/players', methods=['GET'])
def get_players():
    """Return all distinct player names with optional search filter."""
    try:
        search = request.args.get('q', '', type=str).strip()
        season = request.args.get('season', type=int)
        team = request.args.get('team', type=str)

        # Get batsmen
        bat_q = db.session.query(Delivery.batsman.label('player'))
        bowl_q = db.session.query(Delivery.bowler.label('player'))

        if season:
            bat_q = bat_q.join(Match, Match.id == Delivery.match_id).filter(Match.season == season)
            bowl_q = bowl_q.join(Match, Match.id == Delivery.match_id).filter(Match.season == season)

        if team:
            bat_q = bat_q.filter(Delivery.batting_team == team)
            bowl_q = bowl_q.filter(Delivery.bowling_team == team)

        players_union = bat_q.union(bowl_q)

        if search:
            # We need to filter the union result
            all_players = sorted(set(
                p[0] for p in players_union.all()
                if p[0] and search.lower() in p[0].lower()
            ))
        else:
            all_players = sorted(set(p[0] for p in players_union.all() if p[0]))

        return jsonify(all_players)
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@filters_bp.route('/venues', methods=['GET'])
def get_venues():
    """Return all distinct venue names."""
    try:
        season = request.args.get('season', type=int)
        team = request.args.get('team', type=str)

        query = db.session.query(distinct(Match.venue)).filter(Match.venue.isnot(None))

        if season:
            query = query.filter(Match.season == season)
        venues = sorted([v[0] for v in query.all() if v[0]])
        return jsonify(venues)
    except Exception as e:
        return jsonify({'error': str(e)}), 500
