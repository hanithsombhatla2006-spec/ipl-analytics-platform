# Database Architecture

The system utilizes a relational database structure initialized using **SQLAlchemy**. During local development, it is bound to SQLite (`ipl_analytics.db`), but the ORM abstraction allows seamless migration to PostgreSQL or MySQL.

## Entity-Relationship Diagram

```mermaid
erDiagram
    MATCH ||--o{ DELIVERY : "1-to-Many"
    MATCH {
        int id PK
        int season
        string city
        date date
        string team1
        string team2
        string toss_winner
        string toss_decision
        string result
        int dl_applied
        string winner
        int win_by_runs
        int win_by_wickets
        string player_of_match
        string venue
        string umpire1
        string umpire2
    }
    DELIVERY {
        int id PK
        int match_id FK
        int inning
        string batting_team
        string bowling_team
        int over
        int ball
        string batsman
        string non_striker
        string bowler
        int is_super_over
        int wide_runs
        int bye_runs
        int legbye_runs
        int noball_runs
        int penalty_runs
        int batsman_runs
        int extra_runs
        int total_runs
        string player_dismissed
        string dismissal_kind
        string fielder
    }
```

## Tables & Relationships

### `Match` Table
The primary aggregate record for an entire game. 
- **Keys**: `id` acts as the Primary Key.
- **Constraints**: Enforces `season` and chronological `date` boundaries which are strictly utilized to define tournament caps and ultimate winners.
- **Notable Columns**: `win_by_runs` and `win_by_wickets` are heavily utilized by the backend to calculate the Win Margin Distribution pie charts.

### `Delivery` Table
A highly granular, ball-by-ball ledger. A single `Match` ID will typically map to ~240 unique `Delivery` records.
- **Keys**: `id` (PK), `match_id` (FK bounding the record to the `Match` table).
- **Notable Columns**: `batsman_runs` exclusively tracks off-the-bat scores (for Orange Caps), whereas `total_runs` tracks team aggregates including wides/noballs.

## Data Processing
The database is intentionally denormalized slightly (e.g., repeating strings for `team1` rather than linking to a dedicated `Team` dimension table). This directly matches the format of prevalent sports datasets (like Kaggle) allowing the `seed.py` ingestion script to load 150,000+ rows into SQLite via Pandas in seconds.
