# Future Scope

The architecture of the IPL Analytics Platform was explicitly designed for horizontal scaling and feature expansion. The following enhancements are slated for future development cycles.

## 1. Machine Learning Predictive Engine
Currently, the `/api/predict` endpoint leverages simple mathematical heuristics (historical win percentages multiplied by venue toss factors). 
- **The Upgrade**: Train a Random Forest or Gradient Boosting Model (e.g., XGBoost) using the underlying SQLite dataset. The Python backend will be expanded to host a serialized `.pkl` machine learning model, dynamically classifying win probabilities based on deeper dimensional weights.

## 2. Automated Live Ingestion
Transitioning from a static CSV ingest model to an automated web-scraper or live API polling mechanism.
- A Flask background scheduler (using Celery or APScheduler) will ping standard sports data feeds, autonomously appending new `Match` and `Delivery` rows to the database immediately after a match concludes.

## 3. User Fantasy Portals
Implementing a `Users` table within SQLAlchemy and installing JWT authentication. This will allow visitors to create accounts, assemble hypothetical "Dream Teams" spanning 15 years of data, and pit those teams against each other using the Prediction Engine.

## 4. Advanced Visualizations
- Integrating Wagon Wheels to display physical ball-striking locations.
- Introducing Heatmaps for bowlers to display pitch line/length groupings across deliveries.
