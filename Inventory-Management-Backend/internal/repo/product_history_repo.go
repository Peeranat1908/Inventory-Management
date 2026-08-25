package repo

import (
    "context"

    "gorm.io/gorm"

    "main/internal/models"
)

type ProductHistoryRepository interface {
    Create(ctx context.Context, e *models.ProductStockEvent) error
    ListAll(ctx context.Context) ([]models.ProductStockEvent, error)
}

type gormProductHistoryRepository struct{ db *gorm.DB }

func NewProductHistoryRepository(db *gorm.DB) ProductHistoryRepository {
    return &gormProductHistoryRepository{db: db}
}

func (r *gormProductHistoryRepository) Create(ctx context.Context, e *models.ProductStockEvent) error {
    return r.db.WithContext(ctx).Create(e).Error
}

func (r *gormProductHistoryRepository) ListAll(ctx context.Context) ([]models.ProductStockEvent, error) {
    var items []models.ProductStockEvent
    if err := r.db.WithContext(ctx).Order("created_at DESC").Find(&items).Error; err != nil {
        return nil, err
    }
    return items, nil
}