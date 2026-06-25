# System Architecture

## High Level Architecture
The IPL Analytics Platform follows a classic Client-Server (2-Tier/3-Tier depending on deployment) RESTful architecture. The frontend is a Single Page Application (SPA) built in React, which communicates asynchronously via HTTP/JSON to a Python Flask API layer. The API layer interfaces with a relational database via an ORM.

## Layered Architecture
1. **Presentation Layer (Frontend)**: React, Recharts, Tailwind.
2. **Controller/Routing Layer (Backend)**: Flask Blueprints (`app/routes/`).
3. **Service/Analytics Layer (Backend)**: Centralized logic (`app/services/analytics.py`).
4. **Data Access Layer (Backend)**: SQLAlchemy ORM models (`app/models.py`).
5. **Data Layer**: SQLite Database.

## Frontend Architecture
- **Pages**: Top-level components mapped to routes (`Dashboard.tsx`, `VenueAnalytics.tsx`).
- **Components**: Reusable UI elements (`ChartCard`, `KPICard`, `LoadingSkeleton`).
- **API Lib**: Centralized fetch wrapper (`src/lib/api.ts`) defining TS Interfaces mapping directly to Backend JSON schemas.

## Backend Architecture
- **Blueprints**: The application uses Flask Blueprints to logically separate domains (players, teams, venues, trends).
- **Service Pattern**: To prevent code duplication and ensure mathematical consistency, heavy aggregations are abstracted into `app/services/analytics.py`.

## Data Processing Pipeline
1. Raw CSVs are parsed by `seed.py` using Pandas.
2. Data is normalized and ingested into the SQLite Database.
3. The API requests trigger SQLAlchemy `GROUP BY` and `SUM` queries on the database.
4. The Service Layer formats the query results, catching zero-division and missing data.
5. JSON is emitted to the Client.

## Request Lifecycle
1. User clicks "Venue Analytics".
2. React Router mounts the component and fires a `useEffect` calling `api.venues.getVenues()`.
3. The HTTP GET request hits Flask `/api/venues`.
4. The Blueprint invokes `get_all_venue_analytics()`.
5. SQLAlchemy queries the Database, returning match counts and averages.
6. Flask serializes the dict to JSON and returns a `200 OK`.
7. React updates state and re-renders the Table/Charts.

## Error Handling
- **Backend**: `try/except` blocks wrap every API endpoint. Database errors trigger a `500 Internal Server Error`. Impossible math operations assign `None` instead of throwing exceptions.
- **Frontend**: The API wrapper intercepts non-2xx responses and throws errors. Components use optional chaining (`?.`) and nullish coalescing (`?? 'N/A'`) to safely render missing data points.

## Dependency Graph
```mermaid
graph TD
    UI[React Components] --> API[api.ts Wrapper]
    API --> Flask[Flask Router]
    Flask --> Analytics[Analytics Service]
    Analytics --> ORM[SQLAlchemy Models]
    ORM --> DB[(SQLite DB)]
```

## Scalability Considerations
- **Database**: SQLite is highly performant for reads on a dataset of 100,000 rows, but lacks concurrency for high writes. The SQLAlchemy implementation allows swapping the URI to PostgreSQL seamlessly.
- **Frontend**: Vite ensures highly optimized, chunk-split bundles for rapid delivery over CDNs.
