package main

import (
	"cmp"
	"database/sql"
	"log"
	"net/http"
	"os"
	"strings"
	"time"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"

	authModule "github.com/DeveloperAromal/jingle_code_2.0/internal/features/auth"
	gameModule "github.com/DeveloperAromal/jingle_code_2.0/internal/features/game"
	leaderboardModule "github.com/DeveloperAromal/jingle_code_2.0/internal/features/leaderboard"
	quizModule "github.com/DeveloperAromal/jingle_code_2.0/internal/features/quiz"
	routers "github.com/DeveloperAromal/jingle_code_2.0/internal/interfaces"
)

const (
	version       = "1.0.0"
	serverTimeout = 120 * time.Second
)

var startTime = time.Now()

var defaultOrigins = []string{
	"http://localhost:3000",
	"http://192.168.220.33:3000",
	"http://10.163.51.223:3000",
	"https://looope.vercel.app",
	"https://looope-partner.vercel.app",
}

type config struct {
	addr string
	db   dbConfig
}

type dbConfig struct {
	dsn string
}

type application struct {
	config config
	db     *sql.DB
}

func (app *application) mount() *gin.Engine {
	if os.Getenv("ENVIRONMENT") == "production" {
		gin.SetMode(gin.ReleaseMode)
	}

	r := gin.Default()
	r.Use(corsMiddleware())

	r.GET("/", handleRoot)
	r.GET("/health", handleHealth)

	app.registerModules(r.Group("/api/v1"))

	return r
}

func (app *application) registerModules(api *gin.RouterGroup) {
	modules := []routers.RouterInterface{
		authModule.NewRouter(app.db),
		quizModule.NewRouter(app.db),
		gameModule.NewRouter(app.db),
		leaderboardModule.NewRouter(app.db),
	}

	for _, m := range modules {
		m.Register(api.Group(m.BasePath()))
	}
}

func (app *application) run(h http.Handler) error {
	srv := &http.Server{
		Addr:         app.config.addr,
		Handler:      h,
		ReadTimeout:  serverTimeout,
		WriteTimeout: serverTimeout,
		IdleTimeout:  serverTimeout,
	}

	log.Printf("server has started at %s", app.config.addr)

	return srv.ListenAndServe()
}

func corsMiddleware() gin.HandlerFunc {
	origins := append([]string(nil), defaultOrigins...)
	for _, origin := range strings.Split(os.Getenv("FRONTEND_ORIGINS"), ",") {
		if origin = strings.TrimSpace(origin); origin != "" {
			origins = append(origins, origin)
		}
	}

	return cors.New(cors.Config{
		AllowOrigins:     origins,
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
		MaxAge:           12 * time.Hour,
	})
}

func handleRoot(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"status": "active"})
}

func handleHealth(c *gin.Context) {
	uptime := time.Since(startTime)

	c.JSON(http.StatusOK, gin.H{
		"status":    "active",
		"timestamp": time.Now().UTC(),
		"uptime": gin.H{
			"seconds": int(uptime.Seconds()),
			"human":   uptime.String(),
		},
		"env":     cmp.Or(os.Getenv("ENVIRONMENT"), "development"),
		"version": version,
	})
}
