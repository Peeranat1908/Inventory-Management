package category

import (
    "net/http"

    categorydto "main/internal/dto/category_dto"
    "main/internal/models"
    "main/internal/usecase"
    "github.com/google/uuid"

    "github.com/gofiber/fiber/v2"
)

type Handler struct{ Svc usecase.CategoryService }
func New(svc usecase.CategoryService) *Handler { return &Handler{Svc: svc} }

func toDTO(c models.Category) categorydto.CategoryDTO {
    return categorydto.CategoryDTO{ID: c.CategoryID.String(), Name: c.CategoryName}
}

func (h *Handler) List(c *fiber.Ctx) error {
    items, err := h.Svc.List(c.Context())
    if err != nil {
        return c.Status(http.StatusInternalServerError).JSON(fiber.Map{"error": "failed to list categories"})
    }
    out := make([]categorydto.CategoryDTO, 0, len(items))
    for _, it := range items {
        out = append(out, toDTO(it))
    }
    return c.JSON(out)
}

func (h *Handler) Create(c *fiber.Ctx) error {
    var req categorydto.CreateCategoryRequest
    if err := c.BodyParser(&req); err != nil || req.CategoryName == "" {
        return c.Status(http.StatusBadRequest).JSON(fiber.Map{"error": "invalid payload"})
    }
    item := models.Category{CategoryName: req.CategoryName}
    created, err := h.Svc.Create(c.Context(), item)
    if err != nil {
        return c.Status(http.StatusInternalServerError).JSON(fiber.Map{"error": "failed to create"})
    }
    return c.Status(http.StatusCreated).JSON(toDTO(created))
}

func (h *Handler) Delete(c *fiber.Ctx) error {
    idStr := c.Params("id")
    id, err := uuid.Parse(idStr)
    if err != nil {
        return c.Status(http.StatusBadRequest).JSON(fiber.Map{"error": "invalid id"})
    }
    if err := h.Svc.Delete(c.Context(), id); err != nil {
        return c.Status(http.StatusInternalServerError).JSON(fiber.Map{"error": "failed to delete category"})
    }
    return c.SendStatus(http.StatusNoContent)
}