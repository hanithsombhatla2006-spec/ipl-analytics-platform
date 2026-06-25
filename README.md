# IPL Analytics Platform

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/React-18-blue)
![Python](https://img.shields.io/badge/Python-3.14-yellow)
![Flask](https://img.shields.io/badge/Flask-API-green)

A mathematically robust, production-grade analytics platform for exploring 15+ years of Indian Premier League (IPL) cricket statistics.

![Banner Placeholder](./assets/screenshots/banner_placeholder.png)

## 📌 Project Overview
The IPL Analytics Platform transforms hundreds of thousands of raw, static ball-by-ball delivery records into highly interactive, edge-to-edge analytical dashboards. By abstracting all complex mathematical logic into a centralized Python engine, the platform guarantees that every aggregate stat shown on the frontend is perfectly accurate and highly performant.

## ⚠️ Problem Statement
Standard open-source sports dashboards often suffer from mathematical discrepancies (e.g., Overview pages not matching Detail pages) and fatal application crashes when presented with edge cases (like zero-division errors for unplayed venues). Furthermore, querying 150,000 rows of unindexed CSV data usually destroys client-side browser performance.

## 🎯 Objectives
- **Absolute Parity**: Centralize mathematical operations on the backend to enforce data integrity.
- **High Performance**: Aggregate heavy queries at the database layer (SQLite/SQLAlchemy) to ensure sub-500ms REST API resolutions.
- **Resilient UI**: Catch mathematical impossibilities securely and render clean, responsive components utilizing React and Tailwind CSS.

## 🚀 Key Features
- **Centralized Aggregation Engine**: All metrics derive from a single unified Python backend layer.
- **Interactive Dashboards**: Powered by React and Recharts, offering pie charts for Win Margins and bar charts for Phase Runs.
- **Deep Integrations**: Comprehensive player tracking, venue score distributions, and dynamic Orange/Purple Cap timelines.
- **Match Predictor**: A heuristic predictive engine returning win probabilities based on historical venue and toss constraints.

## 🏗️ System Architecture
The application runs on a decoupled Client-Server architecture:
1. **Frontend**: A React 18 Single Page Application compiled by Vite.
2. **Backend**: A Flask REST API handling URL routing via Blueprints.
3. **Database**: SQLite accessed via SQLAlchemy ORM (swappable to PostgreSQL).

```mermaid
graph TD
    Client[React Frontend] <-->|HTTP JSON| API[Flask Backend]
    API <-->|SQLAlchemy| DB[(SQLite Database)]
```

## 🛠️ Technology Stack
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Recharts, Framer Motion
- **Backend**: Python 3.14, Flask, SQLAlchemy, Flask-CORS
- **Database**: SQLite

## 💻 Installation

### 1. Initialize the Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python seed.py # Seeds the massive SQLite DB
python run.py  # Boots server on localhost:5000
```

### 2. Initialize the Frontend
Open a new terminal.
```bash
cd frontend
npm install
npm run dev # Boots server on localhost:5173
```

## 📖 Usage
Open your browser to `http://localhost:5173`. Use the persistent left-hand sidebar to navigate between Tournament Trends, Venue Deep-Dives, and Player Career profiles.

## 📂 Folder Structure
```
/
├── backend/                  # Flask REST API Environment
│   ├── app/                  # Application Blueprints & Services
│   ├── data/                 # Raw CSV Storage
│   └── run.py                # Server Entrypoint
├── frontend/                 # React UI Environment
│   ├── src/                  # Components, Pages, and Hooks
│   └── package.json          # Node Dependencies
└── docs/                     # Extensive Documentation Portal
```

## 📚 Documentation
The `/docs` directory contains a massive, college-grade documentation suite covering every aspect of the platform.
👉 **[Click here to view the full Documentation Portal](./docs/INDEX.md)**

## 👥 Contributors
- [Hanith Sombhatla](https://github.com/hanithsombhatla2006-spec) - Lead Architect & Engineer

## 📄 License
This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
