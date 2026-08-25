package user

import (
	userdto "main/internal/dto/user_dto"
	"main/internal/models"
	"main/internal/usecase"
	"net/http"

	"github.com/gofiber/fiber/v2"
)

type Handler struct {
	Svc *usecase.UserService
}

func New(svc *usecase.UserService) *Handler {
	return &Handler{Svc: svc}
}

func toDTO(u models.User) userdto.UserDTO {
	return userdto.UserDTO{
		ID:    u.UserID.String(),
		Name: u.Name,
		Email: u.Email,
		Role:  string(u.Role), // แก้ไขให้เป็น string
	}
}

// GET /api/users
func (h *Handler) List(c *fiber.Ctx) error {
	// ✨ (แก้ไข) เพิ่ม c.Context() เข้าไปในการเรียก ListUsers
	//    เพื่อให้ตรงกับ service layer ที่เราเพิ่งแก้ไข
	users, err := h.Svc.ListUsers(c.Context())
	if err != nil {
		return c.Status(http.StatusInternalServerError).JSON(fiber.Map{"error": "failed to list users"})
	}
	out := make([]userdto.UserDTO, 0, len(users))
	for _, u := range users {
		out = append(out, toDTO(u))
	}
	return c.JSON(out)
}

// POST /api/users
func (h *Handler) Create(c *fiber.Ctx) error {
	var req userdto.CreateUserRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(http.StatusBadRequest).JSON(fiber.Map{"error": "invalid payload"})
	}
	if req.Email == "" || req.Password == "" {
		return c.Status(http.StatusBadRequest).JSON(fiber.Map{"error": "email and password are required"})
	}

	user := &models.User{
		Name: req.Name,
		Email:        req.Email,
		PasswordHash: req.Password, // service จะ hash ให้
		Role:         models.Role(req.Role),
	}

	// (อันนี้ถูกต้องอยู่แล้ว)
	createdUser, err := h.Svc.CreateUser(c.Context(), user)
	if err != nil {
		return c.Status(http.StatusInternalServerError).JSON(fiber.Map{"error": err.Error()})
	}

	return c.Status(http.StatusCreated).JSON(toDTO(*createdUser))
}

func (h *Handler) Update(c *fiber.Ctx) error {
	id := c.Params("id")
	if id == "" {
		return c.Status(http.StatusBadRequest).JSON(fiber.Map{"error": "user ID is required"})
	}

	var req userdto.UpdateUserRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(http.StatusBadRequest).JSON(fiber.Map{"error": "invalid payload"})
	}

	// (อันนี้ถูกต้องอยู่แล้ว)
	updatedUser, err := h.Svc.UpdateUser(c.Context(), id, req)
	if err != nil {
		return c.Status(http.StatusInternalServerError).JSON(fiber.Map{"error": err.Error()})
	}

	return c.Status(http.StatusOK).JSON(toDTO(*updatedUser))
}

func (h *Handler) Delete(c *fiber.Ctx) error {
	id := c.Params("id")
	if id == "" {
		return c.Status(http.StatusBadRequest).JSON(fiber.Map{"error": "user ID is required"})
	}

	// (อันนี้ถูกต้องอยู่แล้ว)
	if err := h.Svc.DeleteUser(c.Context(), id); err != nil {
		return c.Status(http.StatusInternalServerError).JSON(fiber.Map{"error": err.Error()})
	}

	return c.Status(http.StatusOK).JSON(fiber.Map{"message": "user deleted"})
}