package repo

import (
	"context"
	"main/internal/models"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

const supplierIDWhere = "supplier_id = ?"

type SupplierRepository interface {
    List(ctx context.Context) ([]models.Supplier, error)
    Create(ctx context.Context, s *models.Supplier) error
    GetByID(ctx context.Context, id uuid.UUID) (*models.Supplier, error)
    Update(ctx context.Context, id uuid.UUID, s *models.Supplier) error
    Delete(ctx context.Context, id uuid.UUID) error
}

type gormSupplierRepository struct { db *gorm.DB }

func NewSupplierRepository(db *gorm.DB) SupplierRepository { return &gormSupplierRepository{db: db} }

func (r *gormSupplierRepository) List(ctx context.Context) ([]models.Supplier, error) {
    var items []models.Supplier
    if err := r.db.WithContext(ctx).Find(&items).Error; err != nil { return nil, err }
    return items, nil
}

func (r *gormSupplierRepository) Create(ctx context.Context, s *models.Supplier) error {
    return r.db.WithContext(ctx).Create(s).Error
}

func (r *gormSupplierRepository) GetByID(ctx context.Context, id uuid.UUID) (*models.Supplier, error) {
    var sup models.Supplier
    if err := r.db.WithContext(ctx).First(&sup, supplierIDWhere, id).Error; err != nil { return nil, err }
    return &sup, nil
}

func (r *gormSupplierRepository) Update(ctx context.Context, id uuid.UUID, s *models.Supplier) error {
    updates := map[string]interface{}{
        "name":    s.Name,
        "email":   s.Email,
        "phone":   s.Phone,
        "address": s.Address,
    }
    return r.db.WithContext(ctx).Model(&models.Supplier{}).Where(supplierIDWhere, id).Updates(updates).Error
}

func (r *gormSupplierRepository) Delete(ctx context.Context, id uuid.UUID) error {
    return r.db.WithContext(ctx).Where(supplierIDWhere, id).Delete(&models.Supplier{}).Error
}