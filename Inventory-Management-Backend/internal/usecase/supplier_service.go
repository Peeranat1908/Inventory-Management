package usecase

import (
	"context"
	"main/internal/models"
	"main/internal/repo"

	"github.com/google/uuid"
)

type SupplierService interface {
    List(ctx context.Context) ([]models.Supplier, error)
    Create(ctx context.Context, s models.Supplier) (models.Supplier, error)
    GetByID(ctx context.Context, id uuid.UUID) (*models.Supplier, error)
    Update(ctx context.Context, id uuid.UUID, s models.Supplier) (models.Supplier, error)
    Delete(ctx context.Context, id uuid.UUID) error
}

type supplierService struct { r repo.SupplierRepository }

func NewSupplierService(r repo.SupplierRepository) SupplierService { return &supplierService{r: r} }

func (s *supplierService) List(ctx context.Context) ([]models.Supplier, error) { return s.r.List(ctx) }

func (s *supplierService) Create(ctx context.Context, sup models.Supplier) (models.Supplier, error) {
    if sup.SupplierID == uuid.Nil { sup.SupplierID = uuid.New() }
    if err := s.r.Create(ctx, &sup); err != nil { return models.Supplier{}, err }
    return sup, nil
}

func (s *supplierService) GetByID(ctx context.Context, id uuid.UUID) (*models.Supplier, error) { return s.r.GetByID(ctx, id) }

func (s *supplierService) Update(ctx context.Context, id uuid.UUID, sup models.Supplier) (models.Supplier, error) {
    if err := s.r.Update(ctx, id, &sup); err != nil { return models.Supplier{}, err }
    // return updated entity
    updated, err := s.r.GetByID(ctx, id)
    if err != nil { return models.Supplier{}, err }
    return *updated, nil
}

func (s *supplierService) Delete(ctx context.Context, id uuid.UUID) error { return s.r.Delete(ctx, id) }