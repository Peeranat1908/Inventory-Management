package models

import ("time"

        "github.com/google/uuid"
        "gorm.io/gorm"

)

//เก็บ role เป็น struct เเทน string เผื่อมีเพิ่ม
type Role string

const (
    RoleUser  Role = "user"
    RoleAdmin Role = "admin"
)

func (r Role) Valid() bool {
    return r == RoleUser || r == RoleAdmin
}

type User struct {
	UserID  uuid.UUID `gorm:"type:uuid;primaryKey" json:"id"`
    Name      string    `gorm:"type:varchar(100);" json:"name"`
    Role    Role      `gorm:"type:text;not null;default:'user';check:user_role_valid,role in ('user','admin')" json:"role"`
	Email        string    `gorm:"uniqueIndex;size:255;not null" json:"email"`
    Password     string    `gorm:"-" json:"-"`           
    PasswordHash string    `gorm:"size:255;not null" json:"-"`
    CreatedAt    time.Time `json:"created_at"`
    UpdateAt     time.Time `json:"updated_at"`
}

func (u *User) BeforeCreate(tx *gorm.DB) (err error) {
    if u.UserID == uuid.Nil {
        u.UserID = uuid.New()
    }

    if !u.Role.Valid() {
        u.Role = RoleUser
    }
   
    return nil
}