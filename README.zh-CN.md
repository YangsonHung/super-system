# Super Exchange - 加密货币在线交易系统

**[English](README.md)** | **中文**

![UI 预览](docs/ui-view.jpg)

大型在线加密货币交易系统，支持用户注册登录、实时行情查看、交易下单、资产管理等功能。

## 技术栈

### 前端
- **Vite** - 构建工具
- **React 19** - UI 框架
- **TypeScript** - 类型安全
- **pnpm** - 包管理器
- **Zustand** - 状态管理
- **React Router** - 路由管理

### 后端
- **Go** - 编程语言
- **Gin** - Web 框架
- **GORM** - ORM 框架
- **PostgreSQL** - 数据库
- **JWT** - 用户认证

## 项目结构

```
super-system/
├── frontend/                 # 前端项目
│   ├── src/
│   │   ├── api/            # API 请求
│   │   ├── pages/          # 页面组件
│   │   ├── stores/         # 状态管理
│   │   ├── types/          # 类型定义
│   │   └── utils/          # 工具函数
│   └── dist/               # 构建产物
│
├── backend/                 # 后端项目
│   ├── cmd/                # 入口文件
│   └── internal/
│       ├── config/         # 配置
│       ├── handler/        # HTTP 处理
│       ├── service/        # 业务逻辑
│       ├── repository/     # 数据访问
│       ├── model/          # 数据模型
│       └── middleware/     # 中间件
│
└── docs/                   # 文档
    └── database.sql         # 数据库表结构
```

## 功能特性

- [x] 用户注册 / 登录 (JWT 认证)
- [x] 实时行情展示
- [x] K线数据查询
- [x] 限价/市价下单
- [x] 订单撤销
- [x] 资产管理 (余额查询)
- [x] 订单历史记录

## 快速开始

### 前置要求

- Node.js 18+
- Go 1.21+
- PostgreSQL 14+
- pnpm

### 1. 克隆项目

```bash
git clone <repository-url>
cd super-system
```

### 2. 启动 PostgreSQL

```bash
# 创建数据库
createdb trading

# 导入表结构
psql -d trading -f docs/database.sql
```

### 3. 启动后端

```bash
cd backend
go run ./cmd/main.go
```

服务将在 http://localhost:8080 启动

### 4. 启动前端

```bash
cd frontend
pnpm install
pnpm dev
```

访问 http://localhost:5173

## API 接口

### 认证模块
| 方法 | 路径 | 描述 |
|------|------|------|
| POST | /api/v1/auth/register | 用户注册 |
| POST | /api/v1/auth/login | 用户登录 |

### 市场模块
| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/v1/market/tickers | 所有交易对行情 |
| GET | /api/v1/market/ticker/:symbol | 单个交易对行情 |
| GET | /api/v1/market/kline | K线数据 |

### 交易模块 (需认证)
| 方法 | 路径 | 描述 |
|------|------|------|
| POST | /api/v1/trade/order | 下单 |
| POST | /api/v1/trade/cancel/:id | 撤单 |
| GET | /api/v1/trade/orders | 订单列表 |

### 资产模块 (需认证)
| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/v1/asset/balance | 余额列表 |
| GET | /api/v1/asset/balance/:currency | 单币种余额 |

## 环境变量

### 后端
```bash
SERVER_PORT=8080           # 服务端口
GIN_MODE=debug             # 运行模式
DB_HOST=localhost          # 数据库地址
DB_PORT=5432              # 数据库端口
DB_USER=yangsonhung       # 数据库用户
DB_PASSWORD=               # 数据库密码
DB_NAME=trading           # 数据库名称
DB_SSLMODE=disable        # SSL 模式
REDIS_HOST=localhost      # Redis 地址
REDIS_PORT=6379           # Redis 端口
JWT_SECRET=your-secret    # JWT 密钥
```

### 前端
```bash
VITE_API_BASE_URL=http://localhost:8080/api/v1
```

## 默认交易对

- BTC/USDT
- ETH/USDT
- SOL/USDT

## 开发说明

### 构建前端
```bash
cd frontend
pnpm build
```

### 编译后端
```bash
cd backend
go build -o bin/server ./cmd/main.go
```

## License

MIT
