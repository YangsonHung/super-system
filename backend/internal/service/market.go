package service

import (
	"super-system/internal/model"
	"super-system/internal/repository"
	"time"
)

type MarketService struct {
	pairRepo *repository.TradingPairRepository
}

func NewMarketService(pairRepo *repository.TradingPairRepository) *MarketService {
	return &MarketService{pairRepo: pairRepo}
}

// 模拟市场数据（实际应该对接交易所API）
var mockTickers = map[string]*model.Ticker{
	"BTC/USDT": {Symbol: "BTC/USDT", Price: 45000.00, Change24h: 2.5, High24h: 46000.00, Low24h: 44000.00, Volume24h: 12500.5},
	"ETH/USDT": {Symbol: "ETH/USDT", Price: 2800.00, Change24h: 1.8, High24h: 2900.00, Low24h: 2700.00, Volume24h: 85000.2},
	"SOL/USDT": {Symbol: "SOL/USDT", Price: 120.00, Change24h: -0.5, High24h: 125.00, Low24h: 118.00, Volume24h: 250000.8},
}

func (s *MarketService) GetAllTickers() []*model.Ticker {
	var result []*model.Ticker
	for _, ticker := range mockTickers {
		// 模拟价格波动
		ticker.Price = ticker.Price * (1 + (float64(time.Now().Unix()%100)-50)/10000)
		result = append(result, ticker)
	}
	return result
}

func (s *MarketService) GetTickerBySymbol(symbol string) (*model.Ticker, error) {
	if ticker, ok := mockTickers[symbol]; ok {
		// 模拟价格波动
		ticker.Price = ticker.Price * (1 + (float64(time.Now().Unix()%100)-50)/10000)
		return ticker, nil
	}
	return nil, nil
}

func (s *MarketService) GetKLines(symbol string, interval string, limit int) []model.KLine {
	// 生成模拟K线数据
	klines := make([]model.KLine, 0)
	if limit <= 0 {
		limit = 100
	}

	basePrice := 45000.0
	if symbol == "ETH/USDT" {
		basePrice = 2800.0
	} else if symbol == "SOL/USDT" {
		basePrice = 120.0
	}

	now := time.Now()
	for i := limit - 1; i >= 0; i-- {
		ts := now.Add(-time.Duration(i) * time.Minute).Unix()
		open := basePrice * (1 + (float64(i%10)-5)/100)
		close := basePrice * (1 + (float64((i+1)%10)-5)/100)
		high := open
		if close > high {
			high = close
		}
		low := open
		if close < low {
			low = close
		}
		volume := 100 + float64(i%50)

		klines = append(klines, model.KLine{
			Time:   ts,
			Open:   open,
			High:   high,
			Low:    low,
			Close:  close,
			Volume: volume,
		})
	}

	return klines
}

func (s *MarketService) GetTradingPairs() ([]model.TradingPair, error) {
	return s.pairRepo.FindAll()
}
