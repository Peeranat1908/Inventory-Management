# 📦 Inventory Management System (Monorepo)

A full-stack Inventory Management application featuring a high-performance **Go (Fiber)** backend, a modern **Next.js (React 19, Tailwind CSS, DaisyUI)** frontend, **PostgreSQL 17** database, and **pgAdmin**.

---

## 🏗️ Repository Architecture

```text
Inventory-Management/
├── Inventory-Management-Backend/    # Go Fiber REST API & GORM Database Layer
│   ├── config/                     # Database connection & configurations
│   ├── internal/                   # Handlers, Models, Repositories, Services
│   ├── migration/                  # Database migrations & seeders
│   ├── .env.example                # Backend environment template
│   ├── Dockerfile                  # Go live-reload container
│   └── main.go                     # Backend entry point
│
├── Inventory-Management-Frontend/   # Next.js App Router Web Application
│   ├── src/                        # UI Pages, Components, State, API client
│   ├── .env.local.example          # Frontend local environment template
│   ├── Dockerfile                  # Multi-stage production container
│   └── package.json                # Frontend dependencies & scripts
│
├── .env.example                    # Root monorepo environment template
├── docker-compose.yml              # Multi-container orchestration
├── Makefile                        # Unified developer CLI & automation
├── package.json                    # Root workspace orchestration
└── README.md                       # Monorepo documentation
```

---

## ⚡ Quick Start

### 1. Prerequisites
- **Go**: 1.25+
- **Node.js**: 20+ and npm
- **Docker & Docker Compose**: (Recommended for full stack)

### 2. Setup Environment & Dependencies

Run the setup target to copy all required `.env` templates and install dependencies:

```bash
make setup
```

This will automatically create:
- `.env` in the project root
- `Inventory-Management-Backend/.env`
- `Inventory-Management-Frontend/.env.local`

---

## 🚀 Running the Application

### Option A: Using Docker (Recommended for complete stack)

Start PostgreSQL, Go Backend, Next.js Frontend, and pgAdmin together:

```bash
# Start all containers in the background
make up

# View live container logs
make logs

# Stop all containers
make down
```

| Service | URL | Description |
|---|---|---|
| **Frontend** | [http://localhost:3000](http://localhost:3000) | Next.js Web Interface |
| **Backend API** | [http://localhost:18080](http://localhost:18080) | Go REST API & Health (`/health`) |
| **pgAdmin** | [http://localhost:5050](http://localhost:5050) | PostgreSQL Admin GUI |
| **PostgreSQL** | `localhost:5432` | PostgreSQL Database Server |

> **pgAdmin Default Login**: `admin@admin.com` / `admin`

---

### Option B: Local Development (Hot-Reload)

```bash
# Run both Backend & Frontend concurrently
make dev

# Or run separately:
make dev-backend   # Starts Go backend (uses Air if installed, otherwise go run)
make dev-frontend  # Starts Next.js dev server on http://localhost:3000
```

---

## 🛠️ Makefile Command Reference

Run `make help` to inspect all available targets:

```bash
make help
```

| Command | Description |
|---|---|
| `make setup` | Copy `.env.example` templates and install Go/Node dependencies |
| `make dev` | Run backend and frontend concurrently for local development |
| `make dev-backend` | Run Go backend locally with hot reload |
| `make dev-frontend` | Run Next.js frontend dev server |
| `make up` / `make docker-up` | Start all Docker services in background |
| `make down` / `make docker-down` | Stop and remove all Docker containers |
| `make restart` | Restart Docker containers |
| `make logs` | Follow Docker container logs |
| `make docker-build` | Rebuild Docker images |
| `make build` | Build production Go binary and Next.js bundle |
| `make lint` | Run Go vet and Next.js ESLint |
| `make format` | Format Go source files with `go fmt` |
| `make test` | Run backend test suite |
| `make db-psql` | Open interactive `psql` shell in Postgres container |
| `make db-reset` | Reset Postgres volume data and restart container |
| `make clean` | Remove temporary build files and caches |

---

## ⚙️ Environment Variables Guide

### Backend (`Inventory-Management-Backend/.env`)
| Variable | Default | Description |
|---|---|---|
| `DB_HOST` | `postgres` (docker) / `localhost` (local) | PostgreSQL host |
| `DB_PORT` | `5432` | PostgreSQL port |
| `DB_NAME` | `warehouse_management` | Database name |
| `DB_USER` | `myuser` | Database username |
| `DB_PASSWORD` | `mypassword` | Database password |
| `HOST` | `0.0.0.0` | API bind address |
| `PORT` | `18080` | API listening port |
| `FRONTEND_ORIGIN` | `http://localhost:3000` | Allowed CORS origin |
| `JWT_SECRET` | `dev-jwt-secret-key-change-in-production` | Secret key for JWT signing |
| `LOGIN_STRATEGY` | `password` | Authentication strategy (`password` / `ldap`) |

### Frontend (`Inventory-Management-Frontend/.env.local`)
| Variable | Default | Description |
|---|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | `http://localhost:18080` | Backend API URL for client requests |
| `PORT` | `3000` | Port for Next.js dev server |
