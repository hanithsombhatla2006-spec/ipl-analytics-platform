# Business Logic Documentation

## Analytics & Aggregations
The platform enforces a strict separation of concerns where **all mathematical computation occurs on the backend**. 

### 1. Eliminating Division-by-Zero
- **Logic**: Averages (like Average First Innings) are computed by `SUM(runs) // COUNT(matches)`. If `COUNT == 0`, Python natively throws `ZeroDivisionError`. The business logic catches this and intercepts with explicit `if count == 0: return None`.

### 2. Cap Rankings (Orange / Purple)
- **Algorithm**:
  - Group all deliveries by `season` and `batsman`/`bowler`.
  - Calculate `SUM(batsman_runs)`.
  - Apply `ORDER BY sum DESC`.
  - Slice the `LIMIT 1` for each season to ascertain the definitive winner.
- **Validation**: Bowlers are not credited with wickets derived from "run outs".

### 3. Match Winner chronological sorting
- **Logic**: Datasets often contain out-of-order IDs due to ingest inconsistencies. The business logic determines the final match of a tournament strictly by querying `MAX(Match.date)` clustered by `Match.season`.
