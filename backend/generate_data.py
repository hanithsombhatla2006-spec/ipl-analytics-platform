"""
IPL Data Generator - Creates realistic IPL match and delivery data (2008-2024).

Generates:
  - data/matches.csv   (~1080 matches)
  - data/deliveries.csv (~170K+ ball-by-ball rows)

Usage:
  python generate_data.py
"""

import os
import random
import itertools
from datetime import date, timedelta

import numpy as np
import pandas as pd

# ---------------------------------------------------------------------------
# Reproducibility
# ---------------------------------------------------------------------------
SEED = 42
random.seed(SEED)
np.random.seed(SEED)

# ---------------------------------------------------------------------------
# Directory setup
# ---------------------------------------------------------------------------
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "data")
os.makedirs(DATA_DIR, exist_ok=True)

# ---------------------------------------------------------------------------
# Teams by season (EXACT names)
# ---------------------------------------------------------------------------
TEAMS_BY_SEASON = {
    2008: ['Chennai Super Kings', 'Mumbai Indians', 'Kolkata Knight Riders',
           'Royal Challengers Bangalore', 'Rajasthan Royals', 'Delhi Daredevils',
           'Kings XI Punjab', 'Deccan Chargers'],
    2009: ['Chennai Super Kings', 'Mumbai Indians', 'Kolkata Knight Riders',
           'Royal Challengers Bangalore', 'Rajasthan Royals', 'Delhi Daredevils',
           'Kings XI Punjab', 'Deccan Chargers'],
    2010: ['Chennai Super Kings', 'Mumbai Indians', 'Kolkata Knight Riders',
           'Royal Challengers Bangalore', 'Rajasthan Royals', 'Delhi Daredevils',
           'Kings XI Punjab', 'Deccan Chargers'],
    2011: ['Chennai Super Kings', 'Mumbai Indians', 'Kolkata Knight Riders',
           'Royal Challengers Bangalore', 'Rajasthan Royals', 'Delhi Daredevils',
           'Kings XI Punjab', 'Deccan Chargers', 'Kochi Tuskers Kerala',
           'Pune Warriors India'],
    2012: ['Chennai Super Kings', 'Mumbai Indians', 'Kolkata Knight Riders',
           'Royal Challengers Bangalore', 'Rajasthan Royals', 'Delhi Daredevils',
           'Kings XI Punjab', 'Deccan Chargers', 'Pune Warriors India'],
    2013: ['Chennai Super Kings', 'Mumbai Indians', 'Kolkata Knight Riders',
           'Royal Challengers Bangalore', 'Rajasthan Royals', 'Delhi Daredevils',
           'Kings XI Punjab', 'Sunrisers Hyderabad'],
    2014: ['Chennai Super Kings', 'Mumbai Indians', 'Kolkata Knight Riders',
           'Royal Challengers Bangalore', 'Rajasthan Royals', 'Delhi Daredevils',
           'Kings XI Punjab', 'Sunrisers Hyderabad'],
    2015: ['Chennai Super Kings', 'Mumbai Indians', 'Kolkata Knight Riders',
           'Royal Challengers Bangalore', 'Rajasthan Royals', 'Delhi Daredevils',
           'Kings XI Punjab', 'Sunrisers Hyderabad'],
    2016: ['Mumbai Indians', 'Kolkata Knight Riders', 'Royal Challengers Bangalore',
           'Delhi Daredevils', 'Kings XI Punjab', 'Sunrisers Hyderabad',
           'Gujarat Lions', 'Rising Pune Supergiant'],
    2017: ['Mumbai Indians', 'Kolkata Knight Riders', 'Royal Challengers Bangalore',
           'Delhi Daredevils', 'Kings XI Punjab', 'Sunrisers Hyderabad',
           'Gujarat Lions', 'Rising Pune Supergiant'],
    2018: ['Chennai Super Kings', 'Mumbai Indians', 'Kolkata Knight Riders',
           'Royal Challengers Bangalore', 'Rajasthan Royals', 'Delhi Daredevils',
           'Kings XI Punjab', 'Sunrisers Hyderabad'],
    2019: ['Chennai Super Kings', 'Mumbai Indians', 'Kolkata Knight Riders',
           'Royal Challengers Bangalore', 'Rajasthan Royals', 'Delhi Capitals',
           'Kings XI Punjab', 'Sunrisers Hyderabad'],
    2020: ['Chennai Super Kings', 'Mumbai Indians', 'Kolkata Knight Riders',
           'Royal Challengers Bangalore', 'Rajasthan Royals', 'Delhi Capitals',
           'Kings XI Punjab', 'Sunrisers Hyderabad'],
    2021: ['Chennai Super Kings', 'Mumbai Indians', 'Kolkata Knight Riders',
           'Royal Challengers Bangalore', 'Rajasthan Royals', 'Delhi Capitals',
           'Punjab Kings', 'Sunrisers Hyderabad'],
    2022: ['Chennai Super Kings', 'Mumbai Indians', 'Kolkata Knight Riders',
           'Royal Challengers Bangalore', 'Rajasthan Royals', 'Delhi Capitals',
           'Punjab Kings', 'Sunrisers Hyderabad', 'Gujarat Titans',
           'Lucknow Super Giants'],
    2023: ['Chennai Super Kings', 'Mumbai Indians', 'Kolkata Knight Riders',
           'Royal Challengers Bangalore', 'Rajasthan Royals', 'Delhi Capitals',
           'Punjab Kings', 'Sunrisers Hyderabad', 'Gujarat Titans',
           'Lucknow Super Giants'],
    2024: ['Chennai Super Kings', 'Mumbai Indians', 'Kolkata Knight Riders',
           'Royal Challengers Bangalore', 'Rajasthan Royals', 'Delhi Capitals',
           'Punjab Kings', 'Sunrisers Hyderabad', 'Gujarat Titans',
           'Lucknow Super Giants'],
}

