package repo

import (
	"context"

	"github.com/google/uuid"
	"gorm.io/gorm"

	"main/internal/models"
)

const categoryIDWhere = "category_id = ?"

type CategoryRepository interface {
    List(ctx context.Context) ([]models.Category, error)
    Create(ctx context.Context, c *models.Category) error
    GetByID(ctx context.Context, id uuid.UUID) (*models.Category, error)
     Delete(ctx context.Context, id uuid.UUID) error                         
    ClearCategoryFromProducts(ctx context.Context, id uuid.UUID) error 
}

type gormCategoryRepository struct{ db *gorm.DB }

func NewCategoryRepository(db *gorm.DB) CategoryRepository { return &gormCategoryRepository{db: db} }

func (r *gormCategoryRepository) List(ctx context.Context) ([]models.Category, error) {
    var items []models.Category
    if err := r.db.WithContext(ctx).Find(&items).Error; err != nil {
        return nil, err
    }
    return items, nil
}

func (r *gormCategoryRepository) Create(ctx context.Context, c *models.Category) error {
    return r.db.WithContext(ctx).Create(c).Error
}

func (r *gormCategoryRepository) GetByID(ctx context.Context, id uuid.UUID) (*models.Category, error) {
    var cat models.Category
    if err := r.db.WithContext(ctx).First(&cat, categoryIDWhere, id).Error; err != nil {
        return nil, err
    }
    return &cat, nil
}

func (r *gormCategoryRepository) Delete(ctx context.Context, id uuid.UUID) error {
    return r.db.WithContext(ctx).Where(categoryIDWhere, id).Delete(&models.Category{}).Error
}

func (r *gormCategoryRepository) ClearCategoryFromProducts(ctx context.Context, id uuid.UUID) error {
    return r.db.WithContext(ctx).
        Model(&models.Product{}).
        Where(categoryIDWhere, id).
        Update("category_id", uuid.Nil).Error
}