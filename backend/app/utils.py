from app import db
from app.models import Match, Delivery

def get_filtered_match_ids(season=None, team=None, venue=None, player=None):
    """
    Returns a SQL subquery of Match IDs that satisfy all global filters.
    Can be used by any route to filter their queries dynamically.
    """
    query = db.session.query(Match.id)
    
    if season:
        query = query.filter(Match.season == season)
        
    if team:
        query = query.filter((Match.team1 == team) | (Match.team2 == team))
        
    if venue:
        query = query.filter(Match.venue == venue)
        
    if player:
        # Get matches where the player was involved
        player_matches = db.session.query(Delivery.match_id).filter(
            (Delivery.batsman == player) |
            (Delivery.bowler == player) |
            (Delivery.non_striker == player) |
            (Delivery.fielder == player)
        ).subquery()
        
        query = query.filter(Match.id.in_(db.session.query(player_matches.c.match_id)))
        
    return query.subquery()