# ---------------------------------------------------------------------------
# Players per team — batsmen first, then bowlers / all-rounders
# The first 6 are considered top-order / main batsmen; the rest are
# middle-order / bowlers / all-rounders.
# ---------------------------------------------------------------------------
TEAM_SQUADS = {
    'Chennai Super Kings': [
        'MS Dhoni', 'Suresh Raina', 'Faf du Plessis', 'Ambati Rayudu',
        'Ruturaj Gaikwad', 'Shane Watson', 'Moeen Ali', 'Devon Conway',
        'Ravindra Jadeja', 'Dwayne Bravo', 'Deepak Chahar',
        'Shardul Thakur', 'Imran Tahir', 'Lungi Ngidi', 'Tushar Deshpande',
    ],
    'Mumbai Indians': [
        'Rohit Sharma', 'Quinton de Kock', 'Suryakumar Yadav', 'Ishan Kishan',
        'Kieron Pollard', 'Tim David', 'Tilak Varma',
        'Hardik Pandya', 'Krunal Pandya', 'Jasprit Bumrah',
        'Trent Boult', 'Lasith Malinga', 'Rahul Chahar', 'Piyush Chawla',
    ],
    'Kolkata Knight Riders': [
        'Gautam Gambhir', 'Shubman Gill', 'Venkatesh Iyer', 'Nitish Rana',
        'Rinku Singh', 'Dinesh Karthik', 'Andre Russell',
        'Sunil Narine', 'Pat Cummins', 'Varun Chakravarthy',
        'Umesh Yadav', 'Lockie Ferguson', 'Tim Southee', 'Shardul Thakur',
    ],
    'Royal Challengers Bangalore': [
        'Virat Kohli', 'AB de Villiers', 'Glenn Maxwell', 'Rajat Patidar',
        'Dinesh Karthik', 'Chris Gayle', 'Devdutt Padikkal',
        'Wanindu Hasaranga', 'Mohammed Siraj', 'Harshal Patel',
        'Yuzvendra Chahal', 'Josh Hazlewood', 'Faf du Plessis', 'Cameron Green',
    ],
    'Rajasthan Royals': [
        'Jos Buttler', 'Sanju Samson', 'Yashasvi Jaiswal', 'Devdutt Padikkal',
        'Shimron Hetmyer', 'Riyan Parag', 'Ben Stokes',
        'Ravichandran Ashwin', 'Trent Boult', 'Yuzvendra Chahal',
        'Jofra Archer', 'Obed McCoy', 'Prasidh Krishna', 'Sandeep Sharma',
    ],
    'Delhi Daredevils': [
        'Rishabh Pant', 'Shikhar Dhawan', 'David Warner', 'Prithvi Shaw',
        'Marcus Stoinis', 'Mitchell Marsh', 'Lalit Yadav',
        'Axar Patel', 'Kagiso Rabada', 'Anrich Nortje',
        'Kuldeep Yadav', 'Ishant Sharma', 'Mustafizur Rahman', 'Khaleel Ahmed',
    ],
    'Delhi Capitals': [
        'Rishabh Pant', 'Shikhar Dhawan', 'David Warner', 'Prithvi Shaw',
        'Marcus Stoinis', 'Mitchell Marsh', 'Lalit Yadav',
        'Axar Patel', 'Kagiso Rabada', 'Anrich Nortje',
        'Kuldeep Yadav', 'Ishant Sharma', 'Mustafizur Rahman', 'Khaleel Ahmed',
    ],
    'Kings XI Punjab': [
        'KL Rahul', 'Chris Gayle', 'Mayank Agarwal', 'Jonny Bairstow',
        'Shahrukh Khan', 'Liam Livingstone', 'Deepak Hooda',
        'Sam Curran', 'Mohammed Shami', 'Kagiso Rabada',
        'Arshdeep Singh', 'Ravi Bishnoi', 'Rahul Chahar', 'Shikhar Dhawan',
    ],
    'Punjab Kings': [
        'KL Rahul', 'Shikhar Dhawan', 'Mayank Agarwal', 'Jonny Bairstow',
        'Shahrukh Khan', 'Liam Livingstone', 'Jitesh Sharma',
        'Sam Curran', 'Mohammed Shami', 'Kagiso Rabada',
        'Arshdeep Singh', 'Ravi Bishnoi', 'Rahul Chahar', 'Nathan Ellis',
    ],
    'Deccan Chargers': [
        'Adam Gilchrist', 'Shikhar Dhawan', 'Rohit Sharma', 'JP Duminy',
        'Cameron White', 'Andrew Symonds', 'Herschelle Gibbs',
        'Daniel Vettori', 'Dale Steyn', 'Ishant Sharma',
        'Pragyan Ojha', 'RP Singh', 'Amit Mishra', 'Harmeet Singh',
    ],
    'Sunrisers Hyderabad': [
        'David Warner', 'Kane Williamson', 'Travis Head', 'Heinrich Klaasen',
        'Abhishek Sharma', 'Aiden Markram', 'Rahul Tripathi',
        'Bhuvneshwar Kumar', 'Rashid Khan', 'T Natarajan',
        'Umran Malik', 'Pat Cummins', 'Marco Jansen', 'Washington Sundar',
    ],
    'Kochi Tuskers Kerala': [
        'Brendon McCullum', 'Mahela Jayawardene', 'VVS Laxman',
        'Parthiv Patel', 'Ravindra Jadeja', 'Brad Hodge',
        'Sreesanth', 'RP Singh', 'Prasanth Parameswaran',
        'Vinay Kumar', 'Jaidev Unadkat', 'Raiphi Gomez',
    ],
    'Pune Warriors India': [
        'Yuvraj Singh', 'Robin Uthappa', 'Jesse Ryder', 'Sourav Ganguly',
        'Manish Pandey', 'Steven Smith', 'Mitchell Marsh',
        'Ashish Nehra', 'Bhuvneshwar Kumar', 'Rahul Sharma',
        'Alfonso Thomas', 'Marlon Samuels', 'Luke Wright', 'Wayne Parnell',
    ],
    'Gujarat Lions': [
        'Suresh Raina', 'Brendon McCullum', 'Aaron Finch', 'Dwayne Smith',
        'Dinesh Karthik', 'Ishan Kishan', 'James Faulkner',
        'Ravindra Jadeja', 'Dwayne Bravo', 'Basil Thampi',
        'Andrew Tye', 'Praveen Kumar', 'Shivil Kaushik', 'Pradeep Sangwan',
    ],
    'Rising Pune Supergiant': [
        'Steve Smith', 'Ajinkya Rahane', 'MS Dhoni', 'Ben Stokes',
        'Manoj Tiwary', 'Rahul Tripathi', 'Dan Christian',
        'Jaydev Unadkat', 'Washington Sundar', 'Imran Tahir',
        'Ashok Dinda', 'Shardul Thakur', 'Adam Zampa', 'Lockie Ferguson',
    ],
    'Gujarat Titans': [
        'Shubman Gill', 'Wriddhiman Saha', 'David Miller', 'Sai Sudharsan',
        'Matthew Wade', 'Abhinav Manohar', 'Vijay Shankar',
        'Hardik Pandya', 'Rashid Khan', 'Mohammed Shami',
        'Alzarri Joseph', 'Noor Ahmad', 'Rahul Tewatia', 'Yash Dayal',
    ],
    'Lucknow Super Giants': [
        'KL Rahul', 'Quinton de Kock', 'Kyle Mayers', 'Nicholas Pooran',
        'Deepak Hooda', 'Ayush Badoni', 'Marcus Stoinis',
        'Krunal Pandya', 'Avesh Khan', 'Ravi Bishnoi',
        'Mohsin Khan', 'Mark Wood', 'Naveen ul Haq', 'Amit Mishra',
    ],
}

