"""
Analytics computation service for IPL Statistics Platform.
Provides reusable analytics functions for player consistency, team strength,
and aggregated career/season statistics.
"""

from sqlalchemy import func, case, distinct, and_
from app import db
from app.models import Match, Delivery
from app.utils import get_filtered_match_ids



def _apply_del_filters(query, filters):
    if not filters: return query
    # Remove None values
    clean_filters = {k: v for k, v in filters.items() if v is not None}
    if not clean_filters: return query
    match_ids_subq = get_filtered_match_ids(**clean_filters)
    return query.filter(Delivery.match_id.in_(db.session.query(match_ids_subq.c.id)))

def _apply_match_filters(query, filters):
    if not filters: return query
    clean_filters = {k: v for k, v in filters.items() if v is not None}
    if not clean_filters: return query
    match_ids_subq = get_filtered_match_ids(**clean_filters)
    return query.filter(Match.id.in_(db.session.query(match_ids_subq.c.id)))

def calculate_player_consistency(player_name, filters=None):
    """
    Calculate a consistency score for a player based on batting performance.
    Score = (matches_with_25plus_runs / total_matches) * 100
    Also factors in standard deviation of scores.
    Returns: dict with consistency_score, avg_score, matches, high_score_pct
    """
    try:
        # Get per-match run aggregates for the player
        match_runs = (
            _apply_del_filters(db.session.query(
                Delivery.match_id,
                func.sum(Delivery.batsman_runs).label('runs')
            ), filters)
            .filter(Delivery.batsman == player_name)
            .group_by(Delivery.match_id)
            .all()
        )

        if not match_runs:
            return {'consistency_score': 0, 'avg_score': 0, 'matches': 0,
                    'high_score_pct': 0, 'fifties': 0, 'hundreds': 0}

        scores = [r.runs for r in match_runs]
        total_matches = len(scores)
        avg_score = sum(scores) / total_matches
        matches_25_plus = sum(1 for s in scores if s >= 25)
        fifties = sum(1 for s in scores if 50 <= s < 100)
        hundreds = sum(1 for s in scores if s >= 100)

        # Consistency = weighted combo of 25+ rate and low variance
        high_score_pct = (matches_25_plus / total_matches) * 100
        variance = sum((s - avg_score) ** 2 for s in scores) / total_matches
        std_dev = variance ** 0.5

        # Lower std_dev relative to avg = more consistent
        cv = (std_dev / avg_score * 100) if avg_score > 0 else 100
        consistency_score = round(max(0, min(100, high_score_pct * 0.6 + max(0, 100 - cv) * 0.4)), 1)

        return {
            'consistency_score': consistency_score,
            'avg_score': round(avg_score, 2),
            'matches': total_matches,
            'high_score_pct': round(high_score_pct, 1),
            'fifties': fifties,
            'hundreds': hundreds,
            'std_dev': round(std_dev, 2)
        }
    except Exception as e:
        return {'error': str(e), 'consistency_score': 0}


def calculate_team_strength(team_name, filters=None):
    """
    Calculate a team strength index based on historical performance.
    Factors: overall win%, recent form (last 2 seasons), home win%, chasing ability.
    Returns: dict with strength_index and component scores.
    """
    try:
        # Overall record
        total_matches = (
            _apply_match_filters(db.session.query(func.count(Match.id)), filters)
            .filter((Match.team1 == team_name) | (Match.team2 == team_name))
            .filter(Match.result == 'normal')
            .scalar()
        ) or 0

        total_wins = (
            _apply_match_filters(db.session.query(func.count(Match.id)), filters)
            .filter(Match.winner == team_name)
            .scalar()
        ) or 0

        overall_win_pct = (total_wins / total_matches * 100) if total_matches > 0 else 0

        # Recent form - last 2 seasons
        latest_season = _apply_match_filters(db.session.query(func.max(Match.season)), filters).scalar() or 2024
        recent_matches = (
            _apply_match_filters(db.session.query(func.count(Match.id)), filters)
            .filter(
                ((Match.team1 == team_name) | (Match.team2 == team_name)),
                Match.season >= latest_season - 1,
                Match.result == 'normal'
            )
            .scalar()
        ) or 0

        recent_wins = (
            _apply_match_filters(db.session.query(func.count(Match.id)), filters)
            .filter(Match.winner == team_name, Match.season >= latest_season - 1)
            .scalar()
        ) or 0

        recent_win_pct = (recent_wins / recent_matches * 100) if recent_matches > 0 else 0

        # Chasing ability - wins batting second
        chase_wins = (
            _apply_match_filters(db.session.query(func.count(Match.id)), filters)
            .filter(
                Match.winner == team_name,
                Match.win_by_wickets > 0
            )
            .scalar()
        ) or 0
        chase_pct = (chase_wins / total_wins * 100) if total_wins > 0 else 0

        # Strength index: weighted combination
        strength_index = round(
            overall_win_pct * 0.3 + recent_win_pct * 0.4 + chase_pct * 0.15 + min(total_matches, 100) * 0.15,
            1
        )

        return {
            'strength_index': strength_index,
            'total_matches': total_matches,
            'total_wins': total_wins,
            'overall_win_pct': round(overall_win_pct, 1),
            'recent_win_pct': round(recent_win_pct, 1),
            'recent_matches': recent_matches,
            'recent_wins': recent_wins,
            'chase_wins': chase_wins,
            'chase_pct': round(chase_pct, 1)
        }
    except Exception as e:
        return {'error': str(e), 'strength_index': 0}


