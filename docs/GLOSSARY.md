# Glossary

This document outlines key terminology specific to both the sport of Cricket and the architecture of the application.

## Cricket Terminology
- **Over**: A consecutive set of 6 deliveries bowled by a single bowler.
- **Powerplay**: The first 6 overs of a T20 match where fielding restrictions heavily favor the batting side.
- **Death Overs**: Overs 16 through 20 of an innings, typically characterized by aggressive batting and frequent wickets.
- **Orange Cap**: An award presented to the leading run-scorer in the IPL season.
- **Purple Cap**: An award presented to the leading wicket-taker in the IPL season.
- **Toss**: The coin flip determining which team chooses to bat or bowl first. Highly influential on match outcomes depending on venue conditions (e.g., dew factors).

## Technical Terminology
- **ORM (Object Relational Mapping)**: A programming technique used (in this case, SQLAlchemy) to map Python classes (`Match`, `Delivery`) to actual rows in a relational database.
- **REST (Representational State Transfer)**: An architectural style for creating web services. The Flask backend implements this to provide JSON data streams.
- **SPA (Single Page Application)**: A web application (built here via React) that interacts with the user by dynamically rewriting the current web page rather than loading entire new pages from a server.
- **Zero-Division**: A fatal mathematical exception occurring when a number is divided by 0. Mitigated heavily within the `analytics.py` service.
