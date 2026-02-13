package model

import (
	"time"

	"gorm.io/gorm"
)

type User struct {
	ID           uint           `gorm:"primaryKey" json:"id"`
	Email        string         `gorm:"uniqueIndex;size:255;not null" json:"email"`
	Username     string         `gorm:"uniqueIndex;size:100;not null" json:"username"`
	PasswordHash string        `gorm:"size:255;not null" json:"-"`
	Status       int            `gorm:"default:1" json:"status"` // 1:正常 2:禁用
	KYCLevel     int            `gorm:"default:0" json:"kyc_level"`
	CreatedAt    time.Time      `json:"created_at"`
	UpdatedAt    time.Time      `json:"updated_at"`
	DeletedAt    gorm.DeletedAt `gorm:"index" json:"-"`
}

type TradingPair struct {
	ID              uint      `gorm:"primaryKey" json:"id"`
	Symbol          string    `gorm:"uniqueIndex;size:20;not null" json:"symbol"` // BTC/USDT
	BaseCurrency    string    `gorm:"size:20;not null" json:"base_currency"`      // BTC
	QuoteCurrency   string    `gorm:"size:20;not null" json:"quote_currency"`      // USDT
	PricePrecision  int       `gorm:"default:2" json:"price_precision"`
	AmountPrecision int       `gorm:"default:6" json:"amount_precision"`
	MinAmount       float64   `gorm:"default:0.0001" json:"min_amount"`
	Status          int       `gorm:"default:1" json:"status"` // 1:上线 2:下线
	CreatedAt       time.Time `json:"created_at"`
}

type UserBalance struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	UserID    uint      `gorm:"index;not null" json:"user_id"`
	Currency  string    `gorm:"size:20;not null" json:"currency"` // USDT, BTC, ETH
	Available float64   `gorm:"default:0" json:"available"`
	Frozen    float64   `gorm:"default:0" json:"frozen"`
	UpdatedAt time.Time `json:"updated_at"`
}

type Order struct {
	ID           uint      `gorm:"primaryKey" json:"id"`
	UserID       uint      `gorm:"index;not null" json:"user_id"`
	PairID       uint      `gorm:"index;not null" json:"pair_id"`
	OrderNo      string    `gorm:"uniqueIndex;size:50;not null" json:"order_no"`
	Side         int       `gorm:"not null" json:"side"`         // 1:买入 2:卖出
	Type         int       `gorm:"not null" json:"type"`         // 1:限价 2:市价
	Price        float64   `json:"price"`
	Amount        float64   `gorm:"not null" json:"amount"`
	FilledAmount  float64   `gorm:"default:0" json:"filled_amount"`
	FilledValue   float64   `gorm:"default:0" json:"filled_value"`
	Fee          float64   `gorm:"default:0" json:"fee"`
	Status       int       `gorm:"default:1" json:"status"` // 1:待成交 2:部分成交 3:已完成 4:已取消 5:已拒绝
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

type Transaction struct {
	ID           uint      `gorm:"primaryKey" json:"id"`
	UserID       uint      `gorm:"index;not null" json:"user_id"`
	Currency     string    `gorm:"size:20;not null" json:"currency"`
	Type         int       `gorm:"not null" json:"type"` // 1:充值 2:提现 3:交易扣款 4:交易入账
	Amount       float64   `gorm:"not null" json:"amount"`
	Fee          float64   `gorm:"default:0" json:"fee"`
	BalanceAfter float64   `gorm:"not null" json:"balance_after"`
	Remark       string    `gorm:"size:255" json:"remark"`
	TxHash       string    `gorm:"size:100" json:"tx_hash"`
	Status       int       `gorm:"default:1" json:"status"` // 1:处理中 2:成功 3:失败
	CreatedAt    time.Time `json:"created_at"`
}

// 行情相关模型
type Ticker struct {
	Symbol    string  `json:"symbol"`
	Price     float64 `json:"price"`
	Change24h float64 `json:"change_24h"`
	High24h   float64 `json:"high_24h"`
	Low24h    float64 `json:"low_24h"`
	Volume24h float64 `json:"volume_24h"`
}

type KLine struct {
	Time     int64   `json:"time"`
	Open     float64 `json:"open"`
	High     float64 `json:"high"`
	Low      float64 `json:"low"`
	Close    float64 `json:"close"`
	Volume   float64 `json:"volume"`
}
