package handler

import (
	"net/http"
	"strconv"

	"super-system/internal/service"

	"github.com/gin-gonic/gin"
)

type AssetHandler struct {
	userService *service.UserService
}

func NewAssetHandler(userService *service.UserService) *AssetHandler {
	return &AssetHandler{userService: userService}
}

func (h *AssetHandler) GetBalances(c *gin.Context) {
	userID := c.GetUint("user_id")

	balances, err := h.userService.GetUserBalances(userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, balances)
}

func (h *AssetHandler) GetBalance(c *gin.Context) {
	userID := c.GetUint("user_id")
	currency := c.Param("currency")

	balance, err := h.userService.GetUserBalance(userID, currency)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "balance not found"})
		return
	}

	c.JSON(http.StatusOK, balance)
}

// 以下为预留接口，实际实现需要对接支付渠道
type DepositRequest struct {
	Currency string  `json:"currency" binding:"required"`
	Amount   float64 `json:"amount" binding:"required,gt=0"`
}

type WithdrawRequest struct {
	Currency string  `json:"currency" binding:"required"`
	Amount   float64 `json:"amount" binding:"required,gt=0"`
	Address  string  `json:"address" binding:"required"`
}

func (h *AssetHandler) Deposit(c *gin.Context) {
	// TODO: 实现充值逻辑，对接支付渠道
	c.JSON(http.StatusNotImplemented, gin.H{"error": "deposit not implemented"})
}

func (h *AssetHandler) Withdraw(c *gin.Context) {
	// TODO: 实现提现逻辑，对接支付渠道
	c.JSON(http.StatusNotImplemented, gin.H{"error": "withdraw not implemented"})
}

// GetTransactions 获取资金流水
func (h *AssetHandler) GetTransactions(c *gin.Context) {
	_ = c.GetUint("user_id")
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "50"))
	_ = limit

	// TODO: 从 transaction repository 获取流水
	// 暂时返回空数组
	c.JSON(http.StatusOK, []interface{}{})
}
