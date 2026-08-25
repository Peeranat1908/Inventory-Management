package userdto

import "github.com/google/uuid"

// CreateUserRequest represents the payload to create a user (admin endpoint)
type CreateUserRequest struct {
    Name     string `json:"name" binding:"required"`
    Email    string `json:"email" binding:"required"`
    Password string `json:"password" binding:"required"`
    Role     string `json:"role" binding:"required, oneof=admin user"` // only admin can set role
}

// UpdateUserRequest represents the payload to update a user (admin endpoint)
type UpdateUserRequest struct {
    Name  string `json:"name"`
    Email string `json:"email" binding:"omitempty,email"`
    OldPassword string `json:"oldpassword" binding:"omitempty,min=8"`
    NewPassword string `json:"newpassword" binding:"omitempty,min=8"`
    Role  string `json:"role" binding:"omitempty, oneof=admin user"`
}
type UserResponse struct {
    ID uuid.UUID `json:"id"`
    Name string `json:"name"`
    Email string `json:"email"`
    Role string `json:"role"`
}

// UserDTO is the outward shape for a user
type UserDTO struct {
    ID    string      `json:"id"`
    Name  string      `json:"name"`
    Email string      `json:"email"`
    Role  string      `json:"role"`
}
 
