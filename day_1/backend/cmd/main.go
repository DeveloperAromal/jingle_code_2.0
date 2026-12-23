package main

import (
	"fmt"
	"log"
	"os"

	"github.com/DeveloperAromal/jingle_code_2.0/pkg/banner"
	"github.com/DeveloperAromal/jingle_code_2.0/pkg/logger"
	"github.com/joho/godotenv"
	_ "github.com/lib/pq"

	databaseAdapter "github.com/DeveloperAromal/jingle_code_2.0/internal/adapters/postgresql"
)

func main() {
	banner.Banner()

	if err := godotenv.Load(); err != nil {
		log.Println("Error loading .env")
	}

	dsn, err := databaseDSN(os.Getenv("ENVIRONMENT"))
	if err != nil {
		log.Fatal(err)
	}

	cfg := config{
		addr: ":8080",
		db: dbConfig{
			dsn: dsn,
		},
	}

	appLogger := logger.New(logger.INIT)

	conn := databaseAdapter.PostgresConnection(cfg.db.dsn)
	defer conn.Close()

	api := application{
		config: cfg,
		db:     conn,
	}

	r := api.mount()

	if err := api.run(r); err != nil {
		appLogger.Fatal("server failed to start")
		os.Exit(1)
	}
}

func databaseDSN(environment string) (string, error) {
	envKeys := map[string]string{
		"development": "DB_CONN_STRING",
		"production":  "DB_PROD_CONN_STRING",
		"testing":     "DB_TESTING_CONN_STRING",
	}

	key, ok := envKeys[environment]
	if !ok {
		return "", fmt.Errorf("unsupported ENVIRONMENT %q", environment)
	}

	dsn := os.Getenv(key)
	if dsn == "" {
		return "", fmt.Errorf("%s is required for %s environment", key, environment)
	}

	return dsn, nil
}
