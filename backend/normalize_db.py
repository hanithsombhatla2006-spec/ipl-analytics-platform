import os
from sqlalchemy import create_engine, text

# Mapping of historical franchises and aliases to Canonical Franchise Names
TEAM_MAPPINGS = {
    'Royal Challengers Bangalore': 'Royal Challengers Bengaluru',
    'RCB': 'Royal Challengers Bengaluru',
    
    'Delhi Daredevils': 'Delhi Capitals',
    'DC': 'Delhi Capitals',
    
    'Kings XI Punjab': 'Punjab Kings',
    'PBKS': 'Punjab Kings',
    
    'Deccan Chargers': 'Sunrisers Hyderabad',
    'SRH': 'Sunrisers Hyderabad',
    
    'CSK': 'Chennai Super Kings',
    'MI': 'Mumbai Indians',
    'KKR': 'Kolkata Knight Riders',
    'RR': 'Rajasthan Royals',
    'GT': 'Gujarat Titans',
    'LSG': 'Lucknow Super Giants',
    
    'GL': 'Gujarat Lions',
    'RPS': 'Rising Pune Supergiant',
    'Rising Pune Supergiants': 'Rising Pune Supergiant',
    'KTK': 'Kochi Tuskers Kerala',
    'PWI': 'Pune Warriors India'
}

def normalize_db():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    db_path = os.path.join(base_dir, 'ipl_analytics.db')
    
    if not os.path.exists(db_path):
        print(f"Error: Database not found at {db_path}")
        return
        
    engine = create_engine(f"sqlite:///{db_path}")
    
    with engine.begin() as conn:
        for old_name, new_name in TEAM_MAPPINGS.items():
            if old_name == new_name:
                continue
                
            print(f"Normalizing '{old_name}' -> '{new_name}'")
            
            # Update Matches Table
            conn.execute(text("UPDATE matches SET team1 = :new WHERE team1 = :old"), {"new": new_name, "old": old_name})
            conn.execute(text("UPDATE matches SET team2 = :new WHERE team2 = :old"), {"new": new_name, "old": old_name})
            conn.execute(text("UPDATE matches SET toss_winner = :new WHERE toss_winner = :old"), {"new": new_name, "old": old_name})
            conn.execute(text("UPDATE matches SET winner = :new WHERE winner = :old"), {"new": new_name, "old": old_name})
            
            # Update Deliveries Table
            conn.execute(text("UPDATE deliveries SET batting_team = :new WHERE batting_team = :old"), {"new": new_name, "old": old_name})
            conn.execute(text("UPDATE deliveries SET bowling_team = :new WHERE bowling_team = :old"), {"new": new_name, "old": old_name})
            
    print("Database normalization complete.")

if __name__ == '__main__':
    normalize_db()
