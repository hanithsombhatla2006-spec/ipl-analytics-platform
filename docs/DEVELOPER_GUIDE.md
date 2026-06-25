# Developer Guide

## Coding Standards
- **Frontend**: Strict TypeScript compliance. Components must reside in `/src/components` and Pages in `/src/pages`. Follow Tailwind utility-first styling.
- **Backend**: Flask blueprints must be registered inside `app/__init__.py`. All complex mathematical aggregation MUST occur in `app/services/analytics.py`—do not execute math directly in routing files.

## Adding APIs
1. Define the route in `app/routes/`.
2. Extract mathematical dependencies into `services/analytics.py`.
3. Map the JSON response exactly to a TypeScript Interface in `frontend/src/lib/api.ts`.
4. Wrap in `apiRequest()`.
