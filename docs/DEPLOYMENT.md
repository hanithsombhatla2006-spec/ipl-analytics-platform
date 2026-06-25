# Deployment Guide

Deploying the IPL Analytics Platform requires hosting both the Flask Backend API and the React Static SPA.

## 1. Environment Preparation
Before deploying, ensure you have provisioned:
- A Linux-based VPS or PaaS (like Heroku, Render, AWS EC2).
- A managed SQL Database (migrating the local `ipl_analytics.db` to a managed PostgreSQL cluster is highly recommended for production concurrency).

## 2. Backend Deployment (Production)
Flask's built-in development server (`app.run()`) is single-threaded and strictly meant for local debugging. For production, you must use a WSGI server like **Gunicorn**.

```bash
# Clone and prepare environment
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
pip install gunicorn

# Launch Gunicorn bound to localhost
gunicorn --bind 127.0.0.1:5000 run:app
```

Configure **Nginx** as a reverse proxy to route public incoming `/api` traffic directly to the Gunicorn socket.

## 3. Frontend Deployment (Production)
The React frontend is fundamentally static once compiled, removing the need for a Node.js server in production.

```bash
cd frontend
npm install

# Generate the highly optimized production build
npm run build
```

This generates a `/dist` directory. You can drop the contents of this directory directly into **Vercel**, **Netlify**, **AWS S3**, or serve them directly via your **Nginx** configuration.
