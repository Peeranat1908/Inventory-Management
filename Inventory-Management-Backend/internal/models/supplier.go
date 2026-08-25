package models


import (
	"time"
	"github.com/google/uuid"
	"gorm.io/gorm"
)


type Supplier struct {
	SupplierID uuid.UUID   `gorm:"type:uuid;primaryKey" json:"id"`
	Name string `gorm:"size:100;not null;index" json:"name"`
	Address string `gorm:"size:255;not null" json:"address"`
	Phone string `gorm:"size:15;not null;uniqueIndex;check:phone_digits, phone ~ '^[0-9]{7,15}$'" json:"phone"`
	Email string `gorm:"uniqueIndex;size:255;not null" json:"email"`
	Products  []Product `gorm:"foreignKey:SupplierID;constraint:OnUpdate:CASCADE,OnDelete:RESTRICT;" json:"-"`

	CreatedAt time.Time `json:"created_at"`
    UpdatedAt time.Time `json:"updated_at"`
}

func (s *Supplier) BeforeCreate(tx *gorm.DB) error {
    if s.SupplierID == uuid.Nil {
        s.SupplierID = uuid.New()
    }
    return nil
}
