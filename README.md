# BR Autos API

![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?logo=nodedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Drizzle%20ORM-4169E1?logo=postgresql&logoColor=white)
![Jest](<https://img.shields.io/badge/Unit%20Tests-151%20passing%20(Jest)-C21325?logo=jest&logoColor=white>)
![Playwright](<https://img.shields.io/badge/Integration%20Tests-29%20passing%20(Playwright)-2EAD33?logo=playwright&logoColor=white>)
![OpenAPI](https://img.shields.io/badge/Docs-OpenAPI%203.1%20%2F%20Swagger-85EA2D?logo=swagger&logoColor=black)

RESTful API built with **TypeScript**, **Express 5**, **PostgreSQL**, and **Drizzle ORM** for cataloging vehicles, engines, and manufacturers from the Brazilian automotive market.

Designed with a clean modular architecture, strict runtime schema validation, JWT authentication, auto-generated OpenAPI 3.1 documentation, and a full automated testing pyramid combining unit tests and real-database integration tests.

---

## Highlights & Engineering Decisions

- **Modular Layered Architecture**: Clear separation across `routes` → `controllers` → `services` → `repositories`, keeping business rules decoupled from HTTP and database details.
- **Type-Safe Persistence & Relational Queries**: Built on **Drizzle ORM** + PostgreSQL with foreign-key constraints, indexed lookups, dynamic filtering (including manufacturing year intervals), sorting, and pagination metadata.
- **Schema-First Validation & Docs**: Input DTOs, query params, and OpenAPI 3.1 specifications share **Zod** schemas via `@asteasolutions/zod-to-openapi`, served interactively through **Swagger UI** (`/api-docs`).
- **Authentication & Security Hardening**: Password hashing with **bcrypt**, timing-safe login fallback against user enumeration, stateless **JWT** Bearer protection on write/user endpoints, **Helmet** security headers, and strict startup validation for environment variables.
- **Automated Testing Strategy**:
  - **151 unit tests (34 suites)** in **Jest** covering controllers, services, middlewares, and pagination utilities with isolated mocks.
  - **29 API integration tests** in **Playwright** running against a live Express server and PostgreSQL database using factories, custom worker/test fixtures, JWT/HTTP mocks, and foreign-key-ordered teardown.

---

## Tech Stack

| Layer                  | Technologies                                                             |
| ---------------------- | ------------------------------------------------------------------------ |
| **Runtime & Language** | Node.js, TypeScript                                                      |
| **Web Framework**      | Express 5, Helmet                                                        |
| **Database & ORM**     | PostgreSQL, Drizzle ORM, Drizzle Kit                                     |
| **Validation & Docs**  | Zod, `@asteasolutions/zod-to-openapi`, Swagger UI Express                |
| **Auth & Logging**     | JSON Web Token (`jsonwebtoken`), bcrypt, Winston                         |
| **Testing & Quality**  | Jest, ts-jest, Playwright (`APIRequestContext`), ESLint, Prettier, Husky |
| **Build & Tooling**    | tsup, tsx                                                                |

---

## Architecture Overview

```text
src/
├── config/          # Environment validation (Zod), PostgreSQL pool, Winston logger
├── db/              # Drizzle schema aggregation, relations, migrations, seed & admin CLI scripts
├── docs/            # OpenAPI 3.1 registry and modular endpoint definitions
├── modules/
│   ├── auth/        # JWT authentication (login)
│   ├── users/       # Admin user creation & listing (password excluded in DTOs)
│   ├── manufacturers/
│   ├── engines/
│   └── vehicles/
├── shared/
│   ├── errors/      # Typed domain errors (AppError, NotFoundError, ConflictError, LoginError, UnauthorizedError)
│   ├── http/        # Express app, server bootstrap, auth & global error-handler middlewares
│   └── utils/       # Pagination metadata builder & password hashing helpers
└── tests/
    └── playwright/  # Integration fixtures, factories, JWT/HTTP mocks, DB setup/teardown & specs
```

---

## API Endpoints

Base prefix for domain resources: `/api/v1`
Interactive docs: `GET /api-docs` | Raw OpenAPI JSON: `GET /api-docs.json`

| Module            | Method                      | Endpoint                                              | Auth   | Description                                                                                                                                                    |
| ----------------- | --------------------------- | ----------------------------------------------------- | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **System**        | `GET`                       | `/`, `/health`, `/api`                                | Public | Root welcome, health probe (`uptime`, `timestamp`), API status                                                                                                 |
| **Auth**          | `POST`                      | `/api/v1/auth/login`                                  | Public | Authenticate user and issue Bearer JWT                                                                                                                         |
| **Users**         | `POST`                      | `/api/v1/users`                                       | Bearer | Register a new user                                                                                                                                            |
| **Users**         | `GET`                       | `/api/v1/users`                                       | Bearer | List users (without password hashes)                                                                                                                           |
| **Manufacturers** | `GET`                       | `/api/v1/manufacturers`                               | Public | List all manufacturers                                                                                                                                         |
| **Manufacturers** | `GET`                       | `/api/v1/manufacturers/:id`                           | Public | Get manufacturer by UUID                                                                                                                                       |
| **Manufacturers** | `GET`                       | `/api/v1/manufacturers/name/:name`                    | Public | Get manufacturer by name (case-insensitive)                                                                                                                    |
| **Manufacturers** | `POST` / `PATCH` / `DELETE` | `/api/v1/manufacturers`, `/:id`                       | Bearer | Create, update, or delete a manufacturer                                                                                                                       |
| **Engines**       | `GET`                       | `/api/v1/engines`                                     | Public | Paginated list with filters (`code`, `fuelType`, `aspiration`, `manufacturerId`, `manufacturerName`) & sorting                                                 |
| **Engines**       | `GET`                       | `/api/v1/engines/:id`                                 | Public | Get engine by UUID                                                                                                                                             |
| **Engines**       | `GET`                       | `/api/v1/engines/code/:code`                          | Public | Get engine by code                                                                                                                                             |
| **Engines**       | `GET`                       | `/api/v1/engines/manufacturer/id/:manufacturerId`     | Public | List engines by manufacturer UUID                                                                                                                              |
| **Engines**       | `GET`                       | `/api/v1/engines/manufacturer/name/:manufacturerName` | Public | List engines by manufacturer name                                                                                                                              |
| **Engines**       | `POST` / `PATCH` / `DELETE` | `/api/v1/engines`, `/:id`                             | Bearer | Create, update, or delete an engine                                                                                                                            |
| **Vehicles**      | `GET`                       | `/api/v1/vehicles`                                    | Public | Paginated list with filters (`model`, `manufacturingPeriod`, `startYear`, `endYear`, `manufacturerId`, `manufacturerName`, `engineId`, `engineCode`) & sorting |
| **Vehicles**      | `GET`                       | `/api/v1/vehicles/:id`                                | Public | Get vehicle by UUID                                                                                                                                            |
| **Vehicles**      | `GET`                       | `/api/v1/vehicles/manufacturer/id/:id`                | Public | List vehicles by manufacturer UUID                                                                                                                             |
| **Vehicles**      | `GET`                       | `/api/v1/vehicles/engine/id/:id`                      | Public | List vehicles by engine UUID                                                                                                                                   |
| **Vehicles**      | `POST` / `PATCH` / `DELETE` | `/api/v1/vehicles`, `/:id`                            | Bearer | Create, update, or delete a vehicle                                                                                                                            |

---

## Getting Started

### Prerequisites

- **Node.js** 20+
- **PostgreSQL** 15+ (or Docker / Docker Compose)

### 1. Clone & Install

```bash
git clone https://github.com/ueslialmeida/br-autos-api.git
cd br-autos-api
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and fill in your local values (never commit `.env`):

```bash
cp .env.example .env
```

Required variables:

| Variable         | Description                                                     | Example                                                        |
| ---------------- | --------------------------------------------------------------- | -------------------------------------------------------------- |
| `NODE_ENV`       | Runtime mode (`development`, `production`, `test`)              | `development`                                                  |
| `PORT`           | HTTP server port                                                | `3333`                                                         |
| `DATABASE_URL`   | PostgreSQL connection string                                    | `postgresql://postgres:<password>@localhost:5432/br_autos_api` |
| `JWT_SECRET`     | Secret key with at least 32 characters                          | `<your-32-plus-char-secret>`                                   |
| `JWT_EXPIRES_IN` | JWT expiration window                                           | `1d`                                                           |
| `ADMIN_NAME`     | Initial admin name (used by `db:create-admin`)                  | `Admin`                                                        |
| `ADMIN_EMAIL`    | Initial admin email (used by `db:create-admin`)                 | `admin@example.com`                                            |
| `ADMIN_PASSWORD` | Initial admin password, min 8 chars (used by `db:create-admin`) | `<change-this-password>`                                       |

### 3. Database Setup

Start PostgreSQL (for example via `docker compose up -d db`), then run migrations, optional seed data, and create the initial admin user:

```bash
npm run db:migrate
npm run db:seed
npm run db:create-admin
```

### 4. Run the API

```bash
# Development (watch mode)
npm run dev

# Production build & start
npm run build
npm start
```

---

## Running with Docker

Set `JWT_SECRET`, `POSTGRES_PASSWORD`, `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env`, then:

```bash
# PostgreSQL, migrations and API on http://localhost:3333
docker compose up --build -d

# First run only: seed data and initial admin user
docker compose run --rm setup

docker compose logs -f api
```

The API writes logs only to stdout/stderr (one JSON object per line outside development); set the level with `LOG_LEVEL`. `GET /health` is the liveness probe and `GET /ready` also checks the database.

For production, run `node dist/db/migrate.js` as the release command on each deploy.

---

## Running Tests & Quality Checks

```bash
# Unit tests (Jest)
npm test
npm run test:coverage

# Integration tests (Playwright — boots API against PostgreSQL and cleans up test data)
npm run test:integration
npm run test:integration:report

# Lint & formatting
npm run lint
npm run format:check
```

---

## Author

- **Uesli Almeida**
