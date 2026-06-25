# System Limitations

While the IPL Analytics Platform provides deep statistical analysis, it operates under several documented limitations.

## 1. Static Datasets
The SQLite database underpinning the platform is populated by static `.csv` distributions (standardized Kaggle datasets). As a result:
- The platform does not natively hook into live-match API feeds.
- Mid-season data requires the server administrator to manually execute `seed.py` with updated CSV files to refresh the internal models.

## 2. Unmeasured Factors
The current database schemas (`Match` and `Delivery`) lack dimensional modeling for several nuanced cricket variables:
- **Captaincy**: The datasets do not associate captains with teams on a match-by-match basis, preventing the platform from calculating "Most Successful Captains" organically.
- **Weather / Pitch Degradation**: Win prediction algorithms are strictly heuristic (relying on historical toss and location data). They do not factor in dynamic external anomalies like DLS (Duckworth-Lewis-Stern) weather constraints or pitch moisture.

## 3. Database Concurrency
SQLite is exceptional for local file-based data reading, but its write-locking mechanism severely restricts concurrent data mutations. If the system is modified to allow users to update data simultaneously in production, SQLite will encounter database lockouts.
