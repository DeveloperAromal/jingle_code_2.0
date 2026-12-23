package leaderboard

import (
	"database/sql"

	"github.com/DeveloperAromal/jingle_code_2.0/internal/features/auth"
	"github.com/gin-gonic/gin"
)

type Router struct {
	db *sql.DB
}

func NewRouter(db *sql.DB) *Router {
	return &Router{
		db: db,
	}
}

func (rtr *Router) BasePath() string {
	return "/leaderboard"
}

func (rtr *Router) Register(reg *gin.RouterGroup) {
	repo := NewRepository(rtr.db)
	service := NewService(repo)
	handler := NewHandler(service)

	reg.Use(auth.RequireLogin(rtr.db))

	reg.GET("", handler.Overall)
}
