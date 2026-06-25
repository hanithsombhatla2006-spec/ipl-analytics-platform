"""
Match prediction service for IPL Statistics Platform.
Uses historical win rates, venue factors, toss impact, and head-to-head records
to compute match outcome probabilities.
"""

from sqlalchemy import func, and_
from app import db
from app.models import Match, Delivery


def predict_match(team1, team2, venue=None, toss_winner=None, toss_decision=None):
    """
    Predict match outcome probabilities based on historical data.

    Factors considered:
    1. Overall win rate of each team (30% weight)
    2. Head-to-head record (25% weight)
    3. Venue performance (20% weight)
    4. Toss advantage (10% weight)
    5. Recent form - last 2 seasons (15% weight)

    Returns dict with team probabilities and contributing factors.
    """
    try:
        factors = {}

        # ---- Factor 1: Overall Win Rate (30%) ----
        t1_matches = (
            db.session.query(func.count(Match.id))
            .filter((Match.team1 == team1) | (Match.team2 == team1))
            .filter(Match.result == 'normal')
            .scalar()
        ) or 0

        t1_wins = (
            db.session.query(func.count(Match.id))
            .filter(Match.winner == team1)
            .scalar()
        ) or 0

        t2_matches = (
            db.session.query(func.count(Match.id))
            .filter((Match.team1 == team2) | (Match.team2 == team2))
            .filter(Match.result == 'normal')
            .scalar()
        ) or 0

        t2_wins = (
            db.session.query(func.count(Match.id))
            .filter(Match.winner == team2)
            .scalar()
        ) or 0

        t1_win_rate = (t1_wins / t1_matches) if t1_matches > 0 else 0.5
        t2_win_rate = (t2_wins / t2_matches) if t2_matches > 0 else 0.5

        factors['overall_win_rate'] = {
            team1: round(t1_win_rate * 100, 1),
            team2: round(t2_win_rate * 100, 1)
        }

        # ---- Factor 2: Head-to-Head (25%) ----
        h2h_matches = (
            db.session.query(func.count(Match.id))
            .filter(
                Match.result == 'normal',
                ((Match.team1 == team1) & (Match.team2 == team2)) |
                ((Match.team1 == team2) & (Match.team2 == team1))
            )
            .scalar()
        ) or 0

        h2h_t1_wins = (
            db.session.query(func.count(Match.id))
            .filter(
                Match.winner == team1,
                ((Match.team1 == team1) & (Match.team2 == team2)) |
                ((Match.team1 == team2) & (Match.team2 == team1))
            )
            .scalar()
        ) or 0

        h2h_t2_wins = h2h_matches - h2h_t1_wins

        if h2h_matches > 0:
            h2h_t1_rate = h2h_t1_wins / h2h_matches
            h2h_t2_rate = h2h_t2_wins / h2h_matches
        else:
            h2h_t1_rate = 0.5
            h2h_t2_rate = 0.5

        factors['head_to_head'] = {
            'total_matches': h2h_matches,
            team1: h2h_t1_wins,
            team2: h2h_t2_wins,
        }

        # ---- Factor 3: Venue Performance (20%) ----
        venue_t1_rate = 0.5
        venue_t2_rate = 0.5

        if venue:
            v_t1_matches = (
                db.session.query(func.count(Match.id))
                .filter(
                    Match.venue == venue,
                    Match.result == 'normal',
                    (Match.team1 == team1) | (Match.team2 == team1)
                )
                .scalar()
            ) or 0

            v_t1_wins = (
                db.session.query(func.count(Match.id))
                .filter(Match.venue == venue, Match.winner == team1)
                .scalar()
            ) or 0

            v_t2_matches = (
                db.session.query(func.count(Match.id))
                .filter(
                    Match.venue == venue,
                    Match.result == 'normal',
                    (Match.team1 == team2) | (Match.team2 == team2)
                )
                .scalar()
            ) or 0

            v_t2_wins = (
                db.session.query(func.count(Match.id))
                .filter(Match.venue == venue, Match.winner == team2)
                .scalar()
            ) or 0

            venue_t1_rate = (v_t1_wins / v_t1_matches) if v_t1_matches > 0 else 0.5
            venue_t2_rate = (v_t2_wins / v_t2_matches) if v_t2_matches > 0 else 0.5

            factors['venue'] = {
                'name': venue,
                team1: {'matches': v_t1_matches, 'wins': v_t1_wins, 'win_rate': round(venue_t1_rate * 100, 1)},
                team2: {'matches': v_t2_matches, 'wins': v_t2_wins, 'win_rate': round(venue_t2_rate * 100, 1)},
            }

        # ---- Factor 4: Toss Advantage (10%) ----
        toss_t1_boost = 0.0
        toss_t2_boost = 0.0

        if toss_winner and toss_decision:
            # How often does the team that wins toss and makes this decision win the match?
            toss_decision_matches = (
                db.session.query(func.count(Match.id))
                .filter(
                    Match.toss_decision == toss_decision,
                    Match.result == 'normal'
                )
                .scalar()
            ) or 0

            toss_decision_wins = (
                db.session.query(func.count(Match.id))
                .filter(
                    Match.toss_winner == Match.winner,
                    Match.toss_decision == toss_decision,
                    Match.result == 'normal'
                )
                .scalar()
            ) or 0

            toss_win_rate = (toss_decision_wins / toss_decision_matches) if toss_decision_matches > 0 else 0.5

            if toss_winner == team1:
                toss_t1_boost = (toss_win_rate - 0.5) * 2  # scale to -1..1
                toss_t2_boost = -toss_t1_boost
            elif toss_winner == team2:
                toss_t2_boost = (toss_win_rate - 0.5) * 2
                toss_t1_boost = -toss_t2_boost

            factors['toss'] = {
                'toss_winner': toss_winner,
                'toss_decision': toss_decision,
                'decision_win_rate': round(toss_win_rate * 100, 1),
            }

        # ---- Factor 5: Recent Form (15%) ----
        latest_season = db.session.query(func.max(Match.season)).scalar() or 2024

        recent_t1_matches = (
            db.session.query(func.count(Match.id))
            .filter(
                (Match.team1 == team1) | (Match.team2 == team1),
                Match.season >= latest_season - 1,
                Match.result == 'normal'
            )
            .scalar()
        ) or 0

        recent_t1_wins = (
            db.session.query(func.count(Match.id))
            .filter(Match.winner == team1, Match.season >= latest_season - 1)
            .scalar()
        ) or 0

        recent_t2_matches = (
            db.session.query(func.count(Match.id))
            .filter(
                (Match.team1 == team2) | (Match.team2 == team2),
                Match.season >= latest_season - 1,
                Match.result == 'normal'
            )
            .scalar()
        ) or 0

        recent_t2_wins = (
            db.session.query(func.count(Match.id))
            .filter(Match.winner == team2, Match.season >= latest_season - 1)
            .scalar()
        ) or 0

        recent_t1_rate = (recent_t1_wins / recent_t1_matches) if recent_t1_matches > 0 else 0.5
        recent_t2_rate = (recent_t2_wins / recent_t2_matches) if recent_t2_matches > 0 else 0.5

        factors['recent_form'] = {
            team1: {'matches': recent_t1_matches, 'wins': recent_t1_wins,
                     'win_rate': round(recent_t1_rate * 100, 1)},
            team2: {'matches': recent_t2_matches, 'wins': recent_t2_wins,
                     'win_rate': round(recent_t2_rate * 100, 1)},
        }

        # ---- Weighted Probability Computation ----
        t1_score = (
            t1_win_rate * 0.30 +
            h2h_t1_rate * 0.25 +
            venue_t1_rate * 0.20 +
            max(0, 0.5 + toss_t1_boost * 0.5) * 0.10 +
            recent_t1_rate * 0.15
        )

        t2_score = (
            t2_win_rate * 0.30 +
            h2h_t2_rate * 0.25 +
            venue_t2_rate * 0.20 +
            max(0, 0.5 + toss_t2_boost * 0.5) * 0.10 +
            recent_t2_rate * 0.15
        )

        # Normalize to probabilities
        total_score = t1_score + t2_score
        if total_score > 0:
            t1_prob = round(t1_score / total_score * 100, 1)
            t2_prob = round(100 - t1_prob, 1)
        else:
            t1_prob = 50.0
            t2_prob = 50.0

        return {
            'team1': team1,
            'team2': team2,
            'team1_probability': t1_prob,
            'team2_probability': t2_prob,
            'factors': factors,
            'model': 'weighted_historical_v1',
        }

    except Exception as e:
        return {
            'error': str(e),
            'team1': team1,
            'team2': team2,
            'team1_probability': 50.0,
            'team2_probability': 50.0,
        }