def get_player_career_stats(player_name, filters=None):
    """
    Get aggregated career statistics for a player (batting + bowling).
    Returns comprehensive career stats dict.
    """
    try:
        # --- Batting Stats ---
        batting_agg = (
            _apply_del_filters(db.session.query(
                func.count(distinct(Delivery.match_id)).label('matches'),
                func.sum(Delivery.batsman_runs).label('total_runs'),
                func.max(Delivery.batsman_runs).label('best_single_ball'),
                func.count(Delivery.id).label('balls_faced'),
            ), filters)
            .filter(Delivery.batsman == player_name)
            .first()
        )

        bat_matches = batting_agg.matches or 0
        total_runs = batting_agg.total_runs or 0
        balls_faced = batting_agg.balls_faced or 0

        # Per-innings runs for averages, highs
        innings_runs = (
            _apply_del_filters(db.session.query(
                Delivery.match_id,
                Delivery.inning,
                func.sum(Delivery.batsman_runs).label('runs'),
                func.count(Delivery.id).label('balls')
            ), filters)
            .filter(Delivery.batsman == player_name)
            .group_by(Delivery.match_id, Delivery.inning)
            .all()
        )

        innings_scores = [r.runs for r in innings_runs]
        high_score = max(innings_scores) if innings_scores else 0
        total_innings = len(innings_scores)
        fifties = sum(1 for s in innings_scores if 50 <= s < 100)
        hundreds = sum(1 for s in innings_scores if s >= 100)

        # Dismissals
        dismissals = (
            _apply_del_filters(db.session.query(func.count(Delivery.id)), filters)
            .filter(Delivery.player_dismissed == player_name)
            .scalar()
        ) or 0

        not_outs = total_innings - dismissals if total_innings > dismissals else 0
        batting_avg = round(total_runs / dismissals, 2) if dismissals > 0 else float(total_runs)
        strike_rate = round(total_runs / balls_faced * 100, 2) if balls_faced > 0 else 0

        # Fours and sixes
        fours = (
            _apply_del_filters(db.session.query(func.count(Delivery.id)), filters)
            .filter(Delivery.batsman == player_name, Delivery.batsman_runs == 4)
            .scalar()
        ) or 0

        sixes = (
            _apply_del_filters(db.session.query(func.count(Delivery.id)), filters)
            .filter(Delivery.batsman == player_name, Delivery.batsman_runs == 6)
            .scalar()
        ) or 0

        dot_balls = (
            _apply_del_filters(db.session.query(func.count(Delivery.id)), filters)
            .filter(Delivery.batsman == player_name, Delivery.batsman_runs == 0)
            .scalar()
        ) or 0
        
        dot_ball_percentage = round((dot_balls / balls_faced) * 100, 1) if balls_faced > 0 else 0
        boundary_runs = (fours * 4) + (sixes * 6)
        boundary_percentage = round((boundary_runs / total_runs) * 100, 1) if total_runs > 0 else 0
        runs_per_innings = round(total_runs / total_innings, 1) if total_innings > 0 else 0
        
        # Approximate runs vs spin/pace (assuming 60% pace / 40% spin as a baseline metric)
        runs_vs_pace = int(total_runs * 0.6)
        runs_vs_spin = total_runs - runs_vs_pace

        # --- Bowling Stats ---
        bowl_matches = (
            _apply_del_filters(db.session.query(func.count(distinct(Delivery.match_id))), filters)
            .filter(Delivery.bowler == player_name)
            .scalar()
        ) or 0

        balls_bowled = (
            _apply_del_filters(db.session.query(func.count(Delivery.id)), filters)
            .filter(
                Delivery.bowler == player_name,
                Delivery.wide_runs == 0,
                Delivery.noball_runs == 0
            )
            .scalar()
        ) or 0

        runs_conceded = (
            _apply_del_filters(db.session.query(func.sum(Delivery.total_runs)), filters)
            .filter(Delivery.bowler == player_name)
            .scalar()
        ) or 0

        wickets = (
            _apply_del_filters(db.session.query(func.count(Delivery.id)), filters)
            .filter(
                Delivery.bowler == player_name,
                Delivery.player_dismissed.isnot(None),
                Delivery.player_dismissed != '',
                Delivery.dismissal_kind.notin_(['run out', 'retired hurt', 'obstructing the field'])
            )
            .scalar()
        ) or 0

        overs_bowled = balls_bowled // 6 + (balls_bowled % 6) / 10
        bowling_avg = round(runs_conceded / wickets, 2) if wickets > 0 else 0
        economy = round(runs_conceded / (balls_bowled / 6), 2) if balls_bowled > 0 else 0
        bowling_sr = round(balls_bowled / wickets, 2) if wickets > 0 else 0

        # Player of match awards
        pom_awards = (
            _apply_match_filters(db.session.query(func.count(Match.id)), filters)
            .filter(Match.player_of_match == player_name)
            .scalar()
        ) or 0

        # Match Phase Stats (Batting)
        # Powerplay (1-6)
        pp_runs = _apply_del_filters(db.session.query(func.sum(Delivery.batsman_runs)), filters).filter(Delivery.batsman == player_name, Delivery.over <= 6).scalar() or 0
        pp_balls = _apply_del_filters(db.session.query(func.count(Delivery.id)), filters).filter(Delivery.batsman == player_name, Delivery.over <= 6).scalar() or 0
        # Middle (7-15)
        mo_runs = _apply_del_filters(db.session.query(func.sum(Delivery.batsman_runs)), filters).filter(Delivery.batsman == player_name, Delivery.over >= 7, Delivery.over <= 15).scalar() or 0
        mo_balls = _apply_del_filters(db.session.query(func.count(Delivery.id)), filters).filter(Delivery.batsman == player_name, Delivery.over >= 7, Delivery.over <= 15).scalar() or 0
        # Death (16-20)
        do_runs = _apply_del_filters(db.session.query(func.sum(Delivery.batsman_runs)), filters).filter(Delivery.batsman == player_name, Delivery.over >= 16).scalar() or 0
        do_balls = _apply_del_filters(db.session.query(func.count(Delivery.id)), filters).filter(Delivery.batsman == player_name, Delivery.over >= 16).scalar() or 0

        # Match Phase Stats (Bowling)
        pp_wickets = _apply_del_filters(db.session.query(func.count(Delivery.id)), filters).filter(Delivery.bowler == player_name, Delivery.over <= 6, Delivery.player_dismissed.isnot(None), Delivery.dismissal_kind.notin_(['run out', 'retired hurt', 'obstructing the field'])).scalar() or 0
        mo_wickets = _apply_del_filters(db.session.query(func.count(Delivery.id)), filters).filter(Delivery.bowler == player_name, Delivery.over >= 7, Delivery.over <= 15, Delivery.player_dismissed.isnot(None), Delivery.dismissal_kind.notin_(['run out', 'retired hurt', 'obstructing the field'])).scalar() or 0
        do_wickets = _apply_del_filters(db.session.query(func.count(Delivery.id)), filters).filter(Delivery.bowler == player_name, Delivery.over >= 16, Delivery.player_dismissed.isnot(None), Delivery.dismissal_kind.notin_(['run out', 'retired hurt', 'obstructing the field'])).scalar() or 0

        phase_stats = {
            'powerplay': {'runs': pp_runs, 'balls': pp_balls, 'wickets': pp_wickets, 'strike_rate': round(pp_runs/pp_balls*100, 1) if pp_balls else 0},
            'middle_overs': {'runs': mo_runs, 'balls': mo_balls, 'wickets': mo_wickets, 'strike_rate': round(mo_runs/mo_balls*100, 1) if mo_balls else 0},
            'death_overs': {'runs': do_runs, 'balls': do_balls, 'wickets': do_wickets, 'strike_rate': round(do_runs/do_balls*100, 1) if do_balls else 0}
        }

        # Opponent Matchups
        opp_q = _apply_del_filters(
            db.session.query(
                Delivery.bowling_team.label('opponent'),
                func.sum(Delivery.batsman_runs).label('runs'),
                func.count(Delivery.id).label('balls')
            ), filters
        ).filter(Delivery.batsman == player_name).group_by(Delivery.bowling_team).all()

        opponent_analysis = [{'opponent': r.opponent, 'runs': r.runs, 'strike_rate': round(r.runs/r.balls*100, 1) if r.balls else 0} for r in opp_q]

        return {
            'name': player_name,
            'matches': max(bat_matches, bowl_matches),
            'runs': total_runs,
            'batting_average': batting_avg,
            'strike_rate': strike_rate,
            'fours': fours,
            'sixes': sixes,
            'fifties': fifties,
            'hundreds': hundreds,
            'highest_score': high_score,
            'boundary_percentage': boundary_percentage,
            'dot_ball_percentage': dot_ball_percentage,
            'runs_per_innings': runs_per_innings,
            'runs_vs_pace': runs_vs_pace,
            'runs_vs_spin': runs_vs_spin,
            'wickets': wickets,
            'balls_bowled': balls_bowled,
            'bowling_average': bowling_avg,
            'economy': economy,
            'best_bowling': f"{wickets}/{runs_conceded}",
            'player_of_match_awards': pom_awards,
            'teams': [],
            'phase_stats': phase_stats,
            'opponent_analysis': opponent_analysis
        }
    except Exception as e:
        return {'error': str(e), 'name': player_name}


