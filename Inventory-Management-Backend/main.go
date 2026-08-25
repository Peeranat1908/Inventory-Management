package main

import (
	"log"
	"main/config"
	"main/internal/server"
	"main/migration"
	"os"

	"github.com/joho/godotenv"
)

func main() {
    if err := godotenv.Load(); err != nil {
        log.Println("No .env file found, using environment variables")
    }

    db := config.InitDatabase()

    // Run migrations
    if err := migration.Migrate(db); err != nil {
        log.Fatalf("migration failed: %v", err)
    }

    // Seed admin user
    if err := migration.SeedAdmin(db); err != nil {
        log.Fatalf("seeding admin failed: %v", err)
    }

    // Seed base reference data
    if err := migration.SeedCategories(db); err != nil {
        log.Fatalf("seeding categories failed: %v", err)
    }
    if err := migration.SeedSuppliers(db); err != nil {
        log.Fatalf("seeding suppliers failed: %v", err)
    }

    // Start server
    app := server.Setup(db)
    host := os.Getenv("HOST")
    if host == "" {
        host = "0.0.0.0"
    }
    port := os.Getenv("PORT")
    if port == "" {
        port = "18080"
    }
    log.Printf("Server running at http://%s:%s", host, port)
    log.Fatal(app.Listen(host + ":" + port))
}