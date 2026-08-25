package migration

import (
    "gorm.io/gorm"
    "main/internal/models"
)

func Migrate(db *gorm.DB) error {
    return db.AutoMigrate(
        &models.Supplier{},
        &models.Category{},
        &models.User{},
        &models.Product{},
        &models.Order{},
        &models.ProductStockEvent{},
    )
}