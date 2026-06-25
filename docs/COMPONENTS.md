# Frontend Component Documentation

All React components reside in `src/components/` and `src/pages/`.

## 1. `VenueAnalytics.tsx` (Page)
- **Purpose**: Renders the Venue Overview listing and the drill-down Venue Detail view.
- **State**:
  - `selectedVenue`: Stores the string name of the currently active venue (or `null` if in overview).
- **Hooks Used**: `useState`, `useEffect`.
- **Rendering Logic**: Uses ternary operators to swap between `table` view and `detail` charts based on `selectedVenue`. Handles null values outputted from the backend securely via `?? 'N/A'`.

## 2. `TournamentTrends.tsx` (Page)
- **Purpose**: Renders the timeline of season-over-season trends.
- **Dependencies**: Uses `Recharts` for LineCharts tracking runs/wickets per season.

## 3. `ChartCard.tsx` (Reusable Component)
- **Purpose**: A structural container providing a standardized UI box with a title, an optional Lucide icon, loading states, and content wrapping.
- **Props**: `title` (string), `icon` (React Node), `loading` (boolean), `children` (React Node).

## 4. `LoadingSkeleton.tsx` (Reusable Component)
- **Purpose**: Prevents layout shifts by rendering pulsing gray boxes before API data resolves.
