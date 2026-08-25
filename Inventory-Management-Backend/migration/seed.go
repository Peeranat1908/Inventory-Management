package migration

import (
	"log"
	"main/internal/models"
	"time"

	"github.com/google/uuid"
	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"
)

func SeedAdmin(db *gorm.DB) error {
	var userCount int64
	db.Model(&models.User{}).Count(&userCount)

	if userCount == 0 {
		log.Println("No users found, seeding admin user...")

		hashedPassword, err := bcrypt.GenerateFromPassword([]byte("adminpassword"), bcrypt.DefaultCost)
		if err != nil {
			return err
		}

		admin := models.User{
			Email:        "admin@example.com",
			PasswordHash: string(hashedPassword),
			Role:         models.RoleAdmin,
		}

		if err := db.Create(&admin).Error; err != nil {
			return err
		}
		log.Println("Admin user seeded successfully!")
	} else {
		log.Println("Users already exist, skipping seed.")
	}
	return nil
}

func SeedCategories(db *gorm.DB) error {
	var count int64
	if err := db.Model(&models.Category{}).Count(&count).Error; err != nil {
		return err
	}
	if count > 0 {
		log.Println("Categories already exist, skipping category seed.")
		return nil
	}

	log.Println("No categories found, seeding sample categories...")
	categories := []models.Category{
		{CategoryName: "Electronics"},
		{CategoryName: "Furnitures"},
		{CategoryName: "Groceries"},
	}
	if err := db.Create(&categories).Error; err != nil {
		return err
	}
	log.Println("Categories seeded successfully!")
	return nil
}

func SeedSuppliers(db *gorm.DB) error {
	var count int64
	if err := db.Model(&models.Supplier{}).Count(&count).Error; err != nil {
		return err
	}
	if count > 0 {
		log.Println("Suppliers already exist, skipping supplier seed.")
		return nil
	}

	log.Println("No suppliers found, seeding sample suppliers...")
	now := time.Now()
	suppliers := []models.Supplier{
		{
			SupplierID: uuid.New(),
			Name:    "Acme Corp",
			Address: "123 Market St, Springfield",
			Phone:   "1234567890",
			Email:   "contact@acme.example",
			CreatedAt: now,
			UpdatedAt: now,
		},
		{
			SupplierID: uuid.New(),
			Name:    "Globex LLC",
			Address: "456 Industrial Ave, Metropolis",
			Phone:   "2345678901",
			Email:   "sales@globex.example",
			CreatedAt: now,
			UpdatedAt: now,
		},
		{
			SupplierID: uuid.New(),
			Name:    "Soylent Co",
			Address: "789 Factory Rd, Gotham",
			Phone:   "3456789012",
			Email:   "support@soylent.example",
			CreatedAt: now,
			UpdatedAt: now,
		},
	}
	if err := db.Create(&suppliers).Error; err != nil {
		return err
	}
	log.Println("Suppliers seeded successfully!")
	return nil
}

