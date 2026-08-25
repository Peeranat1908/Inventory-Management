package orderdto

import "time"

type CreateOrderRequest struct {
    Name         string   `json:"name"`
    UserName     string   `json:"user_name"`
    CustomerName string   `json:"customer_name,omitempty"` // ← Optional customer name
    Products     []string `json:"products"`
    TotalCost    float64  `json:"total_cost"`
}

type OrderDTO struct {
    ID           string    `json:"id"`
    Name         string    `json:"name"`
    UserName     string    `json:"user_name"`
    CustomerName string    `json:"customer_name,omitempty"` // ← Changed
    Products     []string  `json:"products"`
    TotalCost    float64   `json:"total_cost"`
    Status       string    `json:"status"`
    CreatedAt    time.Time `json:"created_at"`
    UpdatedAt    time.Time `json:"updated_at"`
}

type UpdateOrderRequest struct {
    Name         *string   `json:"name,omitempty"`
    UserName     *string   `json:"user_name,omitempty"`
    CustomerName *string   `json:"customer_name,omitempty"` // ← Changed
    Products     *[]string `json:"products,omitempty"`
    Status       string    `json:"status"`
}