# Classify batsmen (first 7) vs bowlers (rest) per squad
def _split_squad(squad):
    return squad[:7], squad[7:]

# Star players get higher batting weights
STAR_BATSMEN = {
    'Virat Kohli', 'MS Dhoni', 'Rohit Sharma', 'AB de Villiers',
    'Chris Gayle', 'Suresh Raina', 'David Warner', 'KL Rahul',
    'Jos Buttler', 'Shikhar Dhawan', 'Faf du Plessis', 'Quinton de Kock',
    'Suryakumar Yadav', 'Shubman Gill', 'Sanju Samson', 'Rishabh Pant',
    'Glenn Maxwell', 'Shane Watson', 'Gautam Gambhir', 'Heinrich Klaasen',
}

# ---------------------------------------------------------------------------
# Venues
# ---------------------------------------------------------------------------
VENUES_CITIES = {
    'M.Chinnaswamy Stadium': 'Bengaluru',
    'Wankhede Stadium': 'Mumbai',
    'Eden Gardens': 'Kolkata',
    'M. A. Chidambaram Stadium': 'Chennai',
    'Rajiv Gandhi Intl Cricket Stadium': 'Hyderabad',
    'Sawai Mansingh Stadium': 'Jaipur',
    'PCA Stadium Mohali': 'Chandigarh',
    'Arun Jaitley Stadium': 'Delhi',
    'Narendra Modi Stadium': 'Ahmedabad',
    'Maharashtra Cricket Association Stadium': 'Pune',
    'Holkar Cricket Stadium': 'Indore',
    'Himachal Pradesh Cricket Association Stadium': 'Dharamsala',
    'BRSABV Ekana Cricket Stadium': 'Lucknow',
}

