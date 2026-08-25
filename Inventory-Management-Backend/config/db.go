package config

import (
    "fmt"
    "os"
    "strings"

    "gorm.io/driver/postgres"
    "gorm.io/gorm"
)


func getenvAny(keys ...string) string {
    for _, k := range keys {
        if v := os.Getenv(k); v != "" {
            return v
        }
    }
    return ""
}

func dsnFromEnv() string {
    if url := os.Getenv("DATABASE_URL"); url != "" && !strings.Contains(url, "${") {
        return url
    }
    host := getenvAny("DB_HOST", "PGHOST", "POSTGRES_HOST")
    if host == "" {
        host = "postgres"
    }
    port := getenvAny("DB_PORT", "PGPORT", "POSTGRES_PORT")
    if port == "" {
        port = "5432"
    }
    user := getenvAny("DB_USER", "PGUSER", "POSTGRES_USER")
    if user == "" {
        user = "postgres"
    }
    pass := getenvAny("DB_PASSWORD", "PGPASSWORD", "POSTGRES_PASSWORD")
    if pass == "" {
        pass = "postgres"
    }
    db := getenvAny("DB_NAME", "PGDATABASE", "POSTGRES_DB")
    if db == "" {
        db = "postgres"
    }
    ssl := getenvAny("PGSSLMODE")
    if ssl == "" {
        ssl = "disable"
    }
    tz := getenvAny("TIMEZONE")
    if tz == "" {
        tz = "UTC"
    }
    return fmt.Sprintf("host=%s user=%s password=%s dbname=%s port=%s sslmode=%s TimeZone=%s",
        host, user, pass, db, port, ssl, tz)
}

func getenvDefault(key, def string) string {
    if v := os.Getenv(key); v != "" {
        return v
    }
    return def
}

func InitDatabase() *gorm.DB {
    dsn := dsnFromEnv()
    db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{
        DisableForeignKeyConstraintWhenMigrating: true,
        PrepareStmt:                              true,
    })
    if err != nil {
        panic("failed to connect database: " + err.Error())
    }
    return db
}