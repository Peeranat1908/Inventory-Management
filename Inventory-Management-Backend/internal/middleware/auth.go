package middleware

import (
	"context"
	"fmt"
	"log"
	"strings"

	"main/internal/usecase"

	"github.com/gofiber/fiber/v2"
)

func sanitizeToken(t string) string {
    t = strings.TrimSpace(t)
    t = strings.Trim(t, `"`)
    if strings.HasPrefix(strings.ToLower(t), "token=") {
        parts := strings.SplitN(t, "=", 2)
        if len(parts) == 2 {
            t = parts[1]
        }
    }
    return t
}

func extractToken(c *fiber.Ctx) string {
    if v := c.Cookies("token"); v != "" {
        return sanitizeToken(v)
    }
    if auth := c.Get("Authorization"); auth != "" {
        auth = strings.TrimSpace(auth)
        if len(auth) > 7 && strings.ToLower(auth[:7]) == "bearer " {
            return sanitizeToken(auth[7:])
        }
        return sanitizeToken(auth)
    }
    if q := c.Query("token"); q != "" {
        return sanitizeToken(q)
    }
    return ""
}

func previewToken(t string) string {
    if t == "" {
        return "(empty)"
    }
    if len(t) <= 20 {
        return t
    }
    return fmt.Sprintf("%s...%s", t[:10], t[len(t)-10:])
}

func getClaimString(claims map[string]interface{}, key string) string {
    if v, ok := claims[key]; ok && v != nil {
        return fmt.Sprintf("%v", v)
    }
    return ""
}

func getNestedClaimString(claims map[string]interface{}, parent, key string) string {
    if v, ok := claims[parent]; ok && v != nil {
        if m, ok := v.(map[string]interface{}); ok {
            if inner, ok := m[key]; ok && inner != nil {
                return fmt.Sprintf("%v", inner)
            }
        }
    }
    return ""
}

func firstNonEmpty(values ...string) string {
    for _, v := range values {
        if strings.TrimSpace(v) != "" {
            return v
        }
    }
    return ""
}

func AuthProxy() fiber.Handler {
    return func(c *fiber.Ctx) error {
        tokenString := extractToken(c)
        if tokenString == "" {
            return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "unauthenticated"})
        }

        log.Printf("AuthProxy: token preview=%s\n", previewToken(tokenString))

        tm := usecase.TokenManagerInstance()
        claims, err := tm.ValidateToken(tokenString)
        if err != nil {
            log.Printf("AuthProxy: token validate failed: %v (token preview=%s)\n", err, previewToken(tokenString))

            return c.Status(fiber.StatusForbidden).JSON(fiber.Map{"error": "cannot parse token claims"})
        }

        userID := firstNonEmpty(
            getClaimString(claims, "sub"),
            getNestedClaimString(claims, "user", "id"),
        )
        role := firstNonEmpty(
            getClaimString(claims, "role"),
            getNestedClaimString(claims, "user", "role"),
        )

        if userID == "" {
            log.Printf("AuthProxy: missing sub/user.id in claims (claims keys: %+v)\n", claims)
            return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "invalid user id (sub) in token"})
        }
        if role == "" {
            log.Printf("AuthProxy: missing role in claims for user %s (claims keys: %+v)\n", userID, claims)
            return c.Status(fiber.StatusForbidden).JSON(fiber.Map{"error": "invalid role in token"})
        }

        role = strings.ToLower(role)
        c.Locals("user", userID)
        c.Locals("role", role)
        ctx := context.WithValue(c.Context(), "userID", userID)
        c.SetUserContext(ctx)

        return c.Next()
    }
}