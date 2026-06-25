# Database Documentation

## Database Type
Relational Database (SQLite local development, ready for PostgreSQL).

## Schema Diagram
```mermaid
erDiagram
    MATCH ||--o{ DELIVERY : contains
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

## Table Descriptions

### `Match`
Contains metadata for every IPL match played.
- **id**: Primary Key.
- **season**: The year the tournament took place.
- **win_by_runs / win_by_wickets**: Denotes the margin of victory. Used extensively in venue and team analytics.

### `Delivery`
Contains ball-by-ball granular data.
- **match_id**: Foreign Key linking to `Match`.
- **batsman_runs**: Runs scored off the bat. Used for Orange Cap.
- **total_runs**: Batsman runs + extras. Used for team totals.
- **player_dismissed**: Used for computing bowler wickets (excluding run outs).

## Indexes
- Implicit indexes on Primary Keys.
- Frequent query filtering relies heavily on `match_id` in the `Delivery` table, making it a prime candidate for an explicit B-Tree index in production setups.
