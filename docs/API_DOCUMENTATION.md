# API Documentation

The backend exposes a RESTful API on port `5000` under the `/api` prefix.

## 1. Dashboard Routes

### `GET /api/dashboard/summary`
Retrieves top-level KPIs.
- **Parameters**: `season` (optional int)
- **Response**: `200 OK`
```json
{
  "total_matches": 1024,
  "total_runs": 321854,
  "total_wickets": 12056,
  "highest_score": 277
}
```

## 2. Venue Routes

### `GET /api/venues`
Returns an aggregated overview of every venue stored in the system.
- **Parameters**: None
- **Response**: `200 OK`
```json
[
  {
    "name": "Wankhede Stadium",
    "city": "Mumbai",
    "matches": 109,
    "avg_first_innings_score": 169,
    "bat_first_win_pct": 48.0,
    ...
  }
]
```

### `GET /api/venues/<name>/stats`
Returns the deep-dive statistics for a specific venue, inheriting the exact schema from the base venues array, but expanding upon it with charting data.
- **Parameters**: `<name>` (string path parameter)
- **Response**: `200 OK`
```json
{
  "name": "Wankhede Stadium",
  "matches": 109,
  "win_margin_dist": [
    { "name": "By Runs", "value": 52 },
    { "name": "By Wickets", "value": 56 }
  ],
  "phase_runs": [
    { "phase": "Powerplay (1-6)", "avg_runs": 45.2 },
    { "phase": "Middle Overs (7-15)", "avg_runs": 72.8 },
    { "phase": "Death Overs (16-20)", "avg_runs": 51.5 }
  ],
  "recent_form": [...]
}
```

## 3. Trend Routes

### `GET /api/trends/winners`
Returns the chronological champion of every season based strictly on `Match.date DESC`.
- **Response**: `200 OK`
```json
[
  {
    "season": 2023,
    "winner": "Chennai Super Kings"
  }
]
```

### `GET /api/trends/caps`
Returns the aggregate leaderboard for Orange (Runs) and Purple (Wickets) caps.
- **Response**: `200 OK`
```json
[
  {
    "season": 2023,
    "orange_cap": { "player": "Shubman Gill", "runs": 890 },
    "purple_cap": { "player": "Mohammed Shami", "wickets": 28 }
  }
]
```

## Error Handling
If an impossible mathematical calculation is requested, the API suppresses the Python Exception and returns explicit JSON `null`.
- `404 Not Found`: Triggered if a specific player or venue string is entirely unmatched.
- `500 Internal Server Error`: Thrown if a SQLAlchemy database session fails or drops.
