# Testing Documentation

The IPL Analytics Platform relies on automated validation scripts to enforce mathematical parity, particularly surrounding complex datasets where aggregation logic could splinter.

## 1. Parity Testing Strategy
The most critical test in the application is the validation that macro-level overviews mathematically align with micro-level deep dives.

### `test_venues.py`
Located within the `backend` directory, this custom validation script programmatically intercepts both API routing streams:
1. It queries the massive `GET /api/venues` endpoint.
2. It sequentially queries the isolated `GET /api/venues/<name>/stats` endpoint for every single stadium.
3. It executes a strict assertion check across all KPIs (Matches, Averages, Run Rates, Boundary Frequencies).

**Execution:**
```bash
cd backend
python test_venues.py
```

## 2. Frontend Compilation Tests
Before any release is cut to GitHub, the React frontend is validated via the strict TypeScript compiler (`tsc`).

```bash
cd frontend
npm run build
```
If the TypeScript interfaces defining the API schema (`src/lib/api.ts`) fall out of sync with the JSON payload emitted by the Flask backend, `tsc` will purposefully fail the build, preventing anomalous components from rendering.

## 3. Known Edge Cases
- **Missing Delivery Data**: If a historically ancient match exists in the `Match` table but lacks rows in the `Delivery` table, player aggregations will intentionally omit that fixture rather than throwing calculation errors.
