# Performance Documentation

## Rendering Strategy
- React hooks (`useState`, `useEffect`) manage API resolutions locally to the component.
- **Pagination**: Large tables (if scaled further) require pagination. The current dataset fits within rapid browser memory bounds.
- **Memoization**: Can be introduced to Recharts wrappers if dataset size crosses 5,000 matches.

## Database Optimization
- **Aggregation Limits**: The most critical performance decision was abstracting heavy math loops from Python into standard SQL `GROUP BY` aggregates.
- **Indexes**: SQLite operates smoothly on PKs, but adding B-Tree indexes on `match_id` in the `deliveries` table drastically speeds up queries for Venue Analytics.

## Code Splitting
- Built atop Vite, the frontend natively employs chunking. As the project grows, `React.lazy()` should be introduced for independent charting libraries.
