# Authentication & Authorization

> [!NOTE]
> The current iteration of the IPL Analytics Platform is explicitly designed as a **publicly accessible analytical hub** (similar to open-access sports encyclopedias).

## Current State
- **No Active Authentication**: The platform currently does not require users to log in. All endpoints (`/api/*`) are public and handle read-only (`GET`) requests.
- **No State Mutations**: Outside of the internal `seed.py` data-loading mechanisms, the application does not allow UI-driven database `INSERT`, `UPDATE`, or `DELETE` requests.

## Architecture for Future Implementation
When the platform transitions to supporting user-specific profiles (e.g., custom Fantasy Team tracking, bookmarking favorite stadiums), the following framework will be invoked:

1. **JWT (JSON Web Tokens)**:
   - Flask will be outfitted with `Flask-JWT-Extended`.
   - The React frontend will intercept tokens upon successful login and append them to the `Authorization: Bearer <token>` HTTP header via the centralized `src/lib/api.ts` wrapper.
   
2. **Role-Based Access Control (RBAC)**:
   - Normal Users: Read-only analytics access + personal bookmarks.
   - Admins: Granted access to `/api/upload` routing, allowing for automated ingestion of live match CSVs without server-level command-line access.
