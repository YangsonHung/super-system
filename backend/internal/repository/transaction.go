package repository

import (
	"super-system/internal/model"

	"gorm.io/gorm"
)

type TransactionRepository struct {
	db *gorm.DB
}

func NewTransactionRepository(db *gorm.DB) *TransactionRepository {
	return &TransactionRepository{db: db}
}

func (r *TransactionRepository) Create(tx *model.Transaction) error {
	return r.db.Create(tx).Error
}

func (r *TransactionRepository) FindByUserID(userID uint, limit int) ([]model.Transaction, error) {
	var txs []model.Transaction
	query := r.db.Where("user_id = ?", userID).Order("created_at DESC")
	if limit > 0 {
		query = query.Limit(limit)
	}
	err := query.Find(&txs).Error
	return txs, err
}

func (r *TransactionRepository) FindByID(id uint) (*model.Transaction, error) {
	var tx model.Transaction
	err := r.db.First(&tx, id).Error
	if err != nil {
		return nil, err
	}
	return &tx, nil
}

func (r *TransactionRepository) UpdateStatus(id uint, status int) error {
	return r.db.Model(&model.Transaction{}).Where("id = ?", id).Update("status", status).Error
}
