package models


import(
	"time"
	"github.com/google/uuid"
	"gorm.io/gorm"
)

type Category struct {
    CategoryID   uuid.UUID `gorm:"type:uuid;primaryKey" json:"id"`
    CategoryName string    `gorm:"type:varchar(100);uniqueIndex;not null" json:"name"`
    CreatedAt    time.Time `json:"-"`
    UpdatedAt    time.Time `json:"-"`
}

func (c *Category) BeforeCreate(tx *gorm.DB) error {
    if c.CategoryID == uuid.Nil {
        c.CategoryID = uuid.New()
    }
    return nil
}