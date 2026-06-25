# Key Features

## 1. Centralized Analytics Engine
The backbone of the platform is a unified mathematical engine. By abstracting operations into `app/services/analytics.py`, the platform guarantees that a team's win percentage on a Dashboard is perfectly identical to the percentage shown on their dedicated Details page.

## 2. Interactive Dashboards
The application utilizes **Recharts** to render dynamic data visualizations, including:
- **Win Margin Distributions**: Pie charts breaking down victories by Runs versus Wickets.
- **Phase Runs**: Bar charts detailing runs scored across the Powerplay, Middle Overs, and Death Overs.
- **Tournament Trends**: Line charts tracking the seasonal progression of runs and wickets across 15+ years.

## 3. Venue Deep-Dives
Users can inspect any stadium to view:
- Average First and Second Innings Scores.
- Boundary Frequencies.
- Toss-Win to Match-Win correlations.
- Recent match form tables.

## 4. Player & Team Analytics
- **Career & Season Tracking**: View a player's lifetime statistics, broken down year-by-year.
- **Head-to-Head Comparisons**: Select any two franchises to view their historical head-to-head records and parallel win percentages.

## 5. Machine Learning Integration (Predictive Model)
A heuristic prediction endpoint that accepts inputs (`team1`, `team2`, `venue`, `toss_winner`) and outputs a calculated probability of victory based on historical constraints and venue-specific advantages.
