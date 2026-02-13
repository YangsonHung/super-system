export interface User {
  id: number;
  email: string;
  username: string;
  status: number;
  kyc_level: number;
  created_at: string;
  updated_at: string;
}

export interface Ticker {
  symbol: string;
  price: number;
  change_24h: number;
  high_24h: number;
  low_24h: number;
  volume_24h: number;
}

export interface KLine {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface TradingPair {
  id: number;
  symbol: string;
  base_currency: string;
  quote_currency: string;
  price_precision: number;
  amount_precision: number;
  min_amount: number;
  status: number;
  created_at: string;
}

export interface Order {
  id: number;
  user_id: number;
  pair_id: number;
  order_no: string;
  side: number; // 1:买入 2:卖出
  type: number; // 1:限价 2:市价
  price: number;
  amount: number;
  filled_amount: number;
  filled_value: number;
  fee: number;
  status: number; // 1:待成交 2:部分成交 3:已完成 4:已取消 5:已拒绝
  created_at: string;
  updated_at: string;
}

export interface UserBalance {
  id: number;
  user_id: number;
  currency: string;
  available: number;
  frozen: number;
  updated_at: string;
}

export interface Transaction {
  id: number;
  user_id: number;
  currency: string;
  type: number;
  amount: number;
  fee: number;
  balance_after: number;
  remark: string;
  tx_hash: string;
  status: number;
  created_at: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface CreateOrderRequest {
  symbol: string;
  side: number;
  type: number;
  price: number;
  amount: number;
}