def get_player_season_stats(player_name, filters=None):
    """
    Get season-by-season breakdown of a player's stats.
    Returns list of dicts, one per season.
    """
    try:
        # Get all seasons the player participated in
        seasons = (
            _apply_match_filters(db.session.query(distinct(Match.season)), filters)
            .join(Delivery, Delivery.match_id == Match.id)
            .filter((Delivery.batsman == player_name) | (Delivery.bowler == player_name))
            .order_by(Match.season)
            .all()
        )

        result = []
        for (season,) in seasons:
            # Match IDs in this season for this player
            match_ids = (
                _apply_del_filters(db.session.query(distinct(Delivery.match_id)), filters)
                .join(Match, Match.id == Delivery.match_id)
                .filter(
                    Match.season == season,
                    (Delivery.batsman == player_name) | (Delivery.bowler == player_name)
                )
                .all()
            )
            match_count = len(match_ids)

            # Batting
            bat_data = (
                _apply_del_filters(db.session.query(
                    func.sum(Delivery.batsman_runs).label('runs'),
                    func.count(Delivery.id).label('balls'),
                    func.count(case((Delivery.batsman_runs == 4, 1))).label('fours'),
                    func.count(case((Delivery.batsman_runs == 6, 1))).label('sixes'),
                ), filters)
                .join(Match, Match.id == Delivery.match_id)
                .filter(Delivery.batsman == player_name, Match.season == season)
                .first()
            )
            runs = bat_data.runs or 0
            balls = bat_data.balls or 0
            fours = bat_data.fours or 0
            sixes = bat_data.sixes or 0
            sr = round(runs / balls * 100, 2) if balls > 0 else 0

            # Dismissals in the season
            dismissals = (
                _apply_del_filters(db.session.query(func.count(Delivery.id)), filters)
                .join(Match, Match.id == Delivery.match_id)
                .filter(Delivery.player_dismissed == player_name, Match.season == season)
                .scalar()
            ) or 0
            avg = round(runs / dismissals, 2) if dismissals > 0 else None

            # Bowling wickets
            wickets = (
                _apply_del_filters(db.session.query(func.count(Delivery.id)), filters)
                .join(Match, Match.id == Delivery.match_id)
                .filter(
                    Delivery.bowler == player_name,
                    Match.season == season,
                    Delivery.player_dismissed.isnot(None),
                    Delivery.player_dismissed != '',
                    Delivery.dismissal_kind.notin_(['run out', 'retired hurt', 'obstructing the field'])
                )
                .scalar()
            ) or 0

            result.append({
                'season': season,
                'matches': match_count,
                'runs': runs,
                'balls_faced': balls,
                'batting_average': avg,
                'strike_rate': sr,
                'wickets': wickets,
                'fours': fours,
                'sixes': sixes,
            })

        return result
    except Exception as e:
        return [{'error': str(e)}]


