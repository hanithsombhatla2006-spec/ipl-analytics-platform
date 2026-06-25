# Frequently Asked Questions (FAQ)

### Why does a specific stadium show "N/A" for its Average First Innings score?
If a stadium has hosted matches but those specific matches were washed out without a first innings being completed (or if the venue data is missing in the underlying CSV), the backend intentionally avoids executing a division-by-zero math operation. It returns `null`, prompting the frontend to safely display "N/A".

### Can I run this platform on PostgreSQL instead of SQLite?
Absolutely. Because the database communication layer is completely abstracted through SQLAlchemy, you only need to change the `SQLALCHEMY_DATABASE_URI` within `run.py` to your Postgres connection string. SQLAlchemy will handle the dialect translation automatically.

### Why do Orange and Purple cap totals sometimes differ slightly from generic run aggregations?
The mathematical engine specifically filters out "Extras" (wides, byes, leg-byes, penalty runs) when assigning runs to a batsman for the Orange Cap. Similarly, run-outs are deliberately excluded from bowler wicket tallies to accurately reflect direct bowler performance.

### I booted the React frontend, but it displays "Failed to Fetch".
The React application (`localhost:5173`) cannot access the database directly. You must ensure the Python Flask backend is running simultaneously on `127.0.0.1:5000`. Refer to the [Installation Guide](INSTALLATION.md).
