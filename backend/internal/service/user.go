package service

import (
	"errors"
	"super-system/internal/model"
	"super-system/internal/repository"
	"time"

	"gorm.io/gorm"
)

type UserService struct {
	userRepo    *repository.UserRepository
	balanceRepo *repository.BalanceRepository
}

func NewUserService(userRepo *repository.UserRepository, balanceRepo *repository.BalanceRepository) *UserService {
	return &UserService{
		userRepo:    userRepo,
		balanceRepo: balanceRepo,
	}
}

func (s *UserService) Register(email, username, password string) (*model.User, error) {
	// 检查邮箱是否已存在
	existing, _ := s.userRepo.FindByEmail(email)
	if existing != nil {
		return nil, errors.New("email already exists")
	}

	// 检查用户名是否已存在
	existing, _ = s.userRepo.FindByUsername(username)
	if existing != nil {
		return nil, errors.New("username already exists")
	}

	// 创建用户
	user := &model.User{
		Email:        email,
		Username:     username,
		PasswordHash: password, // 实际应该加密
		Status:       1,
		KYCLevel:     0,
	}

	err := s.userRepo.Create(user)
	if err != nil {
		return nil, err
	}

	// 创建默认余额 (USDT)
	defaultBalances := []string{"USDT", "BTC", "ETH"}
	for _, currency := range defaultBalances {
		balance := &model.UserBalance{
			UserID:    user.ID,
			Currency:  currency,
			Available: 0,
			Frozen:    0,
		}
		s.balanceRepo.Create(balance)
	}

	return user, nil
}

func (s *UserService) GetUserByID(id uint) (*model.User, error) {
	return s.userRepo.FindByID(id)
}

func (s *UserService) GetUserByEmail(email string) (*model.User, error) {
	return s.userRepo.FindByEmail(email)
}

func (s *UserService) GetUserBalances(userID uint) ([]model.UserBalance, error) {
	return s.balanceRepo.GetByUserID(userID)
}

func (s *UserService) GetUserBalance(userID uint, currency string) (*model.UserBalance, error) {
	return s.balanceRepo.GetByUserAndCurrency(userID, currency)
}

// 初始化数据库并添加默认交易对
func (s *UserService) InitDefaultData(db *gorm.DB) error {
	// 创建默认交易对
	defaultPairs := []model.TradingPair{
		{Symbol: "BTC/USDT", BaseCurrency: "BTC", QuoteCurrency: "USDT", PricePrecision: 2, AmountPrecision: 6, MinAmount: 0.0001, Status: 1},
		{Symbol: "ETH/USDT", BaseCurrency: "ETH", QuoteCurrency: "USDT", PricePrecision: 2, AmountPrecision: 6, MinAmount: 0.001, Status: 1},
		{Symbol: "SOL/USDT", BaseCurrency: "SOL", QuoteCurrency: "USDT", PricePrecision: 3, AmountPrecision: 4, MinAmount: 0.01, Status: 1},
	}

	for _, pair := range defaultPairs {
		var existing model.TradingPair
		if err := db.Where("symbol = ?", pair.Symbol).First(&existing).Error; err == gorm.ErrRecordNotFound {
			pair.CreatedAt = time.Now()
			db.Create(&pair)
		}
	}
	return nil
}
