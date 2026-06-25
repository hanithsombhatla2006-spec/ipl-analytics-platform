# Dependency Analysis

## Frontend (`package.json`)
- **react / react-dom (v18)**: Core framework. *Necessary*.
- **react-router-dom**: Standard SPA routing. *Necessary*.
- **recharts**: Composable charting. Selected over Chart.js for seamless React integration. *Necessary*.
- **framer-motion**: Animation orchestrator. 
- **lucide-react**: Clean, consistent SVG icons.
- **tailwindcss**: Utility styling framework.

## Backend (`requirements.txt`)
- **Flask**: API Server. *Necessary*.
- **Flask-SQLAlchemy**: Pythonic abstraction of SQL querying. Crucial for dynamic cross-filtering queries without massive string interpolation risks.
- **Flask-CORS**: Required for React SPA communication over distinct ports (5173 -> 5000).
- **Pandas**: Used exclusively within `seed.py` for rapid chunked ingestion of large CSV matrices. 