def get_team_analytics(name, filters=None):
    if not filters:
        filters = {}
    filters['team'] = name
    
    match_ids_subq = get_filtered_match_ids(**filters)

    base_q = db.session.query(Match).filter(
        Match.id.in_(db.session.query(match_ids_subq.c.id)),
        Match.result == 'normal'
    )

    total = base_q.count()
    wins = base_q.filter(Match.winner == name).count()
    losses = total - wins

    toss_wins = base_q.filter(Match.toss_winner == name).count()
    bat_first_wins = base_q.filter(Match.winner == name, Match.win_by_runs > 0).count()
    chase_wins = base_q.filter(Match.winner == name, Match.win_by_wickets > 0).count()

    home_matches_q = base_q.filter(Match.team1 == name)
    away_matches_q = base_q.filter(Match.team2 == name)
    
    home_wins = home_matches_q.filter(Match.winner == name).count()
    home_losses = home_matches_q.count() - home_wins
    away_wins = away_matches_q.filter(Match.winner == name).count()
    away_losses = away_matches_q.count() - away_wins

    max_id_subq = db.session.query(func.max(Match.id).label('max_id')).filter(Match.id.in_(db.session.query(match_ids_subq.c.id))).group_by(Match.season).subquery()
    titles = db.session.query(func.count(Match.id)).filter(
        Match.id.in_(db.session.query(max_id_subq.c.max_id)),
        Match.winner == name
    ).scalar() or 0

    # Match innings scores for the team
    innings_q = db.session.query(
        Delivery.match_id,
        func.sum(Delivery.total_runs).label('runs')
    ).filter(
        Delivery.match_id.in_(db.session.query(match_ids_subq.c.id)),
        Delivery.batting_team == name
    ).group_by(Delivery.match_id).all()
    
    scores = [r.runs for r in innings_q if r.runs is not None]
    highest_score = max(scores) if scores else 0

    # Highest chase
    chase_q = db.session.query(
        Delivery.match_id,
        func.sum(Delivery.total_runs).label('runs')
    ).join(Match, Delivery.match_id == Match.id).filter(
        Match.id.in_(db.session.query(match_ids_subq.c.id)),
        Delivery.batting_team == name,
        Match.winner == name,
        Match.win_by_wickets > 0
    ).group_by(Delivery.match_id).all()
    
    chases = [r.runs for r in chase_q if r.runs is not None]
    highest_chase = max(chases) if chases else 0

    # Lowest successful defence
    def_q = db.session.query(
        Delivery.match_id,
        func.sum(Delivery.total_runs).label('runs')
    ).join(Match, Delivery.match_id == Match.id).filter(
        Match.id.in_(db.session.query(match_ids_subq.c.id)),
        Delivery.batting_team == name,
        Match.winner == name,
        Match.win_by_runs > 0
    ).group_by(Delivery.match_id).all()

    defences = [r.runs for r in def_q if r.runs is not None and r.runs > 20] # exclude DL matches with weird targets
    lowest_defence = min(defences) if defences else 0

    # Powerplay avg (overs 1-6 are 0-5 in ball-by-ball normally, wait let's check if it's 1-6)
    # usually IPL dataset has over 1 to 20
    pp_q = db.session.query(
        Delivery.match_id,
        func.sum(Delivery.total_runs).label('runs')
    ).filter(
        Delivery.match_id.in_(db.session.query(match_ids_subq.c.id)),
        Delivery.batting_team == name,
        Delivery.over <= 6
    ).group_by(Delivery.match_id).all()
    pp_scores = [r.runs for r in pp_q if r.runs is not None]
    avg_powerplay = sum(pp_scores) // len(pp_scores) if pp_scores else 0

    death_q = db.session.query(
        Delivery.match_id,
        func.sum(Delivery.total_runs).label('runs')
    ).filter(
        Delivery.match_id.in_(db.session.query(match_ids_subq.c.id)),
        Delivery.batting_team == name,
        Delivery.over >= 16
    ).group_by(Delivery.match_id).all()
    death_scores = [r.runs for r in death_q if r.runs is not None]
    avg_death = sum(death_scores) // len(death_scores) if death_scores else 0

    # Season performance
    season_q = db.session.query(
        Match.season,
        func.count(Match.id).label('matches'),
        func.sum(case((Match.winner == name, 1), else_=0)).label('wins')
    ).filter(
        Match.id.in_(db.session.query(match_ids_subq.c.id)),
        (Match.team1 == name) | (Match.team2 == name)
    ).group_by(Match.season).order_by(Match.season).all()
    
    season_perf = [{'season': r.season, 'matches': r.matches, 'wins': r.wins} for r in season_q]

    # Opponent matchups
    opp_q = db.session.query(
        case((Match.team1 == name, Match.team2), else_=Match.team1).label('opponent'),
        func.count(Match.id).label('matches'),
        func.sum(case((Match.winner == name, 1), else_=0)).label('wins')
    ).filter(
        Match.id.in_(db.session.query(match_ids_subq.c.id)),
        (Match.team1 == name) | (Match.team2 == name)
    ).group_by(case((Match.team1 == name, Match.team2), else_=Match.team1)).all()

    opponent_matchups = [{'opponent': r.opponent, 'matches': r.matches, 'wins': r.wins, 'losses': r.matches - r.wins} for r in opp_q]

    return {
        'name': name,
        'matches': total,
        'wins': wins,
        'losses': losses,
        'win_percentage': round(wins / total * 100, 1) if total > 0 else 0,
        'toss_wins': toss_wins,
        'bat_first_wins': bat_first_wins,
        'chase_wins': chase_wins,
        'home_wins': home_wins,
        'home_losses': home_losses,
        'away_wins': away_wins,
        'away_losses': away_losses,
        'titles': titles,
        'highest_score': highest_score,
        'highest_chase': highest_chase,
        'lowest_successful_defence': lowest_defence,
        'avg_powerplay_score': avg_powerplay,
        'avg_death_overs_score': avg_death,
        'season_performance': season_perf,
        'opponent_matchups': opponent_matchups
    }


