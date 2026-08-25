package usecase

import (
	"errors"
	"os"
	"sync"
	"time"
	"fmt"
	"log"

	"github.com/golang-jwt/jwt/v5"
)

type TokenManager struct {
	Secret []byte
}

var (
	tmOnce     sync.Once
	tmInstance *TokenManager
)
func NewTokenManager(secret string) *TokenManager {
    return &TokenManager{Secret: []byte(secret)}
}

func TokenManagerInstance() *TokenManager {
    secret := os.Getenv("JWT_SECRET")
    if secret == "" {
        secret = "dev-secret" // dev fallback, เปลี่ยนใน production
    }
    return NewTokenManager(secret)
}

func (tm *TokenManager) GenerateToken(userID, email, role string, ttl time.Duration) (string, error) {
	claims := jwt.MapClaims{
		"sub":   userID,
		"email": email,
		"role":  role, // Add role to claims
		"iat":   time.Now().Unix(),
		"exp":   time.Now().Add(ttl).Unix(),
		"iss":   "wherehouse-backend",
	}
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	return token.SignedString(tm.Secret)
}

// ValidateToken parses and validates tokenString and returns jwt.MapClaims
func (tm *TokenManager) ValidateToken(tokenString string) (jwt.MapClaims, error) {
    if tokenString == "" {
        return nil, errors.New("empty token")
    }

    claims := jwt.MapClaims{}
    token, err := jwt.ParseWithClaims(tokenString, claims, func(t *jwt.Token) (interface{}, error) {
        if _, ok := t.Method.(*jwt.SigningMethodHMAC); !ok {
            return nil, fmt.Errorf("unexpected signing method: %v", t.Header["alg"])
        }
        return tm.Secret, nil
    })

    if err != nil {
        // better log for debugging (do not print secret)
        log.Printf("Token validation error: %v (token preview=%s)", err, func() string {
            if len(tokenString) <= 20 { return tokenString }
            return tokenString[:10] + "..." + tokenString[len(tokenString)-10:]
        }())
        return nil, err
    }

    if !token.Valid {
        return nil, errors.New("token is invalid")
    }

    return claims, nil
}