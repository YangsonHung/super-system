# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Super Exchange is a cryptocurrency trading system with a React/TypeScript frontend and Go/Gin backend. It supports user authentication, real-time market data, order placement, and asset management.

## Common Commands

### Frontend
```bash
cd frontend
pnpm dev          # Start development server (port 5173)
pnpm build       # Build for production
pnpm lint        # Run ESLint
pnpm preview     # Preview production build
```

### Backend
```bash
cd backend
go run ./cmd/main.go           # Start server (port 8080)
go build -o bin/server ./cmd/main.go   # Build binary
go test ./...                  # Run tests
```

### Database
```bash
createdb trading              # Create database
psql -d trading -f docs/database.sql    # Initialize tables
```

## Architecture

### Backend (Go/Gin)

The backend follows a layered architecture:
- **Handler** (`internal/handler/`) - HTTP request handling, validation
- **Service** (`internal/service/`) - Business logic
- **Repository** (`internal/repository/`) - Data access layer
- **Model** (`internal/model/`) - Database models

**Key files:**
- `cmd/main.go` - Application entry point, router setup, dependency injection
- `internal/config/config.go` - Configuration via environment variables
- `internal/middleware/auth.go` - JWT authentication middleware
- `internal/service/order.go` - Order matching logic (simplified)

**API Routes:**
- `/api/v1/auth/*` - Authentication (register, login)
- `/api/v1/market/*` - Market data (public)
- `/api/v1/trade/*` - Trading (authenticated)
- `/api/v1/asset/*` - Asset management (authenticated)

### Frontend (React/TypeScript)

- **Pages**: Login, Register, Home (market), Trade, Assets, History
- **Stores**: `stores/auth.ts` (Zustand) - Authentication state
- **API**: `api/index.ts` - Axios instance with JWT interceptors
- **Routing**: `router.tsx` - Protected/public route guards

## Database

PostgreSQL with tables: users, user_balances, trading_pairs, orders, transactions. GORM handles auto-migration on startup.

## Environment

Default PostgreSQL user is `yangsonhung` (not `postgres`). Configure via environment variables:
- `DB_USER`, `DB_PASSWORD`, `DB_NAME`
- `SERVER_PORT`, `JWT_SECRET`
