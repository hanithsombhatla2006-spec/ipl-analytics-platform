# Component Documentation

The React frontend utilizes a modular component architecture, ensuring strict reusability and separating UI layout from API fetch logic.

## 1. Page Components

### `VenueAnalytics.tsx`
- **Purpose**: A dual-state Page Component. By default, it renders the macro-level Stadium Overview table. Upon clicking a row, it toggles into the Venue Details dashboard.
- **Hooks Used**: `useState` (for selected venue), `useEffect` (for triggering the HTTP fetch).
- **Rendering Logic**: Uses the TS optional-chaining operator extensively to securely render numeric strings without crashing upon `null` API responses.
- **Dependencies**: React Router, Recharts.

### `TournamentTrends.tsx`
- **Purpose**: Displays the high-level progression of the IPL across its 15-year history.
- **Rendering Logic**: Intercepts the Cap Arrays (Orange/Purple) and maps them onto LineCharts.

## 2. Reusable Layout Components

### `ChartCard.tsx`
- **Purpose**: A foundational wrapper component used to standardize the appearance of all analytical charts across the platform.
- **Props**:
  - `title`: The string header.
  - `icon`: An optional Lucide-React SVG node.
  - `loading`: A boolean flag that intercepts the `children` prop with a skeleton loader.
- **Children**: Accepts any Recharts primitive or standard HTML node.

### `LoadingSkeleton.tsx`
- **Purpose**: Renders pulsing gray flex-boxes replicating the structure of the incoming data grid, drastically reducing Cumulative Layout Shift (CLS) scores during slow network thresholds.

## 3. UI Primitives
Standard buttons, dropdowns, and text inputs utilize `clsx` and `tailwind-merge` to resolve overlapping styling directives programmatically.
