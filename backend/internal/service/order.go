package service

import (
	"errors"
	"fmt"
	"super-system/internal/model"
	"super-system/internal/repository"

	"github.com/google/uuid"
)

type OrderService struct {
	orderRepo       *repository.OrderRepository
	balanceRepo     *repository.BalanceRepository
	pairRepo        *repository.TradingPairRepository
	transactionRepo *repository.TransactionRepository
}

func NewOrderService(
	orderRepo *repository.OrderRepository,
	balanceRepo *repository.BalanceRepository,
	pairRepo *repository.TradingPairRepository,
	transactionRepo *repository.TransactionRepository,
) *OrderService {
	return &OrderService{
		orderRepo:       orderRepo,
		balanceRepo:     balanceRepo,
		pairRepo:        pairRepo,
		transactionRepo: transactionRepo,
	}
}

type CreateOrderRequest struct {
	UserID   uint    `json:"user_id"`
	Symbol   string  `json:"symbol"`
	Side     int     `json:"side"` // 1:买入 2:卖出
	Type     int     `json:"type"` // 1:限价 2:市价
	Price    float64 `json:"price"`
	Amount   float64 `json:"amount"`
}

func (s *OrderService) CreateOrder(req *CreateOrderRequest) (*model.Order, error) {
	// 获取交易对
	pair, err := s.pairRepo.FindBySymbol(req.Symbol)
	if err != nil {
		return nil, errors.New("trading pair not found")
	}

	// 验证最小交易量
	if req.Amount < pair.MinAmount {
		return nil, fmt.Errorf("amount must be greater than %f", pair.MinAmount)
	}

	// 限价单需要价格
	if req.Type == 1 && req.Price <= 0 {
		return nil, errors.New("price is required for limit order")
	}

	// 计算需要的保证金
	var requiredAmount float64
	if req.Side == 1 {
		// 买入：用 USDT 买入 BTC
		if req.Type == 1 {
			requiredAmount = req.Price * req.Amount
		} else {
			// 市价单使用当前价格（这里简化处理）
			requiredAmount = 0.01 * req.Amount
		}
		// 检查 USDT 余额
		balance, err := s.balanceRepo.GetByUserAndCurrency(req.UserID, pair.QuoteCurrency)
		if err != nil || balance.Available < requiredAmount {
			return nil, errors.New("insufficient balance")
		}
		// 冻结 USDT
		err = s.balanceRepo.FreezeBalance(req.UserID, pair.QuoteCurrency, requiredAmount)
		if err != nil {
			return nil, errors.New("failed to freeze balance")
		}
	} else {
		// 卖出：检查 BTC 余额
		balance, err := s.balanceRepo.GetByUserAndCurrency(req.UserID, pair.BaseCurrency)
		if err != nil || balance.Available < req.Amount {
			return nil, errors.New("insufficient balance")
		}
		// 冻结 BTC
		err = s.balanceRepo.FreezeBalance(req.UserID, pair.BaseCurrency, req.Amount)
		if err != nil {
			return nil, errors.New("failed to freeze balance")
		}
	}

	// 创建订单
	order := &model.Order{
		UserID:    req.UserID,
		PairID:    pair.ID,
		OrderNo:   uuid.New().String(),
		Side:      req.Side,
		Type:      req.Type,
		Price:     req.Price,
		Amount:    req.Amount,
		Status:    1, // 待成交
	}

	err = s.orderRepo.Create(order)
	if err != nil {
		// 回滚冻结
		if req.Side == 1 {
			s.balanceRepo.UnfreezeBalance(req.UserID, pair.QuoteCurrency, requiredAmount)
		} else {
			s.balanceRepo.UnfreezeBalance(req.UserID, pair.BaseCurrency, req.Amount)
		}
		return nil, err
	}

	return order, nil
}

func (s *OrderService) CancelOrder(orderID, userID uint) error {
	order, err := s.orderRepo.FindByID(orderID)
	if err != nil {
		return errors.New("order not found")
	}

	if order.UserID != userID {
		return errors.New("unauthorized")
	}

	if order.Status != 1 && order.Status != 2 {
		return errors.New("order cannot be cancelled")
	}

	// 获取交易对
	pair, _ := s.pairRepo.FindByID(order.PairID)

	// 解冻资金
	if order.Side == 1 {
		// 买入：解冻 USDT
		frozenAmount := order.Amount - order.FilledAmount
		if order.Type == 1 {
			frozenAmount = (order.Amount - order.FilledAmount) * order.Price
		}
		if frozenAmount > 0 {
			s.balanceRepo.UnfreezeBalance(userID, pair.QuoteCurrency, frozenAmount)
		}
	} else {
		// 卖出：解冻 BTC
		frozenAmount := order.Amount - order.FilledAmount
		if frozenAmount > 0 {
			s.balanceRepo.UnfreezeBalance(userID, pair.BaseCurrency, frozenAmount)
		}
	}

	return s.orderRepo.UpdateStatus(orderID, 4)
}

func (s *OrderService) GetUserOrders(userID uint, limit int) ([]model.Order, error) {
	return s.orderRepo.FindByUserID(userID, limit)
}

func (s *OrderService) GetOrderByID(orderID uint) (*model.Order, error) {
	return s.orderRepo.FindByID(orderID)
}

// 模拟订单撮合（简化版本）
func (s *OrderService) MatchOrder(orderID uint) error {
	order, err := s.orderRepo.FindByID(orderID)
	if err != nil {
		return err
	}

	if order.Status != 1 && order.Status != 2 {
		return errors.New("order already processed")
	}

	// 模拟成交
	filledAmount := order.Amount - order.FilledAmount
	filledValue := filledAmount * order.Price
	fee := filledValue * 0.001 // 0.1% 手续费

	// 更新订单状态
	status := 3 // 已完成
	if order.Amount > filledAmount {
		status = 2 // 部分成交
	}

	err = s.orderRepo.UpdateFilledAmount(orderID, order.FilledAmount+filledAmount, order.FilledValue+filledValue, order.Fee+fee, status)
	if err != nil {
		return err
	}

	// 获取交易对
	pair, _ := s.pairRepo.FindByID(order.PairID)

	// 更新余额
	if order.Side == 1 {
		// 买入：扣除 USDT，增加 BTC
		s.balanceRepo.DeductBalance(order.UserID, pair.QuoteCurrency, filledValue+fee)
		s.balanceRepo.AddBalance(order.UserID, pair.BaseCurrency, filledAmount)
	} else {
		// 卖出：扣除 BTC，增加 USDT
		s.balanceRepo.DeductBalance(order.UserID, pair.BaseCurrency, filledAmount)
		s.balanceRepo.AddBalance(order.UserID, pair.QuoteCurrency, filledValue-fee)
	}

	// 记录交易流水
	tx := &model.Transaction{
		UserID:       order.UserID,
		Currency:     pair.QuoteCurrency,
		Type:         4, // 交易入账
		Amount:       filledValue - fee,
		Fee:          fee,
		BalanceAfter: 0, // 简化处理
		Remark:       fmt.Sprintf("Order %s filled", order.OrderNo),
		Status:       2,
	}
	s.transactionRepo.Create(tx)

	return nil
}
