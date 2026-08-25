package repo

import (
	"context" // ✨ ตรวจสอบว่ามี Import
	"main/internal/models"

	"gorm.io/gorm"
)

// UserRepository Interface
// ✨ (แก้ไข) เพิ่ม ctx เข้าไปในทุก Method
type UserRepository interface {
	Create(ctx context.Context, user *models.User) error
	FindByID(ctx context.Context, id string) (*models.User, error)
	FindByEmail(ctx context.Context, email string) (*models.User, error)
	List(ctx context.Context) ([]models.User, error)
	Update(ctx context.Context, user *models.User) error
	Delete(ctx context.Context, id string) error
}

type userRepository struct {
	db *gorm.DB
}

func NewUserRepository(db *gorm.DB) UserRepository {
	return &userRepository{db}
}

// ✨ (แก้ไข) เพิ่ม ctx และ .WithContext(ctx)
func (r *userRepository) Create(ctx context.Context, user *models.User) error {
	return r.db.WithContext(ctx).Create(user).Error
}

// ✨ (แก้ไข) เพิ่ม ctx และ .WithContext(ctx)
func (r *userRepository) FindByID(ctx context.Context, id string) (*models.User, error) {
	var user models.User
	err := r.db.WithContext(ctx).First(&user, "user_id = ?", id).Error
	return &user, err
}

// (อันนี้ถูกต้องอยู่แล้ว)
func (r *userRepository) FindByEmail(ctx context.Context, email string) (*models.User, error) {
	var user models.User
	err := r.db.WithContext(ctx).Where("email = ?", email).First(&user).Error
	return &user, err
}

// ✨ (แก้ไข) เพิ่ม ctx และ .WithContext(ctx)
func (r *userRepository) List(ctx context.Context) ([]models.User, error) {
	var users []models.User
	err := r.db.WithContext(ctx).Find(&users).Error
	return users, err
}

// ✨ (แก้ไข) เพิ่ม ctx และ .WithContext(ctx)
func (r *userRepository) Update(ctx context.Context, user *models.User) error {
	return r.db.WithContext(ctx).Save(user).Error
}

// ✨ (แก้ไข) เพิ่ม ctx และ .WithContext(ctx)
func (r *userRepository) Delete(ctx context.Context, id string) error {
	return r.db.WithContext(ctx).Where("user_id = ?", id).Delete(&models.User{}).Error
}