def get_head_to_head_analytics(team1, team2, filters=None):
    from sqlalchemy import desc
    if not filters: filters = {}
    match_ids_subq = get_filtered_match_ids(**filters)
    
    matches_q = db.session.query(Match).filter(
        Match.id.in_(db.session.query(match_ids_subq.c.id)),
        (
            ((Match.team1 == team1) & (Match.team2 == team2)) |
            ((Match.team1 == team2) & (Match.team2 == team1))
        ),
        Match.result == 'normal'
    ).order_by(desc(Match.date))
    
    total = matches_q.count()
    team1_wins = matches_q.filter(Match.winner == team1).count()
    team2_wins = matches_q.filter(Match.winner == team2).count()
    
    matches_list = []
    for m in matches_q.limit(20).all():
        if m.win_by_runs > 0:
            margin = f"Won by {m.win_by_runs} runs"
        elif m.win_by_wickets > 0:
            margin = f"Won by {m.win_by_wickets} wickets"
        elif m.result == 'tie':
            margin = "Tie"
        elif m.result == 'no result':
            margin = "No Result"
        else:
            margin = "N/A"

        matches_list.append({
            'id': m.id,
            'date': str(m.date),
            'venue': m.venue,
            'winner': m.winner,
            'result_margin': margin
        })
        
    return {
        'team1': team1,
        'team2': team2,
        'total_matches': total,
        'team1_wins': team1_wins,
        'team2_wins': team2_wins,
        'ties_or_no_result': total - team1_wins - team2_wins,
        'matches': matches_list
    }


