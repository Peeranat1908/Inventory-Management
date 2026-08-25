package repo

import (
    "context"
    "errors"

    "github.com/google/uuid"
    "gorm.io/gorm"
    "gorm.io/gorm/clause"

    "main/internal/models"
)

type OrderRepository interface {
    List(ctx context.Context) ([]models.Order, error)
    Create(ctx context.Context, o *models.Order) error
    GetByID(ctx context.Context, id uuid.UUID) (*models.Order, error)
    UpdateOrder(ctx context.Context, o *models.Order) error
    DeleteOrder(ctx context.Context, id string) error
}

type gormOrderRepository struct{ db *gorm.DB }

func NewOrderRepository(db *gorm.DB) OrderRepository { return &gormOrderRepository{db: db} }

func (r *gormOrderRepository) List(ctx context.Context) ([]models.Order, error) {
    var items []models.Order
    if err := r.db.WithContext(ctx).Find(&items).Error; err != nil {
        return nil, err
    }
    return items, nil
}

func (r *gormOrderRepository) Create(ctx context.Context, o *models.Order) error {
    return r.db.WithContext(ctx).Clauses(clause.Returning{}).Create(o).Error
}

func (r *gormOrderRepository) GetByID(ctx context.Context, id uuid.UUID) (*models.Order, error) {
    var ord models.Order
    if err := r.db.WithContext(ctx).First(&ord, "order_id = ?", id).Error; err != nil {
        return nil, err
    }
    return &ord, nil
}

func (r *gormOrderRepository) UpdateOrder(ctx context.Context, o *models.Order) error {
    if o.OrderID == uuid.Nil {
        return errors.New("missing order id")
    }
    return r.db.WithContext(ctx).Save(o).Error
}

func (r *gormOrderRepository) DeleteOrder(ctx context.Context, id string) error {
    if id == "" {
        return errors.New("missing order id")
    }
    parsed, err := uuid.Parse(id)
    if err != nil {
        return err
    }
    // use column order_id (not id)
    return r.db.WithContext(ctx).Delete(&models.Order{}, "order_id = ?", parsed).Error
}