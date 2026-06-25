# Deployment Guide

## Running Locally
- Backend: `venv\Scripts\activate` -> `python run.py` (Port 5000)
- Frontend: `npm run dev` (Port 5173)

## Production Deployment
### Backend (WSGI)
- Do not use Flask's integrated server (`run.py`) in production.
- Recommended: Deploy utilizing Gunicorn bound to an Nginx reverse proxy.
- Switch SQLite out for PostgreSQL.

### Frontend
- Execute `npm run build` to generate the `/dist` directory.
- Host statically via Vercel, Netlify, or AWS S3.
