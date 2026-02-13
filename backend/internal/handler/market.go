package handler

import (
	"net/http"
	"strconv"

	"super-system/internal/service"

	"github.com/gin-gonic/gin"
)

type MarketHandler struct {
	marketService *service.MarketService
}

func NewMarketHandler(marketService *service.MarketService) *MarketHandler {
	return &MarketHandler{marketService: marketService}
}

func (h *MarketHandler) GetTickers(c *gin.Context) {
	tickers := h.marketService.GetAllTickers()
	c.JSON(http.StatusOK, tickers)
}

func (h *MarketHandler) GetTicker(c *gin.Context) {
	symbol := c.Param("symbol")
	ticker, err := h.marketService.GetTickerBySymbol(symbol)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	if ticker == nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "ticker not found"})
		return
	}

	c.JSON(http.StatusOK, ticker)
}

func (h *MarketHandler) GetKLines(c *gin.Context) {
	symbol := c.Query("symbol")
	interval := c.DefaultQuery("interval", "1m")
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "100"))

	if symbol == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "symbol is required"})
		return
	}

	klines := h.marketService.GetKLines(symbol, interval, limit)
	c.JSON(http.StatusOK, klines)
}

func (h *MarketHandler) GetTradingPairs(c *gin.Context) {
	pairs, err := h.marketService.GetTradingPairs()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, pairs)
}
