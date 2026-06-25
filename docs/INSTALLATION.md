# Installation Guide

Follow these steps to boot the IPL Analytics Platform locally on your machine for development and exploration.

## Prerequisites
- **Git**: To clone the repository.
- **Node.js (v18+)**: To execute React builds.
- **Python (v3.10+)**: To run the Flask analytics engine.

---

## Step 1: Clone the Repository
```bash
git clone https://github.com/hanithsombhatla2006-spec/ipl-analytics-platform.git
cd ipl-analytics-platform
```

---

## Step 2: Initialize the Backend
Open a terminal and navigate to the `backend` directory.

```bash
cd backend

# 1. Create a Python Virtual Environment
python -m venv venv

# 2. Activate the Environment (Windows)
venv\Scripts\activate
# (For Mac/Linux: source venv/bin/activate)

# 3. Install Python Dependencies
pip install -r requirements.txt

# 4. Generate the Dataset (Crucial step!)
# Because the SQLite database is massive, it is not committed to git.
python seed.py

# 5. Boot the API Server
python run.py
```
*The backend should now be listening actively on `http://127.0.0.1:5000`.*

---

## Step 3: Initialize the Frontend
Open a **new** terminal (keep the backend running) and navigate to the `frontend` directory.

```bash
cd frontend

# 1. Install Node Packages
npm install

# 2. Boot the Vite Development Server
npm run dev
```

The application will now compile and present a local network URL (typically `http://localhost:5173`). Open this URL in your browser to interact with the platform.
