package usecase

import (
    "context"

    "github.com/google/uuid"
    "main/internal/models"
    "main/internal/repo"
)

type CategoryService interface {
    List(ctx context.Context) ([]models.Category, error)
    Create(ctx context.Context, c models.Category) (models.Category, error)
    GetByID(ctx context.Context, id uuid.UUID) (*models.Category, error)
    Delete(ctx context.Context, id uuid.UUID) error
}

type categoryService struct{ r repo.CategoryRepository }

func NewCategoryService(r repo.CategoryRepository) CategoryService { return &categoryService{r: r} }

func (s *categoryService) List(ctx context.Context) ([]models.Category, error) {
    return s.r.List(ctx)
}

func (s *categoryService) Create(ctx context.Context, c models.Category) (models.Category, error) {
    if err := s.r.Create(ctx, &c); err != nil {
        return models.Category{}, err
    }
    return c, nil
}

func (s *categoryService) GetByID(ctx context.Context, id uuid.UUID) (*models.Category, error) {
    return s.r.GetByID(ctx, id)
}

func (s *categoryService) Delete(ctx context.Context, id uuid.UUID) error {
    if err := s.r.ClearCategoryFromProducts(ctx, id); err != nil {
        return err
    }
    return s.r.Delete(ctx, id)
}