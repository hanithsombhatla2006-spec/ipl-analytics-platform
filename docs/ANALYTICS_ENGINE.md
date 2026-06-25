# Analytics Engine

The Analytics Engine is the mathematical foundation of the entire IPL Analytics platform, located completely inside the backend at `app/services/analytics.py`.

## Purpose
The primary purpose of the engine is to strictly decouple mathematical operations from API routing and frontend state logic. If the frontend attempts to compute averages locally from raw unpaginated match datasets, the browser will likely crash due to heap memory exhaustion. The Analytics Engine intercepts this responsibility.

## Pipeline Architecture

```mermaid
graph LR
    Req[Inbound Parameters] --> Val[Input Validation]
    Val --> ORM[SQLAlchemy Execution]
    ORM --> Math[Python Aggregation]
    Math --> Sanitize[NaN/Null Mapping]
    Sanitize --> Out[Formatted Dictionary]
```

## Core Engine Algorithms

### 1. The Parity Enforcer (`get_venue_analytics`)
To ensure that a stadium listing in the Overview Table is perfectly synchronized with the detailed single-venue view, the engine provides a modular function `get_venue_analytics`.
- The Overview router executes `[get_venue_analytics(v) for v in all_venues]`.
- The Detail router executes `get_venue_analytics(specific_venue)`.
- This simple architectural decision permanently eradicates "mismatched data" bugs.

### 2. Form & Recency Constraints
When calculating the "Recent Form" tables, the engine does not merely fetch all games. It executes a strictly ordered descending slice (`ORDER BY date DESC LIMIT 5`).

### 3. Margin Distributions
The engine actively categorizes victories into distinct buckets. It iterates over the target vector, summing the `win_by_runs` values independently of the `win_by_wickets` values, discarding draws or no-results from the final mathematical denominator.
