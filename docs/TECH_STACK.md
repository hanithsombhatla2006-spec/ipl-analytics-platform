# Technology Stack

The platform is constructed using widely adopted, production-ready technologies to ensure ease of maintenance and high performance.

## Frontend Technologies
| Technology | Purpose |
|------------|---------|
| **React 18** | Core user interface library for building component-driven architectures. |
| **TypeScript** | Enforces static typing across the frontend, ensuring API responses match anticipated UI props. |
| **Vite** | An ultra-fast build tool and development server with hot module replacement (HMR). |
| **Tailwind CSS** | A utility-first CSS framework allowing rapid, inline styling without monolithic CSS files. |
| **Recharts** | A composable charting library built natively on React components, used for all visual analytics. |
| **Framer Motion** | A production-ready animation library providing smooth page transitions. |
| **Lucide React** | A clean, consistent iconography set. |

## Backend Technologies
| Technology | Purpose |
|------------|---------|
| **Python 3.14** | Core programming language powering the backend engine. |
| **Flask** | A lightweight WSGI web application framework defining the RESTful API routes. |
| **SQLAlchemy** | The Python SQL toolkit and Object Relational Mapper that abstracts database interactions. |
| **Flask-CORS** | Extension allowing the React application (Port 5173) to communicate securely with Flask (Port 5000) locally. |
| **Pandas** | Utilized during the data ingestion phase (`seed.py`) to rapidly parse massive CSV files into dataframes. |

## Database
| Technology | Purpose |
|------------|---------|
| **SQLite** | A C-language library implementing a highly reliable, self-contained SQL database engine. Perfect for rapid development and read-heavy workloads. The ORM structure allows seamless swapping to **PostgreSQL** in production environments. |

## Tooling & Operations
| Technology | Purpose |
|------------|---------|
| **Git & GitHub** | Version control and repository hosting. |
| **Node.js & npm** | Package management for the frontend ecosystem. |
| **Python `venv`** | Virtual environment isolation to prevent dependency conflicts globally. |
