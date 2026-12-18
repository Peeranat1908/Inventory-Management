package server

import (
	authH "main/internal/handler/auth"
	categoryH "main/internal/handler/category"
	orderH "main/internal/handler/order"
	productH "main/internal/handler/product"
	supplierH "main/internal/handler/supplier"
	userH "main/internal/handler/user"
	"main/internal/middleware"
	"main/internal/repo"
	"main/internal/usecase"
	"os"
	"strings"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/gofiber/fiber/v2/middleware/logger"
	"gorm.io/gorm"
)

func Setup(db *gorm.DB) *fiber.App {
    app := fiber.New()
    app.Use(logger.New())

    origin := os.Getenv("FRONTEND_ORIGIN")
    if origin == "" {
        origin = "http://localhost:3000"
    }
    rawOrigins := strings.Split(origin, ",")
    cleanedOrigins := make([]string, 0, len(rawOrigins))
    for _, o := range rawOrigins {
        trimmed := strings.TrimRight(strings.TrimSpace(o), "/")
        if trimmed != "" {
            cleanedOrigins = append(cleanedOrigins, trimmed)
        }
    }
    origin = strings.Join(cleanedOrigins, ",")
    app.Use(cors.New(cors.Config{
        AllowOrigins:     origin,
        AllowMethods:     "GET,POST,PUT,PATCH,DELETE,OPTIONS",
        AllowHeaders:     "Origin, Content-Type, Accept, Authorization",
        AllowCredentials: true,
    }))

    app.Get("/health", func(c *fiber.Ctx) error { return c.JSON(fiber.Map{"status": "ok"}) })

    // Repositories
    prodRepo := repo.NewProductRepository(db)
    histRepo := repo.NewProductHistoryRepository(db)
    supRepo  := repo.NewSupplierRepository(db)
    userRepo := repo.NewUserRepository(db)
    catRepo := repo.NewCategoryRepository(db)
    orderRepo := repo.NewOrderRepository(db)

	authManager := usecase.NewAuthManager(db)

    // Services
    prodSvc := usecase.NewProductService(prodRepo, histRepo)
    supSvc  := usecase.NewSupplierService(supRepo)
    usrSvc  := usecase.NewUserService(userRepo)
    catSvc  := usecase.NewCategoryService(catRepo)
    orderSvc := usecase.NewOrderService(orderRepo, prodRepo)

    // Handlers
    authHandler := authH.New(authManager, usrSvc) 
    productHandler := productH.New(prodSvc)
    supplierHandler := supplierH.New(supSvc)
    userHandler := userH.New(usrSvc)
    categoryHandler := categoryH.New(catSvc)
    orderHandler := orderH.New(orderSvc)

    api := app.Group("/api")

    a := api.Group("/auth")
    a.Post("/register", authHandler.Register)
    a.Post("/login", authHandler.Login)

    p := api.Group("/products")
    p.Get("", productHandler.List)
    p.Post("", productHandler.Create)
    p.Put("/:id", productHandler.UpdateProduct)
    p.Delete("/:id", productHandler.DeleteProduct)
    p.Get("/history", productHandler.History)

    s := api.Group("/suppliers")
    s.Get("", supplierHandler.List)
    s.Post("", supplierHandler.Create)
    s.Put("/:id", supplierHandler.Update)
    s.Delete("/:id", supplierHandler.Delete)


	u := api.Group("/users", middleware.AuthProxy())
	u.Use(middleware.AuthProxy())
	u.Get("/me", userHandler.Me)
	u.Get("", userHandler.List)
	u.Post("", userHandler.Create)
	u.Put("/:id", userHandler.Update)
	u.Delete("/:id", userHandler.Delete)

    
    c := api.Group(("/categories"))
    c.Get("", categoryHandler.List)
    c.Post("", categoryHandler.Create)
    c.Delete("/:id", categoryHandler.Delete)

    o := api.Group("/orders")
    o.Get("", orderHandler.List)
    o.Post("", orderHandler.Create)
    o.Patch("/:id", orderHandler.UpdateOrder)
    o.Delete("/:id", orderHandler.DeleteOrder)

    return app
}