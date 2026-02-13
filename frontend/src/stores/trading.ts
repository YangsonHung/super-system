import { create } from 'zustand';
import type { Ticker, TradingPair } from '../types';

interface TradingState {
  tickers: Ticker[];
  tradingPairs: TradingPair[];
  selectedPair: TradingPair | null;
  currentTicker: Ticker | null;
  setTickers: (tickers: Ticker[]) => void;
  setTradingPairs: (pairs: TradingPair[]) => void;
  selectPair: (pair: TradingPair) => void;
  setCurrentTicker: (ticker: Ticker | null) => void;
}

export const useTradingStore = create<TradingState>((set) => ({
  tickers: [],
  tradingPairs: [],
  selectedPair: null,
  currentTicker: null,
  setTickers: (tickers) => set({ tickers }),
  setTradingPairs: (pairs) => set({ tradingPairs: pairs }),
  selectPair: (pair) => set({ selectedPair: pair }),
  setCurrentTicker: (ticker) => set({ currentTicker: ticker }),
}));
