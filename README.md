# Voltera - EV Charging Intelligence Platform

Voltera is a production-quality, scalable EV Charging Intelligence Platform designed to monitor, simulate, and analyze high-density electric vehicle charge point networks. Built on Clean Architecture and SOLID principles, the platform is structured to support millions of connected stations, telemetry updates, and advanced geospatial queries.

---

## ⚡ Tech Stack & Tooling

### Backend
- **Core Framework**: [FastAPI](https://fastapi.tiangolo.com/) (Python 3.11)
- **Database/ORM**: [SQLAlchemy 2.0](https://www.sqlalchemy.org/) & [Alembic](https://alembic.sqlalchemy.org/) (Migrations)
- **Database**: SQLite for standard development, with [GeoAlchemy2](https://geoalchemy2.readthedocs.io/) handling geospatial fields
- **Data Validation**: [Pydantic v2](https://docs.pydantic.dev/)

### Frontend
- **Bundler & Framework**: [Vite](https://vitejs.dev/) + [React](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **State & Data Fetching**: [TanStack Query v5 (React Query)](https://tanstack.com/query/latest)
- **Styling**: [TailwindCSS](https://tailwindcss.com/) (Premium custom dark palette)
- **Interactive Mapping**: [Leaflet](https://leafletjs.com/) & [React-Leaflet](https://react-leaflet.js.org/)

### DevOps & CI/CD
- **Containerization**: Docker & Docker Compose
- **Quality Assurance**: 
  - **Python**: [Black](https://github.com/psf/black) (Formatting) & [Ruff](https://github.com/astral-sh/ruff) (Linter)
  - **TypeScript**: [ESLint](https://eslint.org/) & [Prettier](https://prettier.io/)
- **CI**: GitHub Actions (linting and checks on push/PR)

---

## 📁 Repository Structure

The project is structured as a mono-repo for streamlined development:

```text
Voltera/
├── .github/
│   └── workflows/
│       └── ci.yml             # CI Pipeline for formatting & linting checks
├── backend/
│   ├── alembic/               # Alembic database migration scripts
│   │   ├── versions/          # Generated database migration files
│   │   └── env.py             # Alembic migration configuration loaded dynamically
│   ├── app/
│   │   ├── api/               # API Layer (routers, endpoints, serialization schemas)
│   │   │   └── v1/
│   │   │       ├── endpoints/ # Controller-level route functions (e.g., health endpoints)
│   │   │       └── router.py  # Base endpoint registry
│   │   ├── core/              # System Core (configuration, db engines, dependencies)
│   │   │   ├── config.py      # App configurations using Pydantic Settings
│   │   │   └── database.py    # Database connection pool and async session provider
│   │   ├── domain/            # Core Domain (independent business entities, interfaces)
│   │   │   ├── base.py        # Abstract base domain models (Pydantic based)
│   │   │   └── interfaces.py  # Abstract repository contract declarations (SOLID)
│   │   ├── repositories/      # Adapters (SQLAlchemy concrete repository implementations)
│   │   │   └── models.py      # Database ORM models (contains PostGIS geospatial fields)
│   │   └── services/          # Services (use cases, core domain orchestration logic)
│   │   └── main.py            # FastAPI main application configuration
│   ├── alembic.ini            # Migration configuration file
│   ├── Dockerfile             # Multi-stage production and development Dockerfile
│   ├── pyproject.toml         # Ruff and Black tool settings
│   └── requirements.txt       # Pin-versioned backend dependencies
├── frontend/
│   ├── src/
│   │   ├── components/        # Reusable UI component modules (buttons, panels)
│   │   ├── features/          # Domain-specific pages and widgets (maps, charger grids)
│   │   ├── hooks/             # Custom React Hooks
│   │   ├── routes/            # Pages & Router configuration
│   │   ├── services/          # HTTP request handlers & React Query integrations
│   │   ├── types/             # TypeScript type definitions and interfaces
│   │   ├── utils/             # Helper utility methods (geospatial converters, parsers)
│   │   ├── App.tsx            # Main application layout, grid, and navigation
│   │   ├── index.css          # Styling config (Tailwind overrides and glassmorphism UI)
│   │   ├── main.tsx           # React bootstrap entrypoint
│   │   └── vite-env.d.ts      # TypeScript environment variables definition
│   ├── Dockerfile             # Multi-stage development & Nginx production Dockerfile
│   ├── eslint.config.js       # ESLint rules configuration
│   ├── index.html             # Base HTML viewport and assets integration
│   ├── postcss.config.js      # PostCSS processor rules for Tailwind
│   ├── tailwind.config.js     # Custom TailwindCSS design tokens and dark styles
│   ├── tsconfig.json          # TypeScript compiler configurations
│   └── vite.config.ts         # Vite bundler, path aliases, and API proxy routing
├── .env.example               # Reference template for local settings
└── docker-compose.yml         # Development & production container orchestration
```

---

## 🛠️ Getting Started

### Prerequisites
Make sure you have [Docker](https://www.docker.com/) and [Docker Compose](https://docs.docker.com/compose/) installed on your machine.

### Local Development Setup

1. **Clone the repository and enter the directory:**
   ```bash
   cd Voltera
   ```

2. **Configure Environment Variables:**
   Create a local `.env` configuration from the provided template:
   ```bash
   cp .env.example .env
   ```

3. **Spin up the stack using Docker Compose:**
   ```bash
   docker compose up --build
   ```

   This command launches:
   - **FastAPI Backend** on port `8000` (reloads dynamically on code changes)
   - **React Frontend** on port `5173` (with Vite Hot Module Replacement)

### Standard Dev Workflow

Use Docker Compose for day-to-day development:

```bash
docker compose up
```

Before starting Docker, make sure no local `npm run dev` or manual `uvicorn` process is already using ports `5173` or `8000`. A leftover local process can shadow the Compose services and make the app look stale.

If the UI or API looks out of date after starting Compose, run:

```bash
netstat -ano | findstr :5173
netstat -ano | findstr :8000
```

Then stop any competing local process before restarting `docker compose up`.

Stop the stack with:

```bash
docker compose down
```

View logs for a specific service:

```bash
docker compose logs -f backend
docker compose logs -f frontend
```

### Accessing the Applications

- **Frontend Client**: [http://localhost:5173](http://localhost:5173)
- **Interactive API Documentation (Swagger)**: [http://localhost:8000/docs](http://localhost:8000/docs)
- **Alternative Redoc Documentation**: [http://localhost:8000/redoc](http://localhost:8000/redoc)
- **Database File**: `backend/data/voltera.db` when running with Docker Compose

---

## 📐 Architecture Decisions

### 1. Clean Architecture Model
By segregating the codebase into `domain`, `services`, `repositories`, and `api`, the core business rules are decoupled from external APIs, database models, or interface choices. This facilitates:
- **Testability**: Use-case services can be tested by injecting simple mock repositories.
- **Maintainability**: Modifying the DB schema or switching ORMs requires editing only the `repositories` adapter layer, leaving core business logic unchanged.

### 2. Geospatial-First Strategy
The database utilizes **PostGIS** (the industry-standard spatial extension). Coordinate locations are mapped to standard geographical formats (`POINT(longitude latitude)` with SRID 4326), enabling fast spatial querying (like identifying closest charging stations within a radius).

---

## 🧪 Linting and Formatting

We keep our repository clean with formatting requirements enforced via GitHub Actions.

### Python Code (Backend)
Lint and format inside the `backend` folder:
```bash
# Verify formatting
black --check .

# Lint code and apply auto-fixes
ruff check . --fix
```

### TypeScript Code (Frontend)
Lint and format inside the `frontend` folder:
```bash
# Run ESLint validation
npm run lint

# Format code using Prettier
npm run format
```
