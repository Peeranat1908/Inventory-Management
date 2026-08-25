package usecase

import (
	"context"
	"errors"
	"strings"

	userdto "main/internal/dto/user_dto"
	"main/internal/models"
	"main/internal/repo"

	"github.com/google/uuid"
	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"
)

type UserService struct {
	repo repo.UserRepository 
}

func NewUserService(repo repo.UserRepository) *UserService {
	return &UserService{repo: repo}
}

// GetUserByID (Service)
func (s *UserService) GetUserByID(ctx context.Context, id uuid.UUID) (*models.User, error) {
	idString := id.String()
	return s.repo.FindByID(ctx, idString)
}

// CreateUser (Service)
func (s *UserService) CreateUser(ctx context.Context, user *models.User) (*models.User, error) {
	// 1. Check if email already exists
	_, err := s.repo.FindByEmail(ctx, user.Email) // (อันนี้ถูกต้องแล้ว)
	if !errors.Is(err, gorm.ErrRecordNotFound) {
		return nil, errors.New("email already exists")
	}

	// 2. Hash the password
	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(user.PasswordHash), bcrypt.DefaultCost)
	if err != nil {
		return nil, errors.New("failed to hash password")
	}
	user.PasswordHash = string(hashedPassword)

	// 3. Sanitize
	user.Email = strings.ToLower(strings.TrimSpace(user.Email))
	if user.Role != models.RoleAdmin && user.Role != models.RoleUser {
		user.Role = models.RoleUser
	}

	// 4. Create user
	if err := s.repo.Create(ctx, user); err != nil { // (อันนี้ถูกต้องแล้ว)
		return nil, err
	}

	return user, nil
}

// ListUsers (Service)
// ✨ (แก้ไข) เพิ่ม ctx
func (s *UserService) ListUsers(ctx context.Context) ([]models.User, error) {
	// ✨ (แก้ไข) ส่ง ctx
	return s.repo.List(ctx)
}

// UpdateUser (Service)
func (s *UserService) UpdateUser(ctx context.Context, id string, req userdto.UpdateUserRequest) (*models.User, error) {
	// 1) ค้นหา
	user, err := s.repo.FindByID(ctx, id)
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, errors.New("user not found")
		}
		return nil, err
	}

	// 2) อัปเดตฟิลด์ทั่วไป (name/email/role)
	applyUpdatableUserFields(user, req)

	// 3) อัปเดตรหัสผ่าน (ถ้าร้องขอ)
	if err := updatePasswordIfNeeded(user, req); err != nil {
		return nil, err
	}

	// 4) บันทึก
	if err := s.repo.Update(ctx, user); err != nil {
		return nil, err
	}
	return user, nil
}

// applyUpdatableUserFields ปรับค่าฟิลด์ที่แก้ไขได้ตาม request โดยไม่เพิ่มเงื่อนไขซ้อนใน main flow
func applyUpdatableUserFields(user *models.User, req userdto.UpdateUserRequest) {
	if strings.TrimSpace(req.Name) != "" {
		user.Name = strings.TrimSpace(req.Name)
	}
	if strings.TrimSpace(req.Email) != "" {
		user.Email = strings.ToLower(strings.TrimSpace(req.Email))
	}
	if strings.TrimSpace(req.Role) != "" {
		role := models.Role(strings.TrimSpace(req.Role))
		if role.Valid() {
			user.Role = role
		}
	}
}

// updatePasswordIfNeeded จัดการ logic การอัปเดตรหัสผ่านทั้งหมด และคืน error ตามข้อความเดิมเพื่อไม่กระทบ frontend
func updatePasswordIfNeeded(user *models.User, req userdto.UpdateUserRequest) error {
	if strings.TrimSpace(req.NewPassword) == "" { // ไม่มีการขอเปลี่ยนรหัสผ่าน
		return nil
	}
	if strings.TrimSpace(req.OldPassword) == "" { // ต้องมีรหัสผ่านเก่า
		return errors.New("กรุณาระบุรหัสผ่านเก่า")
	}

	// ตรวจ old password
	if err := bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), []byte(req.OldPassword)); err != nil {
		return errors.New("รหัสผ่านเก่าไม่ถูกต้อง")
	}

	// ป้องกันซ้ำกับรหัสเดิม
	if err := bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), []byte(req.NewPassword)); err == nil {
		return errors.New("New password must be different from old password")
	}

	// Hash รหัสใหม่
	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(req.NewPassword), bcrypt.DefaultCost)
	if err != nil {
		return errors.New("failed to hash new password")
	}
	user.PasswordHash = string(hashedPassword)
	return nil
}

// DeleteUser (Service)
func (s *UserService) DeleteUser(ctx context.Context, id string) error {
	// 1. ตรวจสอบว่ามี User
	// ✨ (แก้ไข) ส่ง ctx
	_, err := s.repo.FindByID(ctx, id)
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return errors.New("user not found")
		}
		return err
	}

	// 2. ลบ
	// ✨ (แก้ไข) ส่ง ctx
	return s.repo.Delete(ctx, id)
}