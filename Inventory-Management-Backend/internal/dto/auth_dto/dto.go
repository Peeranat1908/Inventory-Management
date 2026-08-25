package authdto

type RegisterRequest struct {
    Email    string `json:"email" validate:"required,email"`
    Password string `json:"password" validate:"required,min=6"`
    Role     string `json:"role" validate:"omitempty,oneof=user admin"`
}

type LoginRequest struct {
    Email    string `json:"email" validate:"required,email"`
    Password string `json:"password" validate:"required,min=6"`
}
type LoginResponse struct {
    Token string      `json:"token"`
    User  UserResponse `json:"user"`
}

type UserResponse struct {
    ID    string `json:"id"`
    Email string `json:"email"`
}
