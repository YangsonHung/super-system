-- 加密货币交易系统数据库表结构

-- 用户表
CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    status SMALLINT DEFAULT 1,  -- 1:正常 2:禁用
    kyc_level SMALLINT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 用户资产表
CREATE TABLE IF NOT EXISTS user_balances (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    currency VARCHAR(20) NOT NULL,
    available DECIMAL(20, 8) DEFAULT 0,
    frozen DECIMAL(20, 8) DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, currency)
);

-- 交易对表
CREATE TABLE IF NOT EXISTS trading_pairs (
    id BIGSERIAL PRIMARY KEY,
    symbol VARCHAR(20) UNIQUE NOT NULL,
    base_currency VARCHAR(20) NOT NULL,
    quote_currency VARCHAR(20) NOT NULL,
    price_precision SMALLINT DEFAULT 2,
    amount_precision SMALLINT DEFAULT 6,
    min_amount DECIMAL(20, 8) DEFAULT 0.0001,
    status SMALLINT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 订单表
CREATE TABLE IF NOT EXISTS orders (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    pair_id BIGINT NOT NULL REFERENCES trading_pairs(id),
    order_no VARCHAR(50) UNIQUE NOT NULL,
    side SMALLINT NOT NULL,       -- 1:买入 2:卖出
    type SMALLINT NOT NULL,       -- 1:限价 2:市价
    price DECIMAL(20, 8),
    amount DECIMAL(20, 8) NOT NULL,
    filled_amount DECIMAL(20, 8) DEFAULT 0,
    filled_value DECIMAL(20, 8) DEFAULT 0,
    fee DECIMAL(20, 8) DEFAULT 0,
    status SMALLINT DEFAULT 1,    -- 1:待成交 2:部分成交 3:已完成 4:已取消 5:已拒绝
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 资金流水表
CREATE TABLE IF NOT EXISTS transactions (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    currency VARCHAR(20) NOT NULL,
    type SMALLINT NOT NULL,       -- 1:充值 2:提现 3:交易扣款 4:交易入账
    amount DECIMAL(20, 8) NOT NULL,
    fee DECIMAL(20, 8) DEFAULT 0,
    balance_after DECIMAL(20, 8) NOT NULL,
    remark VARCHAR(255),
    tx_hash VARCHAR(100),
    status SMALLINT DEFAULT 1,    -- 1:处理中 2:成功 3:失败
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 索引
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_pair_id ON orders(pair_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_created_at ON transactions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_user_balances_user_id ON user_balances(user_id);

-- 默认交易对数据
INSERT INTO trading_pairs (symbol, base_currency, quote_currency, price_precision, amount_precision, min_amount, status)
VALUES
    ('BTC/USDT', 'BTC', 'USDT', 2, 6, 0.0001, 1),
    ('ETH/USDT', 'ETH', 'USDT', 2, 6, 0.001, 1),
    ('SOL/USDT', 'SOL', 'USDT', 3, 4, 0.01, 1)
ON CONFLICT (symbol) DO NOTHING;
