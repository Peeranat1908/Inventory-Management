package models

import (
    "time"

    "github.com/google/uuid"
    "gorm.io/gorm"
)

type ProductStockEvent struct {
    ID             uuid.UUID `gorm:"type:uuid;primaryKey" json:"id"`
    ProductID      uuid.UUID `gorm:"type:uuid;index" json:"product_id"`
    Action         string    `gorm:"size:20;index" json:"action"` // "created" | "updated" | "deleted"
    QuantityBefore int       `json:"quantity_before"`
    QuantityAfter  int       `json:"quantity_after"`
    Delta          int       `json:"delta"`
    CreatedAt      time.Time `json:"created_at"`
}

func (e *ProductStockEvent) BeforeCreate(tx *gorm.DB) (err error) {
    if e.ID == uuid.Nil {
        e.ID = uuid.New()
    }
    return nil
}