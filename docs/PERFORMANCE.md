# Performance Optimization

The processing of highly dense ball-by-ball sports datasets (often exceeding 150,000 discrete records) necessitates strict performance tuning.

## 1. Backend Optimization
The platform leverages **SQLAlchemy** to construct optimal query syntax.

### Delegation of Aggregation
The single biggest performance enhancement within the platform was removing mathematical iteration from Python application memory. Instead of fetching all 150,000 rows into a Python List and executing `for` loops to calculate averages, the application delegates aggregation using `db.session.query(func.avg(...), func.sum(...))`. 

This drops API latency from ~3.5 seconds to `< 400 milliseconds`.

## 2. Frontend Optimization

### Cumulative Layout Shift (CLS) Mitigation
When data visualizations are rendering, the viewport often jumps drastically. The platform uses `<LoadingSkeleton />` wrappers to pre-allocate exact DOM widths and heights prior to the HTTP resolution.

### Code Chunking
By relying on **Vite** rather than legacy Webpack setups, the production build inherently executes automated code-splitting. Heavy third-party libraries (like Recharts and Framer Motion) are abstracted into parallel chunks, dramatically reducing the Time-To-Interactive (TTI) for initial loads.
