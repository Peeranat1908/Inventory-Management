package user

import (
	"net/http"

	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
	"main/internal/models" // <-- 1. Import ที่จำเป็น
)

// Me returns current user info that should be set by the auth middleware.
// Expectation: an authentication middleware previously parsed the JWT/cookie
// and set the user data on c.Locals("user") (could be user struct or a map).
func (h *Handler) Me(c *fiber.Ctx) error {
	u := c.Locals("user")
	if u == nil {
		return c.Status(http.StatusUnauthorized).JSON(fiber.Map{
			"error": "unauthenticated",
		})
	}

	// 2. แปลงค่าที่ได้จาก Locals (ซึ่งมักจะเป็น ID)
	var userID uuid.UUID
	switch v := u.(type) {
	case string:
		var err error
		userID, err = uuid.Parse(v)
		if err != nil {
			return c.Status(http.StatusInternalServerError).JSON(fiber.Map{"error": "invalid user id in context"})
		}
	case uuid.UUID:
		userID = v
	case *models.User: // รองรับเผื่อ Middleware เก็บทั้ง Model
		userID = v.UserID
	default:
		return c.Status(http.StatusInternalServerError).JSON(fiber.Map{"error": "invalid data type in context"})
	}

	if userID == uuid.Nil {
		return c.Status(http.StatusUnauthorized).JSON(fiber.Map{"error": "unauthenticated (invalid id)"})
	}

	// 3. (นี่คือบรรทัดที่ถูกต้อง) เรียกใช้ GetUserByID จาก UserService
	//   
	fullUser, err := h.Svc.GetUserByID(c.Context(), userID)
	if err != nil {
		return c.Status(http.StatusNotFound).JSON(fiber.Map{
			"error": "user not found",
		})
	}

	// 4. สร้าง Response ที่ตรงกับ Frontend
	//    (Frontend [src/components/sidebar.tsx] มองหา data.user.role)
	userResponse := fiber.Map{
		"id":    fullUser.UserID.String(),
		"email": fullUser.Email,
		"role":  fullUser.Role, //
	}

	return c.Status(http.StatusOK).JSON(fiber.Map{
		"user": userResponse, //
	})
}