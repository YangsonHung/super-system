package repository

import (
	"super-system/internal/model"

	"gorm.io/gorm"
)

type TradingPairRepository struct {
	db *gorm.DB
}

func NewTradingPairRepository(db *gorm.DB) *TradingPairRepository {
	return &TradingPairRepository{db: db}
}

func (r *TradingPairRepository) FindAll() ([]model.TradingPair, error) {
	var pairs []model.TradingPair
	err := r.db.Where("status = ?", 1).Find(&pairs).Error
	return pairs, err
}

func (r *TradingPairRepository) FindByID(id uint) (*model.TradingPair, error) {
	var pair model.TradingPair
	err := r.db.First(&pair, id).Error
	if err != nil {
		return nil, err
	}
	return &pair, nil
}

func (r *TradingPairRepository) FindBySymbol(symbol string) (*model.TradingPair, error) {
	var pair model.TradingPair
	err := r.db.Where("symbol = ?", symbol).First(&pair).Error
	if err != nil {
		return nil, err
	}
	return &pair, nil
}

func (r *TradingPairRepository) Create(pair *model.TradingPair) error {
	return r.db.Create(pair).Error
}

func (r *TradingPairRepository) Update(pair *model.TradingPair) error {
	return r.db.Save(pair).Error
}
