# Security Documentation

The platform currently operates as an internal analytical tool without authenticated access layers. 

## 1. Input Validation
- **Global Filters**: API endpoints aggressively type-cast incoming query strings via Flask (`request.args.get('season', type=int)`). This prevents malformed inputs.
- **SQL Injection Prevention**: SQLAlchemy ORM intrinsically parameterizes all queries (`Match.id.in_(...)`). Raw SQL strings are deliberately avoided to eliminate SQL injection vulnerabilities.

## 2. XSS Prevention
- React natively escapes all variable interpolation (`{venue.name}`) preventing cross-site scripting vulnerabilities.

## 3. Rate Limiting & Authentication
- **Future Scope**: As the application pivots to production or exposes APIs publicly, Flask-Limiter will be required. Authentication (JWT) is recommended for user-specific fantasy tracking.
