package usecase

import (
	"context"
	"errors"
	"fmt"
	"sort"

	product_dto "main/internal/dto/product_dto"
	"main/internal/models"
	"main/internal/repo"

	"github.com/google/uuid"
)

type ProductService interface {
    List(ctx context.Context) ([]models.Product, error)
    Create(ctx context.Context, p models.Product) (models.Product, error)
    GetByID(ctx context.Context, id uuid.UUID) (*models.Product, error)
    UpdateProduct(ctx context.Context, id string, req product_dto.UpdateProductRequest) (*models.Product, error)
    DeleteProduct(ctx context.Context, id string) error
    ListHistory(ctx context.Context) ([]product_dto.ProductHistoryEvent, error)
}

type productService struct {
    r  repo.ProductRepository
    hr repo.ProductHistoryRepository
}

func NewProductService(r repo.ProductRepository, hr repo.ProductHistoryRepository) ProductService {
    return &productService{r: r, hr: hr}
}

func (s *productService) List(ctx context.Context) ([]models.Product, error) {
    return s.r.List(ctx)
}

func (s *productService) Create(ctx context.Context, p models.Product) (models.Product, error) {
    if err := s.r.Create(ctx, &p); err != nil {
        return models.Product{}, err
    }
    // log "created" event with initial stock
    _ = s.hr.Create(ctx, &models.ProductStockEvent{
        ProductID:      p.ProductID,
        Action:         "created",
        QuantityBefore: 0,
        QuantityAfter:  p.Unit,
        Delta:          p.Unit,
    })
    return p, nil
}

func (s *productService) GetByID(ctx context.Context, id uuid.UUID) (*models.Product, error) {
    return s.r.GetByID(ctx, id)
}

func (s *productService) UpdateProduct(ctx context.Context, id string, req product_dto.UpdateProductRequest) (*models.Product, error) {
    uid, err := uuid.Parse(id)
    if err != nil { return nil, err }

    p, err := s.r.GetByID(ctx, uid)
    if err != nil { return nil, err }

    // capture before for unit change
    beforeUnit := p.Unit

    // apply partial updates and track unit change
    unitChanged, afterUnit := applyProductFieldUpdates(p, req)

    // apply relation IDs (supplier/category)
    if err := applyProductRelations(p, req); err != nil {
        return nil, err
    }

    if err := s.r.UpdateProduct(ctx, p); err != nil { return nil, err }

    logUnitChangeIfNeeded(ctx, s.hr, p, beforeUnit, unitChanged, afterUnit)
    return p, nil
}

// applyProductFieldUpdates updates primitive fields and returns (unitChanged, afterUnit)
func applyProductFieldUpdates(p *models.Product, req product_dto.UpdateProductRequest) (bool, int) {
    unitChanged := false
    afterUnit := p.Unit

    if req.Name != nil { p.Name = *req.Name }
    if req.Description != nil { p.Description = *req.Description }
    if req.PricePerUnit != nil { p.PricePerUnit = *req.PricePerUnit }
    if req.Unit != nil {
        unitChanged = (*req.Unit != p.Unit)
        afterUnit = *req.Unit
        p.Unit = *req.Unit
    }
    return unitChanged, afterUnit
}

// applyProductRelations parses and applies SupplierID/CategoryID according to current rules
func applyProductRelations(p *models.Product, req product_dto.UpdateProductRequest) error {
    if req.SupplierID != nil {
        if *req.SupplierID == "" {
            p.SupplierID = uuid.Nil
        } else {
            sid, err := uuid.Parse(*req.SupplierID)
            if err != nil { return fmt.Errorf("invalid supplier_id: %w", err) }
            p.SupplierID = sid
        }
    }
    if req.CategoryID != nil {
        if *req.CategoryID == "" {
            p.CategoryID = uuid.Nil
        } else {
            cid, err := uuid.Parse(*req.CategoryID)
            if err != nil { return fmt.Errorf("invalid category_id: %w", err) }
            p.CategoryID = cid
        }
    }
    return nil
}

// logUnitChangeIfNeeded writes a stock history event when unit changed
func logUnitChangeIfNeeded(ctx context.Context, hr repo.ProductHistoryRepository, p *models.Product, beforeUnit int, unitChanged bool, afterUnit int) {
    if !unitChanged { return }
    delta := afterUnit - beforeUnit
    _ = hr.Create(ctx, &models.ProductStockEvent{
        ProductID:      p.ProductID,
        Action:         "updated",
        QuantityBefore: beforeUnit,
        QuantityAfter:  afterUnit,
        Delta:          delta,
    })
}

func (s *productService) DeleteProduct(ctx context.Context, id string) error {
    if id == "" {
        return errors.New("id required")
    }
    uid, err := uuid.Parse(id)
    if err != nil {
        return err
    }
    // fetch before delete to know remaining qty
    p, err := s.r.GetByID(ctx, uid)
    if err != nil {
        return err
    }

    if err := s.r.DeleteProduct(ctx, id); err != nil {
        return err
    }

    // log "deleted" as removing remaining stock
    _ = s.hr.Create(ctx, &models.ProductStockEvent{
        ProductID:      p.ProductID,
        Action:         "deleted",
        QuantityBefore: p.Unit,
        QuantityAfter:  0,
        Delta:          -p.Unit,
    })

    return nil
}

func (s *productService) ListHistory(ctx context.Context) ([]product_dto.ProductHistoryEvent, error) {
    events, err := s.hr.ListAll(ctx)
    if err != nil {
        return nil, err
    }

    // map product_id -> name (include soft-deleted)
    prods, err := s.r.ListUnscoped(ctx)
    if err != nil {
        return nil, err
    }
    nameByID := make(map[uuid.UUID]string, len(prods))
    for _, p := range prods {
        nameByID[p.ProductID] = p.Name
    }

    out := make([]product_dto.ProductHistoryEvent, 0, len(events))
    for _, e := range events {
        out = append(out, product_dto.ProductHistoryEvent{
            ProductID:      e.ProductID.String(),
            Name:           nameByID[e.ProductID],
            Action:         e.Action,
            Timestamp:      e.CreatedAt,
            QuantityBefore: e.QuantityBefore,
            QuantityAfter:  e.QuantityAfter,
            Delta:          e.Delta,
        })
    }

    sort.Slice(out, func(i, j int) bool { return out[i].Timestamp.After(out[j].Timestamp) })
    return out, nil
}