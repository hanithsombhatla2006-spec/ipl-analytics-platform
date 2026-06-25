# System Architecture

The IPL Analytics Platform employs a modern decoupled **Client-Server Architecture**.

## Architecture Overview Diagram

```mermaid
graph TD
    Client[React Frontend Application]
    API[Flask REST API]
    Service[Analytics Engine]
    ORM[SQLAlchemy]
    DB[(SQLite Database)]

    Client <-->|HTTP / JSON| API
    API <-->|Method Calls| Service
    Service <-->|Object Relational Mapping| ORM
    ORM <-->|SQL Queries| DB
```

## 1. Frontend Architecture
The presentation layer is built as a Single Page Application (SPA) using **React 18** and **Vite**.
- **State Management**: Handled locally via React Hooks (`useState`, `useEffect`).
- **Routing**: `react-router-dom` intercepts URL changes to seamlessly mount components without triggering browser reloads.
- **Data Fetching**: A centralized API wrapper (`src/lib/api.ts`) constructs HTTP `fetch` requests, injecting global filter parameters (Season, Team, Venue) where applicable.

## 2. Backend Architecture
The backend is a **Flask** application serving purely as a JSON API, organized using the **Blueprint** pattern.
- **Routing Layer**: Intercepts inbound HTTP requests and maps them to specific logic (e.g., `routes/venues.py`).
- **Service Layer**: The `app/services/analytics.py` file acts as the ultimate source of truth, performing data aggregation.
- **Data Access Layer**: `SQLAlchemy` translates Python objects into raw SQL statements.

## 3. Request Lifecycle
When a user requests Venue Analytics:
1. The React Component `VenueAnalytics.tsx` mounts.
2. An asynchronous call is dispatched to `/api/venues`.
3. The Flask Venue Blueprint receives the request and extracts query parameters.
4. The request is routed to `get_all_venue_analytics()` in the Service Layer.
5. SQLAlchemy executes a `GROUP BY` query across the `Match` table in the SQLite database.
6. The Service Layer parses the result, traps any zero-division errors, and formats a dictionary.
7. Flask serializes the dictionary to JSON and returns a `200 OK`.
8. React updates its state and mounts the UI.

## 4. Security Model
- **SQL Injection Prevention**: The system strictly avoids raw string execution. By leveraging SQLAlchemy's ORM, all dynamic parameters are safely sanitized before querying the database.
- **Cross-Site Scripting (XSS)**: React natively escapes interpolated variables in the DOM, mitigating malicious injection payloads.
