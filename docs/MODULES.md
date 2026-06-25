# Module Documentation

The backend is composed of several independent Flask Blueprint modules, routed via `app/routes/`.

## 1. Analytics Service (`services/analytics.py`)
- **Purpose**: Core mathematical engine of the platform.
- **Responsibilities**: Aggregating venue stats, calculating win margins, phase runs, player consistency, and extracting centralized data.
- **Dependencies**: SQLAlchemy, `app.models`, `app.utils`.
- **Public Functions**:
  - `get_venue_analytics(name, filters)`: Returns comprehensive statistics for a specific venue.
  - `get_all_venue_analytics(filters)`: Executes a broad aggregate for overview tables.

## 2. Venues Module (`routes/venues.py`)
- **Purpose**: Exposing venue data to the client.
- **Interaction**: Defers almost entirely to `services/analytics.py` to ensure consistency.

## 3. Trends Module (`routes/trends.py`)
- **Purpose**: Exposing tournament-level chronological tracking.
- **Responsibilities**: Identifying season winners via chronological timestamps (`Match.date`), sorting Orange and Purple caps mathematically.

## 4. Players Module (`routes/players.py`)
- **Purpose**: Player search and performance rendering.
- **Responsibilities**: Career totals, season-by-season breakdown, and dynamic leaderboard generation based on optional filters.

## 5. Predict Module (`routes/predict.py`)
- **Purpose**: Algorithmic match prediction.
- **Dependencies**: Requires `team1`, `team2`, `venue`, `toss_winner`, `toss_decision`.
