import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import type { AuthResponse, User, Ticker, KLine, TradingPair, Order, UserBalance, CreateOrderRequest } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器 - 添加 Token
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 响应拦截器 - 处理错误
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// 认证
export const authAPI = {
  register: (data: { email: string; username: string; password: string }) =>
    api.post<AuthResponse>('/auth/register', data),

  login: (data: { email: string; password: string }) =>
    api.post<AuthResponse>('/auth/login', data),

  getCurrentUser: () => api.get<User>('/user'),
};

// 市场数据
export const marketAPI = {
  getTickers: () => api.get<Ticker[]>('/market/tickers'),

  getTicker: (symbol: string) => api.get<Ticker>(`/market/ticker/${symbol}`),

  getKLines: (symbol: string, interval?: string, limit?: number) =>
    api.get<KLine[]>('/market/kline', {
      params: { symbol, interval, limit },
    }),

  getTradingPairs: () => api.get<TradingPair[]>('/market/pairs'),
};

// 交易
export const tradeAPI = {
  createOrder: (data: CreateOrderRequest) => api.post<Order>('/trade/order', data),

  cancelOrder: (id: number) => api.post(`/trade/cancel/${id}`),

  getOrders: (limit?: number) => api.get<Order[]>('/trade/orders', { params: { limit } }),

  getOrder: (id: number) => api.get<Order>(`/trade/order/${id}`),
};

// 资产
export const assetAPI = {
  getBalances: () => api.get<UserBalance[]>('/asset/balance'),

  getBalance: (currency: string) => api.get<UserBalance>(`/asset/balance/${currency}`),

  getTransactions: (limit?: number) =>
    api.get('/asset/transactions', { params: { limit } }),
};

export default api;
