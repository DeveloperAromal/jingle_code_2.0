package quiz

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
	return "/quizzes"
}

func (rtr *Router) Register(reg *gin.RouterGroup) {
	repo := NewRepository(rtr.db)
	service := NewService(repo)
	handler := NewHandler(service)

	reg.Use(auth.RequireLogin(rtr.db))

	reg.GET("", handler.ListQuizzes)
	reg.GET("/:quizId", handler.GetQuiz)
	admin := reg.Group("", auth.RequireAdmin)
	admin.POST("", handler.CreateQuiz)
	admin.PUT("/:quizId", handler.UpdateQuiz)
	admin.DELETE("/:quizId", handler.DeleteQuiz)
	admin.POST("/:quizId/questions", handler.CreateQuestion)
	admin.PUT("/:quizId/questions/:questionId", handler.UpdateQuestion)
	admin.DELETE("/:quizId/questions/:questionId", handler.DeleteQuestion)
}
