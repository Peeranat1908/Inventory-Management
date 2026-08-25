package models

import (
    "time"

    "github.com/google/uuid"
    "github.com/lib/pq"
)

type OrderStatus string

const (
    OrderStatusPending   OrderStatus = "pending"
    OrderStatusPaid      OrderStatus = "paid"
    OrderStatusShipped   OrderStatus = "shipped"
    OrderStatusCompleted OrderStatus = "completed"
    OrderStatusCanceled  OrderStatus = "canceled"
)

type Order struct {
    OrderID uuid.UUID `gorm:"type:uuid;primaryKey;default:gen_random_uuid();column:order_id" json:"id"`

    Name string `gorm:"type:text;not null;column:name" json:"name"`


    TotalAmount int64 `gorm:"not null;check:total_amount>=0;column:total_amount" json:"total_amount"`
    Status OrderStatus `gorm:"type:text;not null;default:'pending';column:status" json:"status"`
    ProductIDs pq.StringArray `gorm:"type:text[];column:product_ids" json:"product_ids"`
    TotalCost float64 `gorm:"not null;check:total_cost>=0;column:total_cost" json:"total_cost"`

    CustomerName string `gorm:"type:text;column:customer_name" json:"customer_name"`

    CreatedAt time.Time `gorm:"autoCreateTime;column:created_at" json:"created_at"`
    UpdatedAt time.Time `gorm:"autoUpdateTime;column:updated_at" json:"updated_at"`
}