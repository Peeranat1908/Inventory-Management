package auth

import "main/internal/usecase"

// Handler struct holds the required services for auth handlers.
type Handler struct {
	AuthManager *usecase.AuthManager
	UserService *usecase.UserService
}

// New is a constructor for the auth handler.
func New(authManager *usecase.AuthManager, userService *usecase.UserService) *Handler {
	return &Handler{
		AuthManager: authManager,
		UserService: userService,
	}
}