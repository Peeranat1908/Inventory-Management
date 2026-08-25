package usecase

import (
	"context"
	"os"
	"time"

	"main/internal/models"
	"gorm.io/gorm"
)

// ... (LoginStrategy interface and implementations)

type AuthManager struct {
	DB       *gorm.DB
	strategy LoginStrategy
	tm       *TokenManager
	ttl      time.Duration
}

func NewAuthManager(db *gorm.DB) *AuthManager {
	// ... (strategy selection logic)
	strat := os.Getenv("LOGIN_STRATEGY")
    var strategy LoginStrategy
    switch strat {
    case "ldap":
        strategy = &LDAPStrategy{}
    default:
        strategy = &PasswordStrategy{}
    }


	ttl := 24 * time.Hour
	return &AuthManager{
		DB:       db,
		strategy: strategy,
		tm:       TokenManagerInstance(),
		ttl:      ttl,
	}
}

func (a *AuthManager) AuthenticateAndToken(ctx context.Context, email, password string) (string, *models.User, error) {
	user, err := a.strategy.Authenticate(ctx, a.DB, email, password)
	if err != nil {
		return "", nil, err
	}

	// Pass user's role when generating token
	token, err := a.tm.GenerateToken(user.UserID.String(), user.Email, string(user.Role), a.ttl)
	if err != nil {
		return "", nil, err
	}
	return token, user, nil
}