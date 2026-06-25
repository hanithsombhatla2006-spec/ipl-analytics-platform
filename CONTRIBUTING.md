# Contributing Guidelines

Thank you for your interest in contributing to the IPL Analytics Platform!

## How to Contribute
1. Fork the repository.
2. Create a feature branch (`git checkout -b feature/amazing-feature`).
3. Commit your changes (`git commit -m 'feat: add amazing feature'`).
4. Push to the branch (`git push origin feature/amazing-feature`).
5. Open a Pull Request.

## Code Style
- **Frontend**: Please run `npm run lint` before committing. Ensure TypeScript interfaces strictly match API responses.
- **Backend**: Adhere to PEP-8 standards. Ensure any new analytics logic resides in `app/services/analytics.py` rather than directly in routing files.
