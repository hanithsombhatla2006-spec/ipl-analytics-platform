# UML Documentation

## Component Diagram
```mermaid
graph TD
    UI[Frontend Client]
    API[Backend Flask API]
    DB[(SQLite)]

    UI -->|HTTP GET / POST| API
    API -->|SQLAlchemy ORM| DB
```

## State Diagram (Venue Selection)
```mermaid
stateDiagram-v2
    [*] --> OverviewTable
    OverviewTable --> DetailView: Click Venue Row
    DetailView --> OverviewTable: Click Back Button
```
