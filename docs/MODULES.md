# Module Documentation

The backend application is divided logically using Flask Blueprints. This prevents monolithic routing files and enforces domains of responsibility.

## 1. Analytics Core (`services/analytics.py`)
- **Purpose**: Acts as the ultimate mathematical authority for the application.
- **Responsibilities**: Executing complex `SQLAlchemy` aggregations, managing division-by-zero traps, sorting phase runs, and calculating predictive win margins.
- **Dependencies**: Depends heavily on the `app.models.Match` and `Delivery` objects.
- **Input/Output**: Accepts string filters (e.g., venue names) and returns heavily nested Python dictionaries formatted for direct JSON serialization.

## 2. Venues Module (`routes/venues.py`)
- **Purpose**: Exposes endpoint URLs to serve stadium analytics.
- **Workflow**: Intercepts the HTTP request, strips query parameters, and immediately invokes functions residing in `services/analytics.py`. It deliberately does *not* execute internal math.

## 3. Trends Module (`routes/trends.py`)
- **Purpose**: Analyzes year-over-year tournament progression.
- **Responsibilities**: Calculating the chronological champion (identifying the final match of the season via Date) and sorting aggregated Player metrics for cap leaderboards.

## 4. Players & Teams Modules (`routes/players.py`, `routes/teams.py`)
- **Purpose**: Granular analysis of individual entities.
- **Responsibilities**: Tracking career lifetimes, returning lists of historical fixtures, and facilitating side-by-side comparative endpoints (`/api/players/compare?player1=X&player2=Y`).

## 5. Prediction Module (`routes/predict.py`)
- **Purpose**: Anticipates match outcomes based on historical constraints.
- **Dependencies**: Consumes input payloads containing Venue, Team 1, Team 2, and Toss specifications, executing historical queries to output probabilistic vectors.
