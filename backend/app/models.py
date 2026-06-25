from app import db


class Match(db.Model):
    """IPL Match data model."""
    __tablename__ = 'matches'

    id = db.Column(db.Integer, primary_key=True)
    season = db.Column(db.Integer, nullable=False, index=True)
    city = db.Column(db.String(100))
    date = db.Column(db.String(20))
    team1 = db.Column(db.String(100), nullable=False)
    team2 = db.Column(db.String(100), nullable=False)
    toss_winner = db.Column(db.String(100))
    toss_decision = db.Column(db.String(10))  # 'bat' or 'field'
    result = db.Column(db.String(20))  # 'normal', 'tie', 'no result'
    dl_applied = db.Column(db.Integer, default=0)
    winner = db.Column(db.String(100))
    win_by_runs = db.Column(db.Integer, default=0)
    win_by_wickets = db.Column(db.Integer, default=0)
    player_of_match = db.Column(db.String(100))
    venue = db.Column(db.String(200))
    umpire1 = db.Column(db.String(100))
    umpire2 = db.Column(db.String(100))

    # Relationship
    deliveries = db.relationship('Delivery', backref='match', lazy='dynamic')

    def to_dict(self):
        return {
            'id': self.id,
            'season': self.season,
            'city': self.city,
            'date': self.date,
            'team1': self.team1,
            'team2': self.team2,
            'toss_winner': self.toss_winner,
            'toss_decision': self.toss_decision,
            'result': self.result,
            'dl_applied': self.dl_applied,
            'winner': self.winner,
            'win_by_runs': self.win_by_runs,
            'win_by_wickets': self.win_by_wickets,
            'player_of_match': self.player_of_match,
            'venue': self.venue,
        }


class Delivery(db.Model):
    """IPL ball-by-ball delivery data model."""
    __tablename__ = 'deliveries'

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    match_id = db.Column(db.Integer, db.ForeignKey('matches.id'), nullable=False, index=True)
    inning = db.Column(db.Integer, nullable=False)
    batting_team = db.Column(db.String(100), nullable=False)
    bowling_team = db.Column(db.String(100), nullable=False)
    over = db.Column(db.Integer, nullable=False)
    ball = db.Column(db.Integer, nullable=False)
    batsman = db.Column(db.String(100), nullable=False, index=True)
    non_striker = db.Column(db.String(100))
    bowler = db.Column(db.String(100), nullable=False, index=True)
    is_super_over = db.Column(db.Integer, default=0)
    wide_runs = db.Column(db.Integer, default=0)
    bye_runs = db.Column(db.Integer, default=0)
    legbye_runs = db.Column(db.Integer, default=0)
    noball_runs = db.Column(db.Integer, default=0)
    penalty_runs = db.Column(db.Integer, default=0)
    batsman_runs = db.Column(db.Integer, default=0)
    extra_runs = db.Column(db.Integer, default=0)
    total_runs = db.Column(db.Integer, default=0)
    player_dismissed = db.Column(db.String(100))
    dismissal_kind = db.Column(db.String(50))
    fielder = db.Column(db.String(100))

    def to_dict(self):
        return {
            'id': self.id,
            'match_id': self.match_id,
            'inning': self.inning,
            'batting_team': self.batting_team,
            'bowling_team': self.bowling_team,
            'over': self.over,
            'ball': self.ball,
            'batsman': self.batsman,
            'non_striker': self.non_striker,
            'bowler': self.bowler,
            'is_super_over': self.is_super_over,
            'batsman_runs': self.batsman_runs,
            'extra_runs': self.extra_runs,
            'total_runs': self.total_runs,
            'player_dismissed': self.player_dismissed,
            'dismissal_kind': self.dismissal_kind,
        }
