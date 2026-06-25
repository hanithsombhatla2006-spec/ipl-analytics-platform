
"""
Venues routes for IPL Statistics Platform.
Prefix: /api/venues
"""

from flask import Blueprint, jsonify, request
from sqlalchemy import func, case, desc
from app import db
from app.models import Match, Delivery
from app.utils import get_filtered_match_ids
from app.services.analytics import get_venue_analytics, get_all_venue_analytics

venues_bp = Blueprint('venues', __name__, url_prefix='/api/venues')

@venues_bp.route('', methods=['GET'], strict_slashes=False)
def list_venues():
    """List venues with optional global filters. Uses centralized analytics."""
    try:
        season = request.args.get('season', type=int)
        team = request.args.get('team', type=str)
        player = request.args.get('player', type=str)

        filters = {'season': season, 'team': team, 'player': player}
        results = get_all_venue_analytics(filters)
        return jsonify(results)

    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500


@venues_bp.route('/<path:name>/stats', methods=['GET'])
def venue_stats(name):
    """Venue specific stats applying global filters. Uses centralized analytics."""
    try:
        season = request.args.get('season', type=int)
        team = request.args.get('team', type=str)
        player = request.args.get('player', type=str)

        filters = {'season': season, 'team': team, 'player': player}
        stats = get_venue_analytics(name, filters)

        return jsonify(stats)

    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500
