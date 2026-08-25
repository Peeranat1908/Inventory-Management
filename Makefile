# ==============================================================================
# Inventory Management Monorepo Makefile
# ==============================================================================

SHELL := /bin/bash
export PATH := /opt/homebrew/bin:/usr/local/bin:/usr/local/go/bin:$(HOME)/go/bin:$(PATH)
.DEFAULT_GOAL := help

# Directory paths
BACKEND_DIR  := Inventory-Management-Backend
FRONTEND_DIR := Inventory-Management-Frontend

# Terminal Colors
CYAN   := \033[36m
GREEN  := \033[32m
YELLOW := \033[33m
RED    := \033[31m
BLUE   := \033[34m
BOLD   := \033[1m
RESET  := \033[0m

.PHONY: help setup init dev dev-backend dev-frontend up down restart logs \
        docker-up docker-down docker-restart docker-logs docker-build \
        build build-backend build-frontend test lint format clean db-psql db-reset

# ------------------------------------------------------------------------------
# Help
# ------------------------------------------------------------------------------
help: ## Show this help message
	@echo ""
	@echo -e "${BOLD}${CYAN}====================================================${RESET}"
	@echo -e "${BOLD}${CYAN}   📦 Inventory Management Monorepo Commands        ${RESET}"
	@echo -e "${BOLD}${CYAN}====================================================${RESET}"
	@echo ""
	@echo -e "${BOLD}Usage:${RESET} make ${YELLOW}<target>${RESET}"
	@echo ""
	@echo -e "${BOLD}${BLUE}Setup & Dependencies:${RESET}"
	@printf "  ${GREEN}%-18s${RESET} %s\n" "setup" "Initialize environment files and install dependencies"
	@printf "  ${GREEN}%-18s${RESET} %s\n" "init" "Alias for setup"
	@echo ""
	@echo -e "${BOLD}${BLUE}Docker Orchestration (Recommended):${RESET}"
	@printf "  ${GREEN}%-18s${RESET} %s\n" "up / docker-up" "Start all Docker containers in background"
	@printf "  ${GREEN}%-18s${RESET} %s\n" "down / docker-down" "Stop and remove all Docker containers"
	@printf "  ${GREEN}%-18s${RESET} %s\n" "restart" "Restart all Docker containers"
	@printf "  ${GREEN}%-18s${RESET} %s\n" "logs / docker-logs" "Follow container logs in real-time"
	@printf "  ${GREEN}%-18s${RESET} %s\n" "docker-build" "Build or rebuild Docker images"
	@echo ""
	@echo -e "${BOLD}${BLUE}Local Host Development:${RESET}"
	@printf "  ${GREEN}%-18s${RESET} %s\n" "dev" "Run both backend and frontend concurrently"
	@printf "  ${GREEN}%-18s${RESET} %s\n" "dev-backend" "Run Go backend locally with hot reload (or go run)"
	@printf "  ${GREEN}%-18s${RESET} %s\n" "dev-frontend" "Run Next.js frontend dev server (localhost:3000)"
	@echo ""
	@echo -e "${BOLD}${BLUE}Build & Quality:${RESET}"
	@printf "  ${GREEN}%-18s${RESET} %s\n" "build" "Build both backend binary and frontend Next.js app"
	@printf "  ${GREEN}%-18s${RESET} %s\n" "build-backend" "Build Go binary to $(BACKEND_DIR)/bin/server"
	@printf "  ${GREEN}%-18s${RESET} %s\n" "build-frontend" "Build Next.js production bundle"
	@printf "  ${GREEN}%-18s${RESET} %s\n" "test" "Run backend unit and integration tests"
	@printf "  ${GREEN}%-18s${RESET} %s\n" "lint" "Run linters on both backend and frontend"
	@printf "  ${GREEN}%-18s${RESET} %s\n" "format" "Format Go code and frontend files"
	@printf "  ${GREEN}%-18s${RESET} %s\n" "clean" "Clean build artifacts and temporary files"
	@echo ""
	@echo -e "${BOLD}${BLUE}Database Helpers:${RESET}"
	@printf "  ${GREEN}%-18s${RESET} %s\n" "db-psql" "Open an interactive PostgreSQL shell in Docker"
	@printf "  ${GREEN}%-18s${RESET} %s\n" "db-reset" "Reset postgres volume and restart database"
	@echo ""

# ------------------------------------------------------------------------------
# Setup & Initialization
# ------------------------------------------------------------------------------
init: setup

setup: ## Copy .env examples and install dependencies
	@echo -e "${CYAN}==> Setting up environment files...${RESET}"
	@if [ ! -f .env ]; then \
		cp .env.example .env && echo -e "${GREEN}  ✓ Created root .env${RESET}"; \
	else \
		echo -e "${YELLOW}  • Root .env already exists (skipping)${RESET}"; \
	fi
	@if [ ! -f $(BACKEND_DIR)/.env ]; then \
		cp $(BACKEND_DIR)/.env.example $(BACKEND_DIR)/.env && echo -e "${GREEN}  ✓ Created $(BACKEND_DIR)/.env${RESET}"; \
	else \
		echo -e "${YELLOW}  • $(BACKEND_DIR)/.env already exists (skipping)${RESET}"; \
	fi
	@if [ ! -f $(FRONTEND_DIR)/.env.local ]; then \
		cp $(FRONTEND_DIR)/.env.local.example $(FRONTEND_DIR)/.env.local && echo -e "${GREEN}  ✓ Created $(FRONTEND_DIR)/.env.local${RESET}"; \
	else \
		echo -e "${YELLOW}  • $(FRONTEND_DIR)/.env.local already exists (skipping)${RESET}"; \
	fi
	@echo -e "${CYAN}==> Checking Go modules for backend...${RESET}"
	@if command -v go >/dev/null 2>&1; then \
		(cd $(BACKEND_DIR) && go mod download && echo -e "${GREEN}  ✓ Go modules downloaded${RESET}"); \
	else \
		echo -e "${YELLOW}  • Go not found on host. You can run backend via Docker (make up)${RESET}"; \
	fi
	@echo -e "${CYAN}==> Installing Node dependencies for frontend...${RESET}"
	@if command -v npm >/dev/null 2>&1; then \
		(cd $(FRONTEND_DIR) && npm install && echo -e "${GREEN}  ✓ Frontend dependencies installed${RESET}"); \
	else \
		echo -e "${YELLOW}  • npm not found on host. You can run frontend via Docker (make up)${RESET}"; \
	fi
	@echo -e "${BOLD}${GREEN}==> Setup completed successfully! 🎉${RESET}"

# ------------------------------------------------------------------------------
# Local Development
# ------------------------------------------------------------------------------
dev-backend: ## Run Go backend locally
	@if command -v go >/dev/null 2>&1; then \
		echo -e "${CYAN}==> Starting Go backend server...${RESET}"; \
		cd $(BACKEND_DIR) && if command -v air >/dev/null 2>&1; then air; else go run main.go; fi \
	else \
		echo -e "${RED}Error: 'go' is not installed on host. Use 'make up' to run in Docker.${RESET}"; \
		exit 1; \
	fi

dev-frontend: ## Run Next.js frontend locally
	@echo -e "${CYAN}==> Starting Next.js frontend dev server...${RESET}"
	@cd $(FRONTEND_DIR) && npm run dev

dev: ## Run both backend and frontend concurrently
	@echo -e "${BOLD}${CYAN}==> Starting Backend (port 18080) and Frontend (port 3000)...${RESET}"
	@trap 'kill 0' SIGINT SIGTERM EXIT; \
		(if command -v go >/dev/null 2>&1; then \
			cd $(BACKEND_DIR) && (if command -v air >/dev/null 2>&1; then air; else go run main.go; fi); \
		else \
			echo -e "${YELLOW}Go not on host, backend dev started in background or use Docker${RESET}"; \
		fi) & \
		(cd $(FRONTEND_DIR) && npm run dev) & \
		wait

# ------------------------------------------------------------------------------
# Docker Orchestration
# ------------------------------------------------------------------------------
up: docker-up
docker-up: ## Start all Docker services in background
	@echo -e "${CYAN}==> Starting Docker containers...${RESET}"
	@docker compose up -d
	@echo -e "${GREEN}==> Services started:${RESET}"
	@echo -e "  • Frontend:   ${BOLD}http://localhost:3000${RESET}"
	@echo -e "  • Backend:    ${BOLD}http://localhost:18080${RESET}"
	@echo -e "  • pgAdmin:    ${BOLD}http://localhost:5050${RESET}"
	@echo -e "  • PostgreSQL: ${BOLD}localhost:5432${RESET}"

down: docker-down
docker-down: ## Stop all Docker services
	@echo -e "${YELLOW}==> Stopping Docker containers...${RESET}"
	@docker compose down

restart: docker-restart
docker-restart: ## Restart all Docker services
	@echo -e "${YELLOW}==> Restarting Docker containers...${RESET}"
	@docker compose restart

logs: docker-logs
docker-logs: ## Follow Docker logs
	@docker compose logs -f

docker-build: ## Build or rebuild Docker images
	@echo -e "${CYAN}==> Building Docker images...${RESET}"
	@docker compose build

# ------------------------------------------------------------------------------
# Build & Quality
# ------------------------------------------------------------------------------
build-backend: ## Build Go backend binary
	@if command -v go >/dev/null 2>&1; then \
		echo -e "${CYAN}==> Building Go backend binary...${RESET}"; \
		mkdir -p $(BACKEND_DIR)/bin; \
		cd $(BACKEND_DIR) && go build -o bin/server main.go; \
		echo -e "${GREEN}  ✓ Backend binary built: $(BACKEND_DIR)/bin/server${RESET}"; \
	else \
		echo -e "${YELLOW}  • Go not found on host. Use 'make docker-build' to build container image.${RESET}"; \
	fi

build-frontend: ## Build Next.js frontend
	@echo -e "${CYAN}==> Building Next.js frontend production bundle...${RESET}"
	@cd $(FRONTEND_DIR) && npm run build
	@echo -e "${GREEN}  ✓ Frontend build complete${RESET}"

build: build-backend build-frontend ## Build both backend and frontend

test: ## Run backend tests
	@if command -v go >/dev/null 2>&1; then \
		echo -e "${CYAN}==> Running backend tests...${RESET}"; \
		cd $(BACKEND_DIR) && go test -v ./...; \
	else \
		echo -e "${YELLOW}  • Go not found on host. Tests can be run inside Docker.${RESET}"; \
	fi

lint: ## Run linters on backend and frontend
	@if command -v go >/dev/null 2>&1; then \
		echo -e "${CYAN}==> Linting backend (go vet)...${RESET}"; \
		cd $(BACKEND_DIR) && go vet ./...; \
	fi
	@echo -e "${CYAN}==> Linting frontend (eslint)...${RESET}"
	@cd $(FRONTEND_DIR) && npm run lint

format: ## Format backend code
	@if command -v go >/dev/null 2>&1; then \
		echo -e "${CYAN}==> Formatting backend code (go fmt)...${RESET}"; \
		cd $(BACKEND_DIR) && go fmt ./...; \
	fi

clean: ## Clean build artifacts and caches
	@echo -e "${YELLOW}==> Cleaning build artifacts...${RESET}"
	@rm -rf $(BACKEND_DIR)/bin $(BACKEND_DIR)/tmp
	@rm -rf $(FRONTEND_DIR)/.next $(FRONTEND_DIR)/out $(FRONTEND_DIR)/build
	@echo -e "${GREEN}  ✓ Cleaned successfully${RESET}"

# ------------------------------------------------------------------------------
# Database Helpers
# ------------------------------------------------------------------------------
db-psql: ## Connect to PostgreSQL inside Docker container
	@echo -e "${CYAN}==> Connecting to PostgreSQL container...${RESET}"
	@docker compose exec -it postgres psql -U myuser -d warehouse_management

db-reset: ## Reset database volume and restart postgres
	@echo -e "${RED}==> Resetting database volume...${RESET}"
	@docker compose down -v
	@docker compose up -d postgres
	@echo -e "${GREEN}  ✓ PostgreSQL volume reset and service restarted${RESET}"
