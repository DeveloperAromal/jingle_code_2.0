package leaderboard

import (
	"net/http"

	"github.com/DeveloperAromal/jingle_code_2.0/internal/features/auth"
	formatter "github.com/DeveloperAromal/jingle_code_2.0/pkg/formate"
	"github.com/gin-gonic/gin"
)

type handler struct {
	srv Service
}

func NewHandler(srv Service) *handler {
	return &handler{srv: srv}
}

var response = formatter.NewRepository()

func (hdlr *handler) Overall(c *gin.Context) {
	result, err := hdlr.srv.Overall(c.Request.Context(), auth.CurrentSession(c).User.ID)
	if err != nil {
		response.Error(c.Writer, false, http.StatusInternalServerError, err.Error())
		return
	}

	response.Success(c.Writer, true, http.StatusOK, result, "Leaderboard loaded")
}
