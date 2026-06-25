# IPL Analytics Platform

A mathematically robust, production-grade analytics platform for exploring Indian Premier League cricket statistics.

## Features
- **Centralized Aggregation Engine**: All metrics derive from a single unified Python backend layer, eliminating inconsistencies.
- **Interactive Dashboards**: Powered by React and Recharts.
- **Deep Integrations**: Comprehensive player tracking, venue score distributions, and orange/purple cap timelines.

## Tech Stack
- Frontend: React 18, Vite, Tailwind CSS, TypeScript
- Backend: Flask, Python 3.14, SQLAlchemy
- DB: SQLite

## Quick Start
**Backend**
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python run.py
```

**Frontend**
```bash
cd frontend
npm install
npm run dev
```

For complete system architecture and guides, please view the `/docs/INDEX.md` directory!
