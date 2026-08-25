package repo

import (
    "context"
    "errors"

    "github.com/google/uuid"
    "gorm.io/gorm"

    "main/internal/models"
)

type ProductRepository interface {
    List(ctx context.Context) ([]models.Product, error)
    Create(ctx context.Context, p *models.Product) error
    GetByID(ctx context.Context, id uuid.UUID) (*models.Product, error)
    UpdateProduct(ctx context.Context, p *models.Product) error
    DeleteProduct(ctx context.Context, id string) error
    ListUnscoped (ctx context.Context) ([]models.Product, error)
}

type gormProductRepository struct{ db *gorm.DB }

func NewProductRepository(db *gorm.DB) ProductRepository { return &gormProductRepository{db: db} }

func (r *gormProductRepository) List(ctx context.Context) ([]models.Product, error) {
    var items []models.Product
    if err := r.db.WithContext(ctx).Find(&items).Error; err != nil {
        return nil, err
    }
    return items, nil
}

func (r *gormProductRepository) Create(ctx context.Context, p *models.Product) error {
    return r.db.WithContext(ctx).Create(p).Error
}

func (r *gormProductRepository) GetByID(ctx context.Context, id uuid.UUID) (*models.Product, error) {
    var prod models.Product
    if err := r.db.WithContext(ctx).First(&prod, "product_id = ?", id).Error; err != nil {
        return nil, err
    }
    return &prod, nil
}

func (r *gormProductRepository) UpdateProduct(ctx context.Context, p *models.Product) error {
    if p.ProductID == uuid.Nil {
        return errors.New("missing product id")
    }
    return r.db.WithContext(ctx).Save(p).Error
}

func (r *gormProductRepository) DeleteProduct(ctx context.Context, id string) error {
    if id == "" {
        return errors.New("missing product id")
    }
    parsed, err := uuid.Parse(id)
    if err != nil {
        return err
    }
    // ใช้คอลัมน์ product_id (ไม่ใช่ id)
    return r.db.WithContext(ctx).Delete(&models.Product{}, "product_id = ?", parsed).Error
}

func (r *gormProductRepository) ListUnscoped(ctx context.Context) ([]models.Product, error) {
    var items []models.Product
    if err := r.db.WithContext(ctx).Unscoped().Find(&items).Error; err != nil {
        return nil, err
    }
    return items, nil
}