VENUE_NAMES = list(VENUES_CITIES.keys())

# 2009 was held in South Africa
SA_VENUES = {
    'Kingsmead': 'Durban',
    'SuperSport Park': 'Centurion',
    'Wanderers Stadium': 'Johannesburg',
    'Newlands': 'Cape Town',
    "St George's Park": 'Port Elizabeth',
}

# 2020 was held in UAE
UAE_VENUES = {
    'Dubai International Cricket Stadium': 'Dubai',
    'Sheikh Zayed Stadium': 'Abu Dhabi',
    'Sharjah Cricket Stadium': 'Sharjah',
}

# ---------------------------------------------------------------------------
# Umpires (real IPL umpires)
# ---------------------------------------------------------------------------
UMPIRES = [
    'S Ravi', 'HDPK Dharmasena', 'Nitin Menon', 'Anil Chaudhary',
    'Chris Gaffaney', 'KN Ananthapadmanabhan', 'Virender Sharma',
    'AK Chaudhary', 'Ulhas Gandhe', 'C Shamshuddin', 'CK Nandan',
    'RK Illingworth', 'BNJ Oxenford', 'M Erasmus', 'Rod Tucker',
    'Ian Gould', 'PR Reiffel', 'CB Gaffaney', 'Sundaram Ravi',
    'Javagal Srinath', 'Yeshwant Barde', 'K Srinivasan',
]

# ---------------------------------------------------------------------------
# Season start dates (approx)
# ---------------------------------------------------------------------------
SEASON_START = {
    2008: date(2008, 4, 18), 2009: date(2009, 4, 18),
    2010: date(2010, 3, 12), 2011: date(2011, 4, 8),
    2012: date(2012, 4, 4),  2013: date(2013, 4, 3),
    2014: date(2014, 4, 16), 2015: date(2015, 4, 8),
    2016: date(2016, 4, 9),  2017: date(2017, 4, 5),
    2018: date(2018, 4, 7),  2019: date(2019, 3, 23),
    2020: date(2020, 9, 19), 2021: date(2021, 4, 9),
    2022: date(2022, 3, 26), 2023: date(2023, 3, 31),
    2024: date(2024, 3, 22),
}

# ---------------------------------------------------------------------------
# Helper: generate fixtures for a season
# ---------------------------------------------------------------------------
def generate_season_fixtures(teams):
    """Round-robin: every pair plays twice (home & away)."""
    fixtures = []
    for t1, t2 in itertools.combinations(teams, 2):
        fixtures.append((t1, t2))
        fixtures.append((t2, t1))
    random.shuffle(fixtures)
    return fixtures


