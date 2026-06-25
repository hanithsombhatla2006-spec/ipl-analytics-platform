# Project Overview

## Project Name
IPL Analytics Platform

## Purpose
To provide a comprehensive, interactive, and mathematically accurate web-based dashboard for exploring, analyzing, and visualizing historical Indian Premier League (IPL) cricket match and ball-by-ball data.

## Problem Statement
Cricket enthusiasts, analysts, and team managers often lack a centralized, open-source platform to deeply analyze ball-by-ball data without relying on paid or closed-ecosystem sports analytics software. Standard data platforms often suffer from data inconsistencies, fragmented logic between pages, and lack of responsive, modern UI/UX for complex metrics like venue win margins and phase-by-phase scoring.

## Solution Overview
The IPL Analytics Platform solves this by leveraging a robust React frontend and a Python (Flask) backend powered by a centralized SQLAlchemy analytics service. It aggregates over 15+ years of ball-by-ball IPL data directly from SQLite, ensuring that every overview, leaderboard, and detail page is intrinsically linked to the same mathematical formulas, preventing discrepancies.

## Major Features
- **Dashboard Summary**: High-level tournament KPIs (Total Matches, Runs, Wickets, Toss Impacts).
- **Player Analytics**: Career statistics, consistency tracking, season-by-season breakdowns, and head-to-head comparisons.
- **Team Analytics**: Performance tracking, win percentages, head-to-head comparisons, and historical team strength.
- **Venue Analytics**: Pitch behavior analysis, score distributions, toss impacts, and recent form timelines.
- **Tournament Trends**: Orange/Purple cap timelines, highest partnerships, and season-wise aggregations.
- **Leaderboards**: Top performers across all seasons ranked dynamically.
- **Match Predictions**: A predictive model engine analyzing historical venue/team constraints to output probabilities.

## Key Functionalities
- **Centralized Analytics Engine**: All mathematical operations (averages, win percents) are executed in a single backend layer and safely passed to the frontend.
- **Dynamic Cross-Filtering**: Data respects global query parameters (season, team, player).
- **Graceful Error Handling**: `NaN` and `Infinity` mathematical errors are caught by the backend and passed as `null`, rendering safely as "N/A" on the UI.
- **Data Visualizations**: Recharts-powered interactive pie, bar, line, and radar charts.

## Target Users
- Cricket Fans & Enthusiasts
- Data Scientists & Sports Analysts
- Fantasy Cricket Players
- IPL Team Managements

## Technology Stack
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Recharts, Framer Motion
- **Backend**: Python 3.14, Flask, SQLAlchemy
- **Database**: SQLite
- **Tools**: Node.js, npm, pip

## Design Goals
1. **Absolute Data Integrity**: Overview pages and detail pages must output identical values.
2. **Performance**: Aggregations must be optimized through smart `GROUP BY` SQL statements rather than expensive Python loops.
3. **Responsiveness**: The UI must stretch fluidly across devices without awkward whitespace.
4. **Resilience**: The application must not crash upon encountering missing data or zero-division events.

## Future Scope
- Live data ingestion from live match APIs.
- Advanced machine learning models for match predictions (moving beyond heuristics).
- User authentication and personalized fantasy team tracking.
- Ball-pitch mapping and wagon wheel visualizations.

## Assumptions
- The underlying SQLite database has been seeded with standard Kaggle-style IPL datasets (`matches.csv` and `deliveries.csv`).
- Deliveries are tracked thoroughly (no missing balls in an inning).
- Only normal matches are factored into win percentages (ties and no-results are segregated).

## Limitations
- Datasets are static up to the point of generation/seeding.
- The prediction model uses historical heuristics rather than a deep learning neural net.
- Captaincy data is currently absent from the underlying schema, preventing captain-specific analytics.
