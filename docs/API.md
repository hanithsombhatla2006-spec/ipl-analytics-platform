# API Documentation

The REST API serves all analytical data. Prefix: `/api`

## Dashboard Routes
### `GET /dashboard/summary`
- **Description**: Returns top-level KPIs.
- **Response**: `{ total_matches, total_runs, total_wickets, highest_score }`

## Venue Routes
### `GET /venues`
- **Description**: Returns a centralized aggregation of all venues.
- **Query Params**: `season`, `team`, `player`
- **Response**: 
```json
[
  {
    "name": "Arun Jaitley Stadium",
    "matches": 119,
    "avg_first_innings_score": 217,
    "bat_first_win_pct": 42.0,
    ...
  }
]
```

### `GET /venues/<name>/stats`
- **Description**: Returns the exact same dictionary schema as the base `/venues` endpoint, restricted to one venue. Includes extra arrays like `win_margin_dist` and `recent_form`.

## Trends Routes
### `GET /trends/winners`
- **Description**: Returns the winning team per season based on chronological final match.
- **Response**: `[{ season: 2023, winner: "Chennai Super Kings" }]`

### `GET /trends/caps`
- **Description**: Returns Orange and Purple cap winners alongside their specific metrics.
- **Response**: 
```json
[
  {
    "season": 2023,
    "orange_cap": { "player": "Shubman Gill", "runs": 890 },
    "purple_cap": { "player": "Mohammed Shami", "wickets": 28 }
  }
]
```

## Team Routes
### `GET /teams/<name>/stats`
- **Description**: Aggregates wins, losses, win percentage, and highest scores for a specific franchise.

## Error Handling
Standard HTTP Status codes are implemented:
- `200 OK`: Success.
- `400 Bad Request`: Invalid parameters.
- `500 Internal Server Error`: Thrown if SQLAlchemy encounters an exception.