def pick_venue(season, team1):
    """Pick a venue appropriate for the season (SA 2009, UAE 2020)."""
    if season == 2009:
        v = random.choice(list(SA_VENUES.keys()))
        return v, SA_VENUES[v]
    if season == 2020:
        v = random.choice(list(UAE_VENUES.keys()))
        return v, UAE_VENUES[v]
    # Normal seasons — prefer the home team's city
    home_map = {
        'Chennai Super Kings': 'M. A. Chidambaram Stadium',
        'Mumbai Indians': 'Wankhede Stadium',
        'Kolkata Knight Riders': 'Eden Gardens',
        'Royal Challengers Bangalore': 'M.Chinnaswamy Stadium',
        'Rajasthan Royals': 'Sawai Mansingh Stadium',
        'Delhi Daredevils': 'Arun Jaitley Stadium',
        'Delhi Capitals': 'Arun Jaitley Stadium',
        'Kings XI Punjab': 'PCA Stadium Mohali',
        'Punjab Kings': 'PCA Stadium Mohali',
        'Deccan Chargers': 'Rajiv Gandhi Intl Cricket Stadium',
        'Sunrisers Hyderabad': 'Rajiv Gandhi Intl Cricket Stadium',
        'Kochi Tuskers Kerala': 'Holkar Cricket Stadium',
        'Pune Warriors India': 'Maharashtra Cricket Association Stadium',
        'Gujarat Lions': 'Narendra Modi Stadium',
        'Rising Pune Supergiant': 'Maharashtra Cricket Association Stadium',
        'Gujarat Titans': 'Narendra Modi Stadium',
        'Lucknow Super Giants': 'BRSABV Ekana Cricket Stadium',
    }
    venue = home_map.get(team1, random.choice(VENUE_NAMES))
    city = VENUES_CITIES.get(venue, 'Mumbai')
    return venue, city


# ---------------------------------------------------------------------------
# Ball-by-ball simulation
# ---------------------------------------------------------------------------
# Run distribution weights: 0-dot, 1, 2, 3, 4, 6
RUN_WEIGHTS_NORMAL = np.array([0.38, 0.30, 0.10, 0.02, 0.13, 0.07])
RUN_WEIGHTS_DEATH  = np.array([0.30, 0.25, 0.10, 0.02, 0.18, 0.15])  # death overs more boundaries
RUN_WEIGHTS_PP     = np.array([0.33, 0.30, 0.10, 0.02, 0.16, 0.09])  # powerplay aggressive
RUN_VALUES = np.array([0, 1, 2, 3, 4, 6])

DISMISSAL_TYPES = ['caught', 'bowled', 'lbw', 'run out', 'stumped', 'hit wicket']
DISMISSAL_WEIGHTS = np.array([0.60, 0.15, 0.10, 0.08, 0.05, 0.02])
DISMISSAL_WEIGHTS = DISMISSAL_WEIGHTS / DISMISSAL_WEIGHTS.sum()

# Probability that a legal ball results in a wicket (per ball)
WICKET_PROB_NORMAL = 0.045   # ~6-7 wickets per innings
WICKET_PROB_STAR   = 0.030   # star batsmen are harder to dismiss


def _pick_run_weights(over_num):
    """Contextual run distribution based on over phase."""
    if over_num < 6:
        return RUN_WEIGHTS_PP
    elif over_num >= 16:
        return RUN_WEIGHTS_DEATH
    return RUN_WEIGHTS_NORMAL


