package main

import (
	"fmt"
	"log"

	"super-system/internal/config"
	"super-system/internal/handler"
	"super-system/internal/middleware"
	"super-system/internal/model"
	"super-system/internal/repository"
	"super-system/internal/service"

	"github.com/gin-gonic/gin"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

func main() {
	// 加载配置
	cfg := config.Load()

	// 初始化数据库
	dsn := fmt.Sprintf(
		"host=%s port=%s user=%s password=%s dbname=%s sslmode=%s",
		cfg.Database.Host,
		cfg.Database.Port,
		cfg.Database.User,
		cfg.Database.Password,
		cfg.Database.DBName,
		cfg.Database.SSLMode,
	)

	db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}

	// 自动迁移表
	db.AutoMigrate(
		&model.User{},
		&model.UserBalance{},
		&model.TradingPair{},
		&model.Order{},
		&model.Transaction{},
	)

	// 初始化 Repository
	userRepo := repository.NewUserRepository(db)
	balanceRepo := repository.NewBalanceRepository(db)
	orderRepo := repository.NewOrderRepository(db)
	pairRepo := repository.NewTradingPairRepository(db)
	transactionRepo := repository.NewTransactionRepository(db)

	// 初始化 Service
	userService := service.NewUserService(userRepo, balanceRepo)
	orderService := service.NewOrderService(orderRepo, balanceRepo, pairRepo, transactionRepo)
	marketService := service.NewMarketService(pairRepo)

	// 初始化默认数据
	userService.InitDefaultData(db)

	// 初始化 Handler
	authHandler := handler.NewAuthHandler(userService, &cfg.JWT)
	tradeHandler := handler.NewTradeHandler(orderService)
	marketHandler := handler.NewMarketHandler(marketService)
	assetHandler := handler.NewAssetHandler(userService)

	// 初始化中间件
	authMiddleware := middleware.NewAuthMiddleware(cfg.JWT.Secret)

	// 初始化 Gin
	gin.SetMode(cfg.Server.Mode)
	r := gin.Default()

	// 添加 CORS 中间件
	r.Use(middleware.CORSMiddleware())

	// 健康检查
	r.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok"})
	})

	// API 路由
	api := r.Group("/api/v1")
	{
		// 公开接口
		auth := api.Group("/auth")
		{
			auth.POST("/register", authHandler.Register)
			auth.POST("/login", authHandler.Login)
		}

		// 市场数据（无需登录）
		market := api.Group("/market")
		{
			market.GET("/tickers", marketHandler.GetTickers)
			market.GET("/ticker/:symbol", marketHandler.GetTicker)
			market.GET("/kline", marketHandler.GetKLines)
			market.GET("/pairs", marketHandler.GetTradingPairs)
		}

		// 需要认证的接口
		protected := api.Group("")
		protected.Use(authMiddleware.AuthRequired())
		{
			// 用户
			protected.GET("/user", authHandler.GetCurrentUser)

			// 交易
			trade := protected.Group("/trade")
			{
				trade.POST("/order", tradeHandler.CreateOrder)
				trade.POST("/cancel/:id", tradeHandler.CancelOrder)
				trade.GET("/orders", tradeHandler.GetOrders)
				trade.GET("/order/:id", tradeHandler.GetOrder)
			}

			// 资产
			asset := protected.Group("/asset")
			{
				asset.GET("/balance", assetHandler.GetBalances)
				asset.GET("/balance/:currency", assetHandler.GetBalance)
				asset.POST("/deposit", assetHandler.Deposit)
				asset.POST("/withdraw", assetHandler.Withdraw)
				asset.GET("/transactions", assetHandler.GetTransactions)
			}
		}
	}

	// 启动服务器
	log.Printf("Server starting on port %s", cfg.Server.Port)
	if err := r.Run(":" + cfg.Server.Port); err != nil {
		log.Fatalf("Failed to start server: %v", err)
	}
}
