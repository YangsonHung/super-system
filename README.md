# Super Exchange - Cryptocurrency Trading System

**English** | [中文](README.zh-CN.md)

![UI Preview](docs/ui-view.jpg)

A large-scale online cryptocurrency trading system with user registration, real-time market data, order placement, and asset management.

## Tech Stack

### Frontend
- **Vite** - Build tool
- **React 19** - UI framework
- **TypeScript** - Type safety
- **pnpm** - Package manager
- **Zustand** - State management
- **React Router** - Routing

### Backend
- **Go** - Programming language
- **Gin** - Web framework
- **GORM** - ORM framework
- **PostgreSQL** - Database
- **JWT** - Authentication

## Project Structure

```
super-system/
├── frontend/                 # Frontend project
│   ├── src/
│   │   ├── api/            # API requests
│   │   ├── pages/          # Page components
│   │   ├── stores/         # State management
│   │   ├── types/          # Type definitions
│   │   └── utils/          # Utilities
│   └── dist/               # Build output
│
├── backend/                 # Backend project
│   ├── cmd/                # Entry point
│   └── internal/
│       ├── config/         # Configuration
│       ├── handler/        # HTTP handlers
│       ├── service/        # Business logic
│       ├── repository/     # Data access
│       ├── model/          # Data models
│       └── middleware/     # Middleware
│
└── docs/                   # Documentation
    └── database.sql        # Database schema
```

## Features

- [x] User Registration / Login (JWT)
- [x] Real-time market data
- [x] K-line chart data
- [x] Limit/Market orders
- [x] Order cancellation
- [x] Asset management (balance)
- [x] Order history

## Quick Start

### Prerequisites

- Node.js 18+
- Go 1.21+
- PostgreSQL 14+
- pnpm

### 1. Clone the Project

```bash
git clone <repository-url>
cd super-system
```

### 2. Start PostgreSQL

```bash
# Create database
createdb trading

# Initialize schema
psql -d trading -f docs/database.sql
```

### 3. Start Backend

```bash
cd backend
go run ./cmd/main.go
```

Server runs at http://localhost:8080

### 4. Start Frontend

```bash
cd frontend
pnpm install
pnpm dev
```

Access at http://localhost:5173

## API Endpoints

### Authentication
| Method | Path | Description |
|--------|------|-------------|
| POST | /api/v1/auth/register | User registration |
| POST | /api/v1/auth/login | User login |

### Market
| Method | Path | Description |
|--------|------|-------------|
| GET | /api/v1/market/tickers | All tickers |
| GET | /api/v1/market/ticker/:symbol | Single ticker |
| GET | /api/v1/market/kline | K-line data |

### Trading (Authenticated)
| Method | Path | Description |
|--------|------|-------------|
| POST | /api/v1/trade/order | Place order |
| POST | /api/v1/trade/cancel/:id | Cancel order |
| GET | /api/v1/trade/orders | Order list |

### Assets (Authenticated)
| Method | Path | Description |
|--------|------|-------------|
| GET | /api/v1/asset/balance | Balance list |
| GET | /api/v1/asset/balance/:currency | Single balance |

## Environment Variables

### Backend
```bash
SERVER_PORT=8080           # Server port
GIN_MODE=debug             # Run mode
DB_HOST=localhost         # Database host
DB_PORT=5432              # Database port
DB_USER=yangsonhung       # Database user
DB_PASSWORD=              # Database password
DB_NAME=trading          # Database name
DB_SSLMODE=disable        # SSL mode
REDIS_HOST=localhost      # Redis host
REDIS_PORT=6379          # Redis port
JWT_SECRET=your-secret   # JWT secret
```

### Frontend
```bash
VITE_API_BASE_URL=http://localhost:8080/api/v1
```

## Default Trading Pairs

- BTC/USDT
- ETH/USDT
- SOL/USDT

## Development

### Build Frontend
```bash
cd frontend
pnpm build
```

### Build Backend
```bash
cd backend
go build -o bin/server ./cmd/main.go
```

## License

MIT
