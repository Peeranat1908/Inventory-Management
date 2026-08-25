package product

import (
	productdto "main/internal/dto/product_dto"
	"main/internal/models"
	"main/internal/usecase"
	"net/http"

	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
)


type Handler struct { Svc usecase.ProductService }

func New(svc usecase.ProductService) *Handler { return &Handler{Svc: svc} }

func toDTO(p models.Product) productdto.ProductDTO {

    return productdto.ProductDTO{
        ID:           p.ProductID.String(),
        Name:         p.Name,
        PricePerUnit: p.PricePerUnit,
        Description:  p.Description,
        Unit:         p.Unit,
        SupplierID:   p.SupplierID.String(),
        CategoryID:   p.CategoryID.String(), 
        CreatedAt:     p.CreatedAt,
        UpdatedAt:    p.UpdatedAt,
    }
}


func (h *Handler) List(c *fiber.Ctx) error {
    items, err := h.Svc.List(c.Context())
    if err != nil {
        return c.Status(http.StatusInternalServerError).JSON(fiber.Map{"error": "failed to list products"})
    }
    out := make([]productdto.ProductDTO, 0, len(items))
    for _, it := range items {
        out = append(out, toDTO(it))
    }
    return c.JSON(out)
}

func (h *Handler) Create(c *fiber.Ctx) error {
    var req productdto.CreateProductRequest
    if err := c.BodyParser(&req); err != nil {
        return c.Status(http.StatusBadRequest).JSON(fiber.Map{"error": "invalid payload"})
    }
    if req.Name == "" || req.Description == "" || req.Unit < 0 || req.PricePerUnit < 0 || req.SupplierID == "" {
        return c.Status(http.StatusBadRequest).JSON(fiber.Map{"error": "missing or invalid fields"})
    }


    supID, err := uuid.Parse(req.SupplierID)
    if err != nil {
        return c.Status(http.StatusBadRequest).JSON(fiber.Map{"error": "invalid supplier_id"})
    }

    var pid uuid.UUID
    if req.ID != ""{
        pid, err = uuid.Parse(req.ID)
        if err != nil{
            return c.Status(http.StatusBadRequest).JSON(fiber.Map{"error": "invalid id"})
        }

    }
    
    var catID uuid.UUID
    if req.CategoryID != ""{
        if parsed, err := uuid.Parse(req.CategoryID); err == nil {
            catID = parsed
        }else {
            return c.Status(http.StatusBadRequest).JSON(fiber.Map{"error":"invalid category_id"})
        }
    }

    p := models.Product{
        ProductID:    pid,
        Name:         req.Name,
        PricePerUnit: req.PricePerUnit,
        Description:  req.Description,
        Unit:         req.Unit,
        SupplierID:   supID,
        CategoryID: catID,
    }

    created, err := h.Svc.Create(c.Context(), p)
    if err != nil {
        return c.Status(http.StatusInternalServerError).JSON(fiber.Map{"error": "failed to create product"})
    }
    return c.Status(http.StatusCreated).JSON(toDTO(created))
}

func (h *Handler) UpdateProduct(c *fiber.Ctx) error {
    id := c.Params("id")
    var req productdto.UpdateProductRequest
    if err := c.BodyParser (&req); err != nil {
        return c.Status(http.StatusBadRequest).JSON(fiber.Map{"error" : "invalid body"})
    }
    updated, err := h.Svc.UpdateProduct(c.Context(), id, req)
    if err != nil {
        return c.Status(http.StatusBadRequest).JSON(fiber.Map{"error" : err.Error()})
    }
    return c.JSON(toDTO(*updated))
}

func (h *Handler) DeleteProduct(c *fiber.Ctx) error {
    id := c.Params("id")
    if _, err := uuid.Parse(id); err != nil {
        return c.Status(http.StatusBadRequest).JSON(fiber.Map{"error": "invalid id"})
    }
    if err := h.Svc.DeleteProduct(c.Context(), id); err != nil {
        return c.Status(http.StatusBadRequest).JSON(fiber.Map{"error": err.Error()})
    }
    return c.SendStatus(http.StatusNoContent)
}

func (h *Handler) History(c *fiber.Ctx) error {
    items, err := h.Svc.ListHistory(c.Context())
    if err != nil {
        return c.Status(http.StatusInternalServerError).JSON(fiber.Map{"error": "failed to get history"})
    }
    return c.JSON(items)
}