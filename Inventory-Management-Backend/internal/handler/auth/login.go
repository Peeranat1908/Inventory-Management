package auth

import (
	"strings"
	"time"

	authdto "main/internal/dto/auth_dto"

	"github.com/gofiber/fiber/v2"
)

func (h *Handler) Login(c *fiber.Ctx) error {
	var req authdto.LoginRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "invalid payload"})
	}
	req.Email = strings.TrimSpace(strings.ToLower(req.Email))
	if req.Email == "" || req.Password == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "email and password required"})
	}

	token, user, err := h.AuthManager.AuthenticateAndToken(c.Context(), req.Email, req.Password)
	if err != nil {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "invalid credentials"})
	}

	c.Cookie(&fiber.Cookie{
		Name:     "token",     // ชื่อ cookie
		Value:    token,       // ค่า token ที่ได้มา
		Path:     "/",         // ให้ cookie นี้ใช้ได้ทั่วทั้งเว็บ
		MaxAge:   3600 * 24, // 1 วัน (หน่วยเป็นวินาที)
		HTTPOnly: true,      // ป้องกันการเข้าถึงจาก JavaScript
		Secure:   false,     // ตั้งเป็น true ถ้า deploy แล้วใช้ HTTPS
		SameSite: "Lax",     // "Lax" หรือ "Strict" เพื่อความปลอดภัย
		Expires: time.Now().Add(24 * time.Hour),
	})

	return c.JSON(fiber.Map{
		"token": token,
		"user":  fiber.Map{"id": user.UserID.String(), "email": user.Email, "role": user.Role},
	})
}