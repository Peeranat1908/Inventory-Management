package supplier

import (
	supplierdto "main/internal/dto/supplier_dto"
	"main/internal/models"
	"main/internal/usecase"
	"net/http"

	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
)

type Handler struct {
	Svc usecase.SupplierService
}

func New(svc usecase.SupplierService) *Handler { return &Handler{Svc: svc} }

func toDTO(s models.Supplier) supplierdto.SupplierDTO {
	return supplierdto.SupplierDTO{
		ID:      s.SupplierID.String(),
		Name:    s.Name,
		Email:   s.Email,
		Phone:   s.Phone,
		Address: s.Address,
	}
}

// ... (List and Create functions remain the same) ...

func (h *Handler) List(c *fiber.Ctx) error {
	items, err := h.Svc.List(c.Context())
	if err != nil {
		return c.Status(http.StatusInternalServerError).JSON(fiber.Map{"error": "failed to list suppliers"})
	}
	out := make([]supplierdto.SupplierDTO, 0, len(items))
	for _, it := range items {
		out = append(out, toDTO(it))
	}
	return c.JSON(out)
}

func (h *Handler) Create(c *fiber.Ctx) error {
	var req supplierdto.CreateSupplierRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(http.StatusBadRequest).JSON(fiber.Map{"error": "invalid payload"})
	}
	if req.Name == "" {
		return c.Status(http.StatusBadRequest).JSON(fiber.Map{"error": "name is required"})
	}
	s := models.Supplier{Name: req.Name, Email: req.Email, Phone: req.Phone, Address: req.Address}
	created, err := h.Svc.Create(c.Context(), s)
	if err != nil {
		return c.Status(http.StatusInternalServerError).JSON(fiber.Map{"error": "failed to create supplier"})
	}
	return c.Status(http.StatusCreated).JSON(toDTO(created))
}

func (h *Handler) Update(c *fiber.Ctx) error {
	idStr := c.Params("id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		return c.Status(http.StatusBadRequest).JSON(fiber.Map{"error": "invalid supplier ID format"})
	}

	// This line will now work correctly
	var req supplierdto.UpdateSupplierRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(http.StatusBadRequest).JSON(fiber.Map{"error": "invalid body"})
	}

	supplierToUpdate := models.Supplier{
		Name:    req.Name,
		Email:   req.Email,
		Phone:   req.Phone,
		Address: req.Address,
	}

	updated, err := h.Svc.Update(c.Context(), id, supplierToUpdate)
	if err != nil {
		return c.Status(http.StatusBadRequest).JSON(fiber.Map{"error": err.Error()})
	}
	return c.JSON(toDTO(updated))
}

func (h *Handler) Delete(c *fiber.Ctx) error {
	idStr := c.Params("id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		return c.Status(http.StatusBadRequest).JSON(fiber.Map{"error": "invalid supplier ID format"})
	}

	if err := h.Svc.Delete(c.Context(), id); err != nil {
		return c.Status(http.StatusBadRequest).JSON(fiber.Map{"error": err.Error()})
	}
	return c.SendStatus(http.StatusNoContent)
}