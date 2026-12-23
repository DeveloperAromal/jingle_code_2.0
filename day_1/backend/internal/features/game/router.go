package game

import (
	"database/sql"

	"github.com/DeveloperAromal/jingle_code_2.0/internal/features/auth"
	"github.com/DeveloperAromal/jingle_code_2.0/internal/features/quiz"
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
	return "/games"
}

func (rtr *Router) Register(reg *gin.RouterGroup) {
	repo := NewRepository(rtr.db)
	service := NewService(repo, quiz.NewRepository(rtr.db))
	handler := NewHandler(service)

	reg.Use(auth.RequireLogin(rtr.db))

	reg.GET("", handler.ListGames)
	reg.POST("", handler.CreateGame)
	reg.POST("/join", handler.JoinGame)
	reg.GET("/:gameId", handler.GetGame)
	reg.PUT("/:gameId/status", handler.SetStatus)
	reg.PUT("/:gameId/start-time", handler.SetStartTime)
	reg.POST("/:gameId/answers", handler.Answer)
	reg.GET("/:gameId/leaderboard", handler.Leaderboard)
	reg.GET("/:gameId/practice", handler.ListPractice)
	reg.POST("/:gameId/practice", handler.StartPractice)
	reg.POST("/:gameId/practice/:attemptId/answers", handler.AnswerPractice)

}