def simulate_innings(batting_squad, bowling_squad, rng, target=None):
    """
    Simulate one T20 innings.

    Returns a list of delivery dicts and the total score.
    If `target` is set, the batting side is chasing; the innings ends
    when the target is passed or all out / 20 overs done.
    """
    batsmen, bat_bowlers = _split_squad(batting_squad)
    batting_order = list(batsmen) + list(bat_bowlers)  # up to 11
    _, bowlers = _split_squad(bowling_squad)

    # Pick 5 bowlers from the bowling side (some all-rounders)
    available_bowlers = list(bowlers)
    if len(available_bowlers) < 5:
        available_bowlers += list(_split_squad(bowling_squad)[0][:2])
    match_bowlers = available_bowlers[:7]  # pool; each can bowl max 4 overs

    deliveries = []
    total_runs = 0
    wickets = 0
    striker_idx = 0
    non_striker_idx = 1
    max_wickets = min(10, len(batting_order) - 1)

    bowler_overs = {}  # bowler -> overs count

    for over_num in range(20):
        # Pick bowler for this over (no consecutive, max 4 overs each)
        prev_bowler = deliveries[-1]['bowler'] if deliveries else None
        eligible = [b for b in match_bowlers
                    if bowler_overs.get(b, 0) < 4 and b != prev_bowler]
        if not eligible:
            eligible = [b for b in match_bowlers if bowler_overs.get(b, 0) < 4]
        if not eligible:
            eligible = match_bowlers[:1]
        bowler = rng.choice(eligible)
        bowler_overs[bowler] = bowler_overs.get(bowler, 0) + 1

        run_weights = _pick_run_weights(over_num)
        legal_ball = 0
        ball_in_over = 0

        while legal_ball < 6:
            ball_in_over += 1
            striker = batting_order[striker_idx]
            non_striker = batting_order[non_striker_idx]

            delivery = {
                'over': over_num,
                'ball': legal_ball + 1,
                'batsman': striker,
                'non_striker': non_striker,
                'bowler': bowler,
                'is_super_over': 0,
                'wide_runs': 0,
                'bye_runs': 0,
                'legbye_runs': 0,
                'noball_runs': 0,
                'penalty_runs': 0,
                'batsman_runs': 0,
                'extra_runs': 0,
                'total_runs': 0,
                'player_dismissed': '',
                'dismissal_kind': '',
                'fielder': '',
            }

            # --- extras ---
            extra_roll = rng.random()
            if extra_roll < 0.04:
                # Wide
                delivery['wide_runs'] = 1
                delivery['extra_runs'] = 1
                delivery['total_runs'] = 1
                total_runs += 1
                deliveries.append(delivery)
                # wide doesn't count as legal ball
                if target and total_runs >= target:
                    return deliveries, total_runs, wickets
                continue
            elif extra_roll < 0.055:
                # No-ball
                delivery['noball_runs'] = 1
                delivery['extra_runs'] = 1
                # batsman can still score off no-ball
                bat_run = int(rng.choice(RUN_VALUES, p=run_weights))
                delivery['batsman_runs'] = bat_run
                delivery['total_runs'] = 1 + bat_run
                total_runs += 1 + bat_run
                if bat_run % 2 == 1:
                    striker_idx, non_striker_idx = non_striker_idx, striker_idx
                deliveries.append(delivery)
                if target and total_runs >= target:
                    return deliveries, total_runs, wickets
                continue
            elif extra_roll < 0.065:
                # Bye
                bye_val = rng.choice([1, 2], p=[0.7, 0.3])
                delivery['bye_runs'] = bye_val
                delivery['extra_runs'] = bye_val
                delivery['total_runs'] = bye_val
                total_runs += bye_val
                if bye_val % 2 == 1:
                    striker_idx, non_striker_idx = non_striker_idx, striker_idx
                legal_ball += 1
                deliveries.append(delivery)
                if target and total_runs >= target:
                    return deliveries, total_runs, wickets
                continue
            elif extra_roll < 0.08:
                # Leg bye
                lb_val = rng.choice([1, 2], p=[0.75, 0.25])
                delivery['legbye_runs'] = lb_val
                delivery['extra_runs'] = lb_val
                delivery['total_runs'] = lb_val
                total_runs += lb_val
                if lb_val % 2 == 1:
                    striker_idx, non_striker_idx = non_striker_idx, striker_idx
                legal_ball += 1
                deliveries.append(delivery)
                if target and total_runs >= target:
                    return deliveries, total_runs, wickets
                continue

            # --- legal ball, no extras ---
            legal_ball += 1

            # Wicket check
            is_star = striker in STAR_BATSMEN
            w_prob = WICKET_PROB_STAR if is_star else WICKET_PROB_NORMAL
            if wickets < max_wickets and rng.random() < w_prob:
                # Dismissal
                d_kind = rng.choice(DISMISSAL_TYPES, p=DISMISSAL_WEIGHTS)
                delivery['player_dismissed'] = striker
                delivery['dismissal_kind'] = d_kind
                if d_kind in ('caught', 'run out', 'stumped'):
                    fielding_pool = list(bowling_squad)
                    fielding_pool = [f for f in fielding_pool if f != bowler]
                    delivery['fielder'] = rng.choice(fielding_pool) if fielding_pool else bowler
                # batsman may score 0 on dismissal (except run out)
                if d_kind == 'run out':
                    ro_run = int(rng.choice([0, 1, 2], p=[0.5, 0.35, 0.15]))
                    delivery['batsman_runs'] = ro_run
                    delivery['total_runs'] = ro_run
                    total_runs += ro_run
                else:
                    delivery['batsman_runs'] = 0
                    delivery['total_runs'] = 0

                wickets += 1
                deliveries.append(delivery)

                if wickets >= max_wickets:
                    return deliveries, total_runs, wickets
                if target and total_runs >= target:
                    return deliveries, total_runs, wickets

                # New batsman
                striker_idx = wickets + 1
                if striker_idx >= len(batting_order):
                    return deliveries, total_runs, wickets
                continue

            # Runs scored
            # Star batsmen get slightly boosted weights
            if is_star:
                adj_w = run_weights.copy()
                adj_w[0] *= 0.85  # fewer dots
                adj_w[4] *= 1.15  # more 4s
                adj_w[5] *= 1.20  # more 6s
                adj_w = adj_w / adj_w.sum()
                bat_run = int(rng.choice(RUN_VALUES, p=adj_w))
            else:
                bat_run = int(rng.choice(RUN_VALUES, p=run_weights))

            delivery['batsman_runs'] = bat_run
            delivery['total_runs'] = bat_run
            total_runs += bat_run

            if bat_run % 2 == 1:
                striker_idx, non_striker_idx = non_striker_idx, striker_idx

            deliveries.append(delivery)

            if target and total_runs >= target:
                return deliveries, total_runs, wickets

        # End of over -> strike rotates
        striker_idx, non_striker_idx = non_striker_idx, striker_idx

    return deliveries, total_runs, wickets


