# Testing Documentation

## Automated Validation
- **`test_venues.py`**: A custom Python test script enforcing parity logic. It queries both `/api/venues` and `/api/venues/<name>/stats` and performs assertion checks to guarantee mathematically identical values.

## Edge Cases Verified
- **Zero-Division**: Simulating venues with 0 matches correctly outputs `null` rather than crashing.
- **Missing Stats**: Non-existent caps or timelines accurately map to graceful empty states in the UI.

## Future Scope
- **Unit Tests**: Implement `pytest` for internal SQLAlchemy aggregation verification.
- **UI Tests**: Implement `Cypress` or `Playwright` to catch layout shifts.
