package order

import (
	orderdto "main/internal/dto/order_dto"
	"main/internal/models"
	"main/internal/usecase"
	"net/http"

	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
)

type Handler struct{ Svc usecase.OrderService }

func New(svc usecase.OrderService) *Handler { return &Handler{Svc: svc} }

func toDTO(o models.Order) orderdto.OrderDTO {
    return orderdto.OrderDTO{
        ID:           o.OrderID.String(),
        Name:         o.Name,
        UserName: o.CustomerName, // ← Simple string
        Products:     []string(o.ProductIDs),
        TotalCost:    o.TotalCost,
        Status:       string(o.Status),
        CreatedAt:    o.CreatedAt,
        UpdatedAt:    o.UpdatedAt,
    }
}

func (h *Handler) List(c *fiber.Ctx) error {
    items, err := h.Svc.List(c.Context())
    if err != nil {
        return c.Status(http.StatusInternalServerError).JSON(fiber.Map{"error": "failed to list orders"})
    }
    out := make([]orderdto.OrderDTO, 0, len(items))
    for _, it := range items {
        out = append(out, toDTO(it))
    }
    return c.JSON(out)
}

func (h *Handler) Create(c *fiber.Ctx) error {
    var req orderdto.CreateOrderRequest
    if err := c.BodyParser(&req); err != nil {
        return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
            "error": "invalid payload",
            "details": err.Error(),
        })
    }
    if req.Name == "" || req.UserName == "" || len(req.Products) == 0 {
        return c.Status(http.StatusBadRequest).JSON(fiber.Map{"error": "missing or invalid fields"})
    }

    // Validate products
    productIDs := make([]string, 0, len(req.Products))
    for _, ps := range req.Products {
        if _, err := uuid.Parse(ps); err != nil {
            return c.Status(http.StatusBadRequest).JSON(fiber.Map{"error": "invalid product id"})
        }
        productIDs = append(productIDs, ps)
    }

    o := &models.Order{
        Name:         req.Name,
        CustomerName: req.UserName,
        ProductIDs:   productIDs,
        TotalCost:    req.TotalCost,
        Status:       models.OrderStatusPending,
    }

    created, err := h.Svc.Create(c.Context(), o)
    if err != nil {
        return c.Status(http.StatusInternalServerError).JSON(fiber.Map{"error": "failed to create order"})
    }
    return c.Status(http.StatusCreated).JSON(toDTO(*created))
}

func (h *Handler) UpdateOrder(c *fiber.Ctx) error {
    id := c.Params("id")
    var req orderdto.UpdateOrderRequest
    if err := c.BodyParser(&req); err != nil {
        return c.Status(http.StatusBadRequest).JSON(fiber.Map{"error": "invalid body"})
    }
    updated, err := h.Svc.UpdateOrder(c.Context(), id, req)
    if err != nil {
        return c.Status(http.StatusBadRequest).JSON(fiber.Map{"error": err.Error()})
    }
    return c.JSON(toDTO(*updated))
}

func (h *Handler) DeleteOrder(c *fiber.Ctx) error {
    id := c.Params("id")
    if _, err := uuid.Parse(id); err != nil {
        return c.Status(http.StatusBadRequest).JSON(fiber.Map{"error": "invalid id"})
    }
    if err := h.Svc.DeleteOrder(c.Context(), id); err != nil {
        return c.Status(http.StatusBadRequest).JSON(fiber.Map{"error": err.Error()})
    }
    return c.SendStatus(http.StatusNoContent)
}