package repository

import (
	"super-system/internal/model"

	"gorm.io/gorm"
)

type BalanceRepository struct {
	db *gorm.DB
}

func NewBalanceRepository(db *gorm.DB) *BalanceRepository {
	return &BalanceRepository{db: db}
}

func (r *BalanceRepository) GetByUserAndCurrency(userID uint, currency string) (*model.UserBalance, error) {
	var balance model.UserBalance
	err := r.db.Where("user_id = ? AND currency = ?", userID, currency).First(&balance).Error
	if err != nil {
		return nil, err
	}
	return &balance, nil
}

func (r *BalanceRepository) GetByUserID(userID uint) ([]model.UserBalance, error) {
	var balances []model.UserBalance
	err := r.db.Where("user_id = ?", userID).Find(&balances).Error
	return balances, err
}

func (r *BalanceRepository) Create(balance *model.UserBalance) error {
	return r.db.Create(balance).Error
}

func (r *BalanceRepository) Update(balance *model.UserBalance) error {
	return r.db.Save(balance).Error
}

func (r *BalanceRepository) UpdateBalance(userID uint, currency string, available, frozen float64) error {
	return r.db.Model(&model.UserBalance{}).
		Where("user_id = ? AND currency = ?", userID, currency).
		Updates(map[string]interface{}{
			"available": available,
			"frozen":    frozen,
		}).Error
}

// 冻结资金
func (r *BalanceRepository) FreezeBalance(userID uint, currency string, amount float64) error {
	return r.db.Model(&model.UserBalance{}).
		Where("user_id = ? AND currency = ? AND available >= ?", userID, currency, amount).
		Updates(map[string]interface{}{
			"available": gorm.Expr("available - ?", amount),
			"frozen":    gorm.Expr("frozen + ?", amount),
		}).Error
}

// 解冻资金
func (r *BalanceRepository) UnfreezeBalance(userID uint, currency string, amount float64) error {
	return r.db.Model(&model.UserBalance{}).
		Where("user_id = ? AND currency = ? AND frozen >= ?", userID, currency, amount).
		Updates(map[string]interface{}{
			"available": gorm.Expr("available + ?", amount),
			"frozen":    gorm.Expr("frozen - ?", amount),
		}).Error
}

// 扣减资金
func (r *BalanceRepository) DeductBalance(userID uint, currency string, amount float64) error {
	return r.db.Model(&model.UserBalance{}).
		Where("user_id = ? AND currency = ? AND (available + frozen) >= ?", userID, currency, amount).
		Updates(map[string]interface{}{
			"frozen": gorm.Expr("frozen - ?", amount),
		}).Error
}

// 增加资金
func (r *BalanceRepository) AddBalance(userID uint, currency string, amount float64) error {
	return r.db.Model(&model.UserBalance{}).
		Where("user_id = ? AND currency = ?", userID, currency).
		Update("available", gorm.Expr("available + ?", amount)).Error
}
