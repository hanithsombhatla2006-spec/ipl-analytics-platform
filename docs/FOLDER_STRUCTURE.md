# Folder Structure

The repository is divided strictly into `backend` and `frontend` environments to ensure a total separation of concerns.

```
/
├── backend/                  # Flask REST API Environment
│   ├── app/                  # Main Application Package
│   │   ├── routes/           # Blueprints for API Endpoints
│   │   ├── services/         # Centralized Mathematical Logic
│   │   ├── models.py         # SQLAlchemy Database Schemas
│   │   └── utils.py          # Shared Helper Functions
│   ├── data/                 # Raw CSV Storage (Matches, Deliveries)
│   ├── ipl_analytics.db      # SQLite Production Database
│   ├── requirements.txt      # Python Dependencies
│   ├── run.py                # Server Entrypoint
│   └── seed.py               # Data Ingestion Script
│
├── frontend/                 # React UI Environment
│   ├── public/               # Static Assets (Favicons)
│   ├── src/
│   │   ├── assets/           # Images & SVGs
│   │   ├── components/       # Reusable React Elements (Cards, Layouts)
│   │   ├── context/          # React Context Providers (Global Filters)
│   │   ├── hooks/            # Custom React Hooks
│   │   ├── lib/              # Utility Functions & API Wrappers
│   │   └── pages/            # Core Routing Views (Dashboard, Venues)
│   ├── package.json          # Node Dependencies & Build Scripts
│   ├── tsconfig.json         # TypeScript Configuration
│   └── vite.config.ts        # Vite Server & Build Rules
│
└── docs/                     # Documentation Portal
```
