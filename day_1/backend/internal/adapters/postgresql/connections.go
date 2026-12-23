package postgresql

import (
	"database/sql"
	"fmt"
	"net/url"
	"os"
	"strings"
	"time"

	"github.com/DeveloperAromal/jingle_code_2.0/pkg/logger"
	_ "github.com/jackc/pgx/v5/stdlib"
)

func withSimpleProtocol(connStr string) string {
	if strings.Contains(connStr, "default_query_exec_mode") {
		return connStr
	}

	if strings.HasPrefix(connStr, "postgres://") || strings.HasPrefix(connStr, "postgresql://") {
		u, err := url.Parse(connStr)
		if err != nil {
			return connStr
		}
		q := u.Query()
		q.Set("default_query_exec_mode", "simple_protocol")
		u.RawQuery = q.Encode()
		return u.String()
	}

	return connStr + " default_query_exec_mode=simple_protocol"
}

func PostgresConnection(connStr string) *sql.DB {
	logger := logger.New(logger.DEBUG)

	conn, err := sql.Open("pgx", withSimpleProtocol(connStr))
	if err != nil {
		panic(err)
	}

	conn.SetMaxOpenConns(20)
	conn.SetMaxIdleConns(10)
	conn.SetConnMaxLifetime(30 * time.Minute)

	if err := conn.Ping(); err != nil {
		logger.Error(fmt.Sprintf("database not reachable: %s", err))
		os.Exit(1)
	}
	fmt.Println(connStr)
	logger.Success("connected to database")

	return conn
}
