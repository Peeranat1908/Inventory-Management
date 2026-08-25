package productdto

import "time"

type CreateProductRequest struct {
    ID           string  `json:"id,omitempty"` // optional; server may generate if empty
    Name         string  `json:"name"`
    PricePerUnit float64 `json:"price_per_unit"`
    Description  string  `json:"description"`
    Unit         int     `json:"unit"`
    SupplierID   string  `json:"supplier_id"`
    CategoryID   string  `json:"category_id"` 
    CreatedAt   time.Time `json:"created_at"`
    UpdatedAt    time.Time `json:"updated_at"`
}

type ProductDTO struct {
    ID           string  `json:"id"`
    Name         string  `json:"name"`
    PricePerUnit float64 `json:"price_per_unit"`
    Description  string  `json:"description"`
    Unit         int     `json:"unit"`
    SupplierID   string  `json:"supplier_id"`
    CategoryID   string  `json:"category_id"` 
    CreatedAt   time.Time `json:"created_at"`
    UpdatedAt    time.Time `json:"updated_at"`
}

type UpdateProductRequest struct {
    Name        *string  `json:"name,omitempty"`
    PricePerUnit *float64 `json:"price_per_unit,omitempty"`
    Description *string  `json:"description,omitempty"`
    Unit        *int     `json:"unit,omitempty"`
    SupplierID  *string  `json:"supplier_id,omitempty"`
    CategoryID   *string  `json:"category_id,omitempty"` 
    CreatedAt   time.Time `json:"created_at"`
    UpdatedAt    time.Time `json:"updated_at"`
}

type ProductHistoryEvent struct {
    ProductID string    `json:"product_id"`
    Name      string    `json:"name"`
    Action    string    `json:"action"`    
    Timestamp time.Time `json:"timestamp"`
    QuantityBefore int  `json:"quantity_before"`
    QuantityAfter  int  `json:"quantity_after"`
    Delta          int  `json:"delta"`
}