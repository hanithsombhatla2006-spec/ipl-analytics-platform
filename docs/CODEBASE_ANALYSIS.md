# Codebase Analysis

## Code Quality
- **Strengths**: The separation of mathematical aggregations into `app/services/analytics.py` avoids repetitive code loops across Blueprints. Null/None values safely propagate to React interfaces preventing catastrophic runtime crashes. 
- **Weaknesses**: The SQLite database ingestion script (`generate_data.py`) takes significant time to mock datasets instead of relying purely on Kaggle CSV mounts.
- **Maintainability**: High. React components are split logically by functional routing.

## Folder Structure
```
/backend
  /app
    /routes       # Flask Blueprints
    /services     # Aggregation algorithms
    models.py     # SQLAlchemy schema definitions
  run.py          # Entrypoint

/frontend
  /src
    /components   # Reusable UI cards/skeletons
    /lib          # Centralized TS API wrapper
    /pages        # Core routing views
```

## Duplicate Logic / Dead Code
- Prior iterations of the Venue module contained duplicated math loops in `app/routes/venues.py`. This technical debt was actively eradicated during Phase 2 refactoring by centralizing via `get_venue_analytics()`. No major dead code remains.
