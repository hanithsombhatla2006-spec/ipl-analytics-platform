"""
Predict routes for IPL Statistics Platform.
Match prediction endpoint using historical analytics.
Prefix: /api/predict
"""

from flask import Blueprint, jsonify, request
from app.services.prediction import predict_match

predict_bp = Blueprint('predict', __name__, url_prefix='/api/predict')


@predict_bp.route('', methods=['POST'], strict_slashes=False)
def predict():
    """
    Predict match outcome probabilities.
    Accepts JSON body: {team1, team2, venue, toss_winner, toss_decision}
    Returns: {team1_probability, team2_probability, factors}
    """
    try:
        data = request.get_json()

        if not data:
            return jsonify({'error': 'Request body must be JSON'}), 400

        team1 = data.get('team1', '').strip()
        team2 = data.get('team2', '').strip()
        venue = data.get('venue', '').strip() or None
        toss_winner = data.get('toss_winner', '').strip() or None
        toss_decision = data.get('toss_decision', '').strip() or None

        if not team1 or not team2:
            return jsonify({'error': 'Both team1 and team2 are required'}), 400

        if team1 == team2:
            return jsonify({'error': 'team1 and team2 must be different teams'}), 400

        if toss_winner and toss_winner not in (team1, team2):
            return jsonify({'error': 'toss_winner must be one of the two teams'}), 400

        if toss_decision and toss_decision not in ('bat', 'field'):
            return jsonify({'error': "toss_decision must be 'bat' or 'field'"}), 400

        result = predict_match(
            team1=team1,
            team2=team2,
            venue=venue,
            toss_winner=toss_winner,
            toss_decision=toss_decision,
        )

        if 'error' in result:
            return jsonify(result), 500

        # Map factors to the frontend interface expectations
        if 'factors' in result:
            f = result['factors']
            result['factors'] = {
                'head_to_head': {
                    'team1_wins': f.get('head_to_head', {}).get(team1, 0),
                    'team2_wins': f.get('head_to_head', {}).get(team2, 0)
                },
                'venue_advantage': {
                    'team1': f.get('venue', {}).get(team1, {}).get('win_rate', 50.0),
                    'team2': f.get('venue', {}).get(team2, {}).get('win_rate', 50.0)
                },
                'toss_impact': f.get('toss', {}).get('decision_win_rate', 50.0) if isinstance(f.get('toss'), dict) else 50.0,
                'recent_form': {
                    'team1': f.get('recent_form', {}).get(team1, {}).get('win_rate', 50.0),
                    'team2': f.get('recent_form', {}).get(team2, {}).get('win_rate', 50.0)
                }
            }

        return jsonify(result)

    except Exception as e:
        return jsonify({'error': str(e)}), 500