# ---------------------------------------------------------------------------
# Main generation
# ---------------------------------------------------------------------------
def generate_all():
    print("=" * 60)
    print("  IPL Data Generator (2008-2024)")
    print("=" * 60)

    rng = np.random.default_rng(SEED)

    all_matches = []
    all_deliveries = []
    match_id = 0

    for season in range(2008, 2025):
        teams = TEAMS_BY_SEASON[season]
        n_teams = len(teams)

        # Generate round-robin fixtures (each pair plays twice)
        fixtures = generate_season_fixtures(teams)

        # Number of league matches
        n_league = n_teams * (n_teams - 1)  # each pair twice
        # But IPL actually plays ~56-74 matches; we keep all round-robin
        # matches plus 4 playoff matches
        # For 8 teams: 56 league + 4 playoff = 60
        # For 9 teams: 72 league + 4 playoff = 76  (too many, trim)
        # For 10 teams: 90 league + 4 playoff = 94 (too many, trim)

        # Trim league matches to realistic counts
        target_league = {
            8: 56, 9: 72, 10: 70,
        }.get(n_teams, 56)

        # Trim fixtures to target
        league_fixtures = fixtures[:target_league]

        # Add 4 playoff matches (semi-random from top teams)
        playoff_teams = random.sample(teams, min(4, n_teams))
        playoff_fixtures = [
            (playoff_teams[0], playoff_teams[1]),  # Qualifier 1
            (playoff_teams[2], playoff_teams[3]),  # Eliminator
            # Qualifier 2: loser Q1 vs winner Elim (simplify)
            (playoff_teams[1], playoff_teams[2]),
            # Final
            (playoff_teams[0], playoff_teams[3]),
        ]

        all_fixtures = league_fixtures + playoff_fixtures
        season_start = SEASON_START[season]
        n_matches = len(all_fixtures)

        print(f"  Season {season}: {n_teams} teams, {n_matches} matches ...", end=" ", flush=True)

        for i, (team1, team2) in enumerate(all_fixtures):
            match_id += 1
            match_date = season_start + timedelta(days=i)
            venue, city = pick_venue(season, team1)

            toss_winner = rng.choice([team1, team2])
            toss_decision = rng.choice(['bat', 'field'], p=[0.45, 0.55])

            # Determine batting order based on toss
            if toss_decision == 'bat':
                bat_first = toss_winner
                bat_second = team2 if toss_winner == team1 else team1
            else:
                bat_first = team2 if toss_winner == team1 else team1
                bat_second = toss_winner

            ump1, ump2 = rng.choice(UMPIRES, size=2, replace=False)

            # Get squads
            squad1 = TEAM_SQUADS.get(bat_first, TEAM_SQUADS.get('Mumbai Indians'))
            squad2 = TEAM_SQUADS.get(bat_second, TEAM_SQUADS.get('Mumbai Indians'))

            # --- First innings ---
            inn1_deliveries, inn1_total, inn1_wickets = simulate_innings(
                squad1, squad2, rng
            )
            for d in inn1_deliveries:
                d['match_id'] = match_id
                d['inning'] = 1
                d['batting_team'] = bat_first
                d['bowling_team'] = bat_second

            # --- Second innings (chasing) ---
            target = inn1_total + 1
            inn2_deliveries, inn2_total, inn2_wickets = simulate_innings(
                squad2, squad1, rng, target=target
            )
            for d in inn2_deliveries:
                d['match_id'] = match_id
                d['inning'] = 2
                d['batting_team'] = bat_second
                d['bowling_team'] = bat_first

            all_deliveries.extend(inn1_deliveries)
            all_deliveries.extend(inn2_deliveries)

            # Determine result
            dl_applied = 0
            if inn2_total >= target:
                winner = bat_second
                win_by_wickets = 10 - inn2_wickets
                if win_by_wickets <= 0:
                    win_by_wickets = 1
                win_by_runs = 0
                result = 'normal'
            else:
                winner = bat_first
                win_by_runs = inn1_total - inn2_total
                win_by_wickets = 0
                result = 'normal'

            # Player of match — pick a top scorer or bowler
            # Simple heuristic: pick a random player from the winning squad
            winning_squad = squad1 if winner == bat_first else squad2
            # Prefer star players
            stars_in_winning = [p for p in winning_squad if p in STAR_BATSMEN]
            if stars_in_winning and rng.random() < 0.6:
                pom = rng.choice(stars_in_winning)
            else:
                pom = rng.choice(winning_squad[:7])

            match_row = {
                'id': match_id,
                'season': season,
                'city': city,
                'date': match_date.strftime('%Y-%m-%d'),
                'team1': team1,
                'team2': team2,
                'toss_winner': str(toss_winner),
                'toss_decision': str(toss_decision),
                'result': result,
                'dl_applied': dl_applied,
                'winner': winner,
                'win_by_runs': win_by_runs,
                'win_by_wickets': win_by_wickets,
                'player_of_match': str(pom),
                'venue': venue,
                'umpire1': str(ump1),
                'umpire2': str(ump2),
            }
            all_matches.append(match_row)

        print(f"done ({match_id} total)")

    # --- Build DataFrames ---
    print(f"\n  Building DataFrames ...")
    matches_df = pd.DataFrame(all_matches)

    deliveries_df = pd.DataFrame(all_deliveries)

    # Ensure correct column order for matches
    match_cols = [
        'id', 'season', 'city', 'date', 'team1', 'team2',
        'toss_winner', 'toss_decision', 'result', 'dl_applied',
        'winner', 'win_by_runs', 'win_by_wickets', 'player_of_match',
        'venue', 'umpire1', 'umpire2',
    ]
    matches_df = matches_df[match_cols]

    # Ensure correct column order for deliveries
    delivery_cols = [
        'match_id', 'inning', 'batting_team', 'bowling_team', 'over', 'ball',
        'batsman', 'non_striker', 'bowler', 'is_super_over',
        'wide_runs', 'bye_runs', 'legbye_runs', 'noball_runs', 'penalty_runs',
        'batsman_runs', 'extra_runs', 'total_runs',
        'player_dismissed', 'dismissal_kind', 'fielder',
    ]
    deliveries_df = deliveries_df[delivery_cols]

    # --- Save CSVs ---
    matches_path = os.path.join(DATA_DIR, "matches.csv")
    deliveries_path = os.path.join(DATA_DIR, "deliveries.csv")

    matches_df.to_csv(matches_path, index=False)
    deliveries_df.to_csv(deliveries_path, index=False)

    # --- Summary ---
    print(f"\n{'=' * 60}")
    print(f"  Generation Complete!")
    print(f"{'=' * 60}")
    print(f"  Matches:    {len(matches_df):>8,} rows  -> {matches_path}")
    print(f"  Deliveries: {len(deliveries_df):>8,} rows  -> {deliveries_path}")
    print(f"  Seasons:    {matches_df['season'].nunique()}")
    print(f"  Teams:      {pd.concat([matches_df['team1'], matches_df['team2']]).nunique()}")
    print(f"  Batsmen:    {deliveries_df['batsman'].nunique()}")
    print(f"  Bowlers:    {deliveries_df['bowler'].nunique()}")
    print(f"  Venues:     {matches_df['venue'].nunique()}")
    print(f"  Avg runs/innings: {deliveries_df.groupby(['match_id', 'inning'])['total_runs'].sum().mean():.1f}")
    print(f"{'=' * 60}")

    return matches_df, deliveries_df


if __name__ == '__main__':
    import time
    t0 = time.time()
    generate_all()
    elapsed = time.time() - t0
    print(f"\n  Elapsed time: {elapsed:.1f}s")
