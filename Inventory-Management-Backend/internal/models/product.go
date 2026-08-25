package models

import (
	"time"
	"github.com/google/uuid"
	"gorm.io/gorm"
)

type Product struct {
	ProductID    uuid.UUID `gorm:"type:uuid;primaryKey" json:"id"`
	Name         string    `gorm:"size:100;not null;index" json:"name"`
	PricePerUnit float64   `gorm:"type:numeric(12,2);not null;check:price_per_unit_nonneg,price_per_unit>=0" json:"price_per_unit"`
	Description  string    `gorm:"size:255;not null" json:"description"`
	Unit         int       `gorm:"not null;default:0;check:unit_nonneg,unit>=0" json:"unit"`

    SupplierID uuid.UUID `gorm:"type:uuid" json:"supplierId"`
    Supplier   Supplier  `gorm:"foreignKey:SupplierID;constraint:OnUpdate:CASCADE,OnDelete:RESTRICT;" json:"-"`

	CreatedAt  time.Time `gorm:"column:created_at" json:"created_at"`
    UpdatedAt  time.Time `gorm:"column:updated_at" json:"updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"deleted_at,omitempty"`

	CategoryID uuid.UUID `gorm:"type:uuid" json:"category_id"`
    Category Category `gorm:"foreignKey:CategoryID;constraint:OnUpdate:CASCADE,OnDelete:SET NULL;" json:"-"`
}

func (p *Product) BeforeCreate(tx *gorm.DB) error {
    if p.ProductID == uuid.Nil {
        p.ProductID = uuid.New()
    }
    return nil
}