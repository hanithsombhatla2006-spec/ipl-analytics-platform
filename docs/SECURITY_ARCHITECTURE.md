# Security Architecture

While currently operating as a read-only analytics dashboard, the platform is designed with foundational security principles to ensure infrastructure safety.

## 1. SQL Injection (SQLi)
The system fundamentally eliminates SQL injection vectors by fully suppressing raw string concatenation within queries. All requests to the backend are routed through the SQLAlchemy ORM layer.

For example, when a user searches for a specific player:
```python
# Unsafe (Prevented)
db.execute(f"SELECT * FROM deliveries WHERE batsman = '{player_name}'")

# Active Secure Implementation
Delivery.query.filter(Delivery.batsman == player_name).all()
```
The ORM inherently parameterizes the variables, neutralizing malicious payload characters.

## 2. Cross-Site Scripting (XSS)
React forms the primary defense against DOM-based XSS attacks. Because all textual data rendered in tables and charts is injected using React's JSX curly braces `{venue.name}`, the browser is explicitly instructed to execute strict HTML entity escaping, preventing the execution of embedded `<script>` tags.

## 3. Environment Variables
Local installations do not track API keys or Database URLs in public source control. In production environments, database URIs must be exclusively fed into the system via OS-level environment variables to prevent accidental credential leakage in the Git tree.
