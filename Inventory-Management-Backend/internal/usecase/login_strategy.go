package usecase

import (
    "context"
    "errors"

    "golang.org/x/crypto/bcrypt"
    "gorm.io/gorm"

    "main/internal/models"
)

// LoginStrategy defines strategy interface
type LoginStrategy interface {
    Authenticate(ctx context.Context, db *gorm.DB, email, password string) (*models.User, error)
}

// PasswordStrategy - default: check email + bcrypt password against DB
type PasswordStrategy struct{}

func (s *PasswordStrategy) Authenticate(ctx context.Context, db *gorm.DB, email, password string) (*models.User, error) {
    var user models.User
    if err := db.WithContext(ctx).Where("email = ?", email).First(&user).Error; err != nil {
        if errors.Is(err, gorm.ErrRecordNotFound) {
            return nil, errors.New("invalid credentials")
        }
        return nil, err
    }
    if err := bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), []byte(password)); err != nil {
        return nil, errors.New("invalid credentials")
    }
    return &user, nil
}

// (placeholder) LDAPStrategy - sketch for alternative strategy
type LDAPStrategy struct{}

func (s *LDAPStrategy) Authenticate(ctx context.Context, db *gorm.DB, email, password string) (*models.User, error) {
    // Implement LDAP/SSO lookup here. For now return not implemented.
    return nil, errors.New("ldap strategy not implemented")
}