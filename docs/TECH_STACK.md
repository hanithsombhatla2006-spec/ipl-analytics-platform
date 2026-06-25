# Tech Stack

The IPL Analytics Platform relies on a modern, decoupled architecture.

## Frontend Framework
- **React 18**: Core UI library.
- **TypeScript**: Static typing for prop validation and API response mapping.
- **Vite**: Ultra-fast build tool and development server.

## Backend Framework
- **Flask**: Lightweight Python WSGI web application framework routing API requests.
- **Python 3.14**: Core programming language.

## Database & ORM
- **SQLite**: Local relational database storing `matches` and `deliveries`.
- **SQLAlchemy**: Python SQL toolkit and Object Relational Mapper utilized for all database querying and metric aggregations.

## Styling & Visualization
- **Tailwind CSS**: Utility-first CSS framework for rapid UI development and responsive design.
- **Lucide React**: Vector iconography.
- **Recharts**: Composable charting library built on React components (Line, Bar, Pie, Radar charts).
- **Framer Motion**: Production-ready animation library for React (page transitions, component mounting).

## External Dependencies (NPM)
- `react-router-dom`: Client-side routing.
- `clsx` & `tailwind-merge`: Class merging utilities for dynamic styling.

## External Dependencies (Python / PIP)
- `Flask-CORS`: Handling Cross-Origin Resource Sharing.
- `Pandas`: Utilized purely in data seeding scripts (`seed.py`) for CSV ingestion.

## Development & Build Tools
- **Node.js / npm**: Package management for the frontend.
- **venv**: Virtual environment management for Python dependencies.
- **TSC (TypeScript Compiler)**: Type checking during the build process.
