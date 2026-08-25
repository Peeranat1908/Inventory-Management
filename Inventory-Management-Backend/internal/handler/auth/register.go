package auth

import (
	"github.com/gofiber/fiber/v2"
	authdto "main/internal/dto/auth_dto"
	"main/internal/models"
)

func (h *Handler) Register(c *fiber.Ctx) error {
	var req authdto.RegisterRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "invalid payload"})
	}

	if req.Email == "" || req.Password == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "email and password required"})
	}

	user := &models.User{
		Email:        req.Email,
		PasswordHash: req.Password,
		Role:         models.Role(req.Role),
	}

	createdUser, err := h.UserService.CreateUser(c.Context(), user)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": err.Error()})
	}

	return c.Status(fiber.StatusCreated).JSON(fiber.Map{
		"id":    createdUser.UserID,
		"email": createdUser.Email,
		"role":  createdUser.Role,
	})
}