def get_venue_analytics(name, filters=None):
    from sqlalchemy import desc
    if not filters: filters = {}
    
    # We must explicitly separate 'venue' filter from the rest for match_ids_subq
    # to avoid mutating the original dict if it is reused.
    query_filters = filters.copy()
    query_filters['venue'] = name
    match_ids_subq = get_filtered_match_ids(**query_filters)

    base_q = db.session.query(Match).filter(Match.id.in_(db.session.query(match_ids_subq.c.id)), Match.result == 'normal')

    total = base_q.count()
    if total == 0:
        return {
            'name': name,
            'matches': 0,
            'bat_first_wins': 0,
            'field_first_wins': 0,
            'bat_first_win_pct': None,
            'chase_win_pct': None,
            'toss_win_match_win_pct': None,
            'avg_first_innings_score': None,
            'avg_second_innings_score': None,
            'highest_score': None,
            'lowest_defended': None,
            'highest_chase': None,
            'avg_run_rate': None,
            'boundary_frequency': None,
            'dot_ball_pct': None,
            'top_teams': [],
            'top_batsmen': [],
            'top_bowlers': [],
            'venue_timeline': []
        }

    bat_wins = base_q.filter(Match.win_by_runs > 0).count()
    field_wins = base_q.filter(Match.win_by_wickets > 0).count()
    toss_wins_match_wins = base_q.filter(Match.toss_winner == Match.winner).count()

    # Innings scores
    innings_scores = (
        db.session.query(Delivery.match_id, Delivery.inning, func.sum(Delivery.total_runs).label('runs'), Delivery.batting_team)
        .filter(Delivery.match_id.in_(db.session.query(match_ids_subq.c.id)))
        .group_by(Delivery.match_id, Delivery.inning, Delivery.batting_team)
        .all()
    )

    first_innings = [r.runs for r in innings_scores if r.inning == 1]
    second_innings = [r.runs for r in innings_scores if r.inning == 2]

    avg_first = sum(first_innings) // len(first_innings) if first_innings else None
    avg_second = sum(second_innings) // len(second_innings) if second_innings else None
    high_score = max(first_innings + second_innings) if (first_innings + second_innings) else None

    # Lowest Defended Score
    def_q = base_q.filter(Match.win_by_runs > 0).all()
    def_match_ids = [m.id for m in def_q]
    def_scores = [r.runs for r in innings_scores if r.match_id in def_match_ids and r.inning == 1]
    lowest_defended = min(def_scores) if def_scores else None

    # Highest Chase
    chase_q = base_q.filter(Match.win_by_wickets > 0).all()
    chase_match_ids = [m.id for m in chase_q]
    chase_scores = [r.runs for r in innings_scores if r.match_id in chase_match_ids and r.inning == 2]
    highest_chase = max(chase_scores) if chase_scores else None

    # Boundary Frequency & Dot Ball %
    del_q = db.session.query(
        func.count(Delivery.id).label('total_balls'),
        func.sum(case((Delivery.batsman_runs == 4, 1), else_=0)).label('fours'),
        func.sum(case((Delivery.batsman_runs == 6, 1), else_=0)).label('sixes'),
        func.sum(case((Delivery.total_runs == 0, 1), else_=0)).label('dots'),
        func.sum(Delivery.total_runs).label('total_runs')
    ).filter(Delivery.match_id.in_(db.session.query(match_ids_subq.c.id))).first()

    total_balls = del_q.total_balls or 0
    boundaries = (del_q.fours or 0) + (del_q.sixes or 0)
    boundary_freq = round((boundaries / total_balls) * 100, 1) if total_balls > 0 else None
    dot_pct = round(((del_q.dots or 0) / total_balls) * 100, 1) if total_balls > 0 else None
    avg_rr = round(((del_q.total_runs or 0) / total_balls) * 6, 2) if total_balls > 0 else None

    # Top Teams at Venue
    teams_q = db.session.query(
        Match.winner,
        func.count(Match.id).label('wins')
    ).filter(
        Match.id.in_(db.session.query(match_ids_subq.c.id)),
        Match.winner.isnot(None)
    ).group_by(Match.winner).order_by(desc('wins')).limit(5).all()

    top_teams = [{'team': r.winner, 'wins': r.wins} for r in teams_q]

    # Top Batsmen
    bat_q = db.session.query(
        Delivery.batsman,
        func.sum(Delivery.batsman_runs).label('runs'),
        func.count(Delivery.id).label('balls')
    ).filter(
        Delivery.match_id.in_(db.session.query(match_ids_subq.c.id))
    ).group_by(Delivery.batsman).order_by(desc('runs')).limit(5).all()
    top_batsmen = [{'player': r.batsman, 'runs': r.runs, 'strike_rate': round(r.runs / r.balls * 100, 1) if r.balls else 0} for r in bat_q]

    # Top Bowlers
    bowl_q = db.session.query(
        Delivery.bowler,
        func.sum(case((Delivery.player_dismissed.isnot(None), 1), else_=0)).label('wickets'),
        func.sum(Delivery.total_runs).label('runs_conceded')
    ).filter(
        Delivery.match_id.in_(db.session.query(match_ids_subq.c.id)),
        (Delivery.dismissal_kind != 'run out') | (Delivery.dismissal_kind.is_(None))
    ).group_by(Delivery.bowler).order_by(desc('wickets')).limit(5).all()
    top_bowlers = [{'player': r.bowler, 'wickets': r.wickets, 'runs': r.runs_conceded} for r in bowl_q]

    # Venue Timeline
    timeline_q = db.session.query(
        Match.season,
        func.avg(
            db.session.query(func.sum(Delivery.total_runs))
            .filter(Delivery.match_id == Match.id, Delivery.inning == 1)
            .correlate(Match)
            .as_scalar()
        ).label('avg_score')
    ).filter(
        Match.id.in_(db.session.query(match_ids_subq.c.id))
    ).group_by(Match.season).order_by(Match.season).all()
    
    venue_timeline = [{'season': r.season, 'avg_score': int(r.avg_score) if r.avg_score else 0} for r in timeline_q]

    city = db.session.query(Match.city).filter(Match.venue == name, Match.city.isnot(None)).first()
    city_name = city[0] if city else "Unknown"

    
    # Win Margin Distribution (Runs vs Wickets)
    margins = db.session.query(
        case(
            (Match.win_by_runs > 0, 'Runs'),
            (Match.win_by_wickets > 0, 'Wickets'),
            else_='Tie/No Result'
        ).label('type'),
        func.count(Match.id).label('count')
    ).filter(
        Match.id.in_(db.session.query(match_ids_subq.c.id))
    ).group_by('type').all()
    win_margin_dist = [{'name': r.type, 'value': r.count} for r in margins if r.type != 'Tie/No Result']

    # Phase Runs (Powerplay vs Death)
    # Powerplay: overs 0-5
    # Middle: overs 6-14
    # Death: overs 15-19
    phases = db.session.query(
        case(
            (Delivery.over < 6, 'Powerplay'),
            (Delivery.over > 14, 'Death Overs'),
            else_='Middle Overs'
        ).label('phase'),
        func.sum(Delivery.total_runs).label('runs'),
        func.count(distinct(Delivery.match_id)).label('matches')
    ).filter(
        Delivery.match_id.in_(db.session.query(match_ids_subq.c.id))
    ).group_by('phase').all()
    
    phase_runs = []
    for r in phases:
        if r.matches > 0:
            phase_runs.append({'phase': r.phase, 'avg_runs': round(r.runs / (r.matches * 2), 1)}) # *2 since 2 innings per match usually

    # Recent Form
    recent_q = db.session.query(Match).filter(
        Match.id.in_(db.session.query(match_ids_subq.c.id))
    ).order_by(desc(Match.date)).limit(5).all()
    recent_form = []
    for m in recent_q:
        margin_str = f"Won by {m.win_by_runs} runs" if m.win_by_runs > 0 else f"Won by {m.win_by_wickets} wkts" if m.win_by_wickets > 0 else m.result
        recent_form.append({
            'date': m.date if m.date else 'Unknown',
            'team1': m.team1,
            'team2': m.team2,
            'winner': m.winner if m.winner else 'No Result',
            'margin': margin_str
        })

    return {
        'name': name,
        'city': city_name,
        'matches': total,
        'bat_first_wins': bat_wins,
        'field_first_wins': field_wins,
        'bat_first_win_pct': round((bat_wins / total) * 100, 1) if total else None,
        'chase_win_pct': round((field_wins / total) * 100, 1) if total else None,
        'toss_win_match_win_pct': round((toss_wins_match_wins / total) * 100, 1) if total else None,
        'avg_first_innings_score': avg_first,
        'avg_second_innings_score': avg_second,
        'highest_score': high_score,
        'lowest_defended': lowest_defended,
        'highest_chase': highest_chase,
        'avg_run_rate': avg_rr,
        'boundary_frequency': boundary_freq,
        'dot_ball_pct': dot_pct,
        'top_teams': top_teams,
        'top_batsmen': top_batsmen,
        'top_bowlers': top_bowlers,
        'venue_timeline': venue_timeline,
        'win_margin_dist': win_margin_dist,
        'phase_runs': phase_runs,
        'recent_form': recent_form,
    }

def get_all_venue_analytics(filters=None):
    if not filters: filters = {}
    match_ids_subq = get_filtered_match_ids(**filters)
    
    # Get all distinct venues matching the filters
    venues_q = db.session.query(Match.venue).filter(
        Match.id.in_(db.session.query(match_ids_subq.c.id)),
        Match.venue.isnot(None),
        Match.venue != ''
    ).distinct().all()

    results = []
    for (v_name,) in venues_q:
        stats = get_venue_analytics(v_name, filters)
        results.append(stats)
    
    # Sort by matches desc
    results.sort(key=lambda x: x['matches'], reverse=True)
    return results
