# Software Requirement Specification (SRS)

## 1. Introduction
### Purpose
This document specifies the software requirements for the IPL Analytics Platform, detailing the functional and non-functional specifications necessary to support the aggregation, visualization, and interaction of historical IPL cricket data.

### Scope
The system will parse large datasets containing IPL match and delivery statistics, exposing this data through a secure REST API, and rendering it dynamically on a React-based frontend dashboard. 

### Definitions
- **Ball-by-ball**: Granular data representing a single delivery in a cricket match.
- **Innings**: A phase of the game where one team bats and the other bowls.
- **Powerplay**: The first 6 overs of an IPL match innings.
- **Death Overs**: The final 5 overs (16-20) of an IPL match innings.

## 2. System Overview
The platform acts as a centralized data analytics hub. Data resides in an SQLite relational database. A Python Flask backend interfaces with this database using SQLAlchemy to compute complex metrics. The React frontend consumes these metrics and renders charts and tables.

## 3. Functional Requirements
- **FR1:** The system must display a high-level dashboard summarizing tournament statistics.
- **FR2:** The system must calculate and display Player Analytics (runs, wickets, strike rates, consistency).
- **FR3:** The system must calculate and display Team Analytics (win percentages, head-to-head stats).
- **FR4:** The system must compute Venue Analytics without UI-level mathematical manipulation (Overview and Details must match perfectly).
- **FR5:** The system must aggregate season-by-season Tournament Trends (Orange/Purple caps).
- **FR6:** The system must allow side-by-side comparison of two players or two teams.
- **FR7:** The system must include a heuristic-based Match Prediction engine.

## 4. Non-Functional Requirements
- **Performance:** Complex aggregations (like Venue Overview calculations across all venues) must resolve in < 500ms.
- **Scalability:** The architecture must support seamless replacement of SQLite with PostgreSQL for production scaling.
- **Usability:** The UI must be fully responsive, spanning 100% width on large screens to eliminate excessive whitespace.
- **Reliability:** Division-by-zero errors or missing records must be handled gracefully by the backend, returning `null` rather than crashing.

## 5. User Characteristics
- **Analysts:** Require deep, mathematically sound data exports and cross-references.
- **Fans:** Require visually engaging, easily digestible charts and graphs.

## 6. Constraints
- The platform relies entirely on the structural integrity of the seeded CSV files.
- The platform does not currently incorporate real-time match data.

## 7. Business Rules
- **Rule 1 (Data Integrity):** Every statistic shown anywhere in the application must originate from the centralized analytics service (`app/services/analytics.py`).
- **Rule 2 (No Placeholders):** If data is mathematically impossible to compute (e.g., Average of 0 matches), the system must output "N/A", never an arbitrary zero.
- **Rule 3 (Winner Accuracy):** Season winners must be determined by the chronological final match (`Match.date DESC`), not arbitrary IDs.

## 8. Assumptions
- The database contains a `Match` and `Delivery` table mapped perfectly to standard Kaggle distributions.

## 9. Acceptance Criteria
- Overview tables equal detail page values 100% of the time.
- No `NaN`, `Infinity`, or `undefined` elements render in the DOM.
- Orange and Purple caps accurately reflect `SUM(runs)` and `SUM(wickets)`.

## 10. Requirement Traceability Matrix
| Req ID | Description | Source Code Module |
|--------|-------------|--------------------|
| FR1    | Dashboard | `routes/dashboard.py` |
| FR2    | Player Stats | `routes/players.py` |
| FR3    | Team Stats | `routes/teams.py` |
| FR4    | Venue Stats | `routes/venues.py` & `services/analytics.py` |
| FR5    | Trends | `routes/trends.py` |
