package game

import (
	"errors"
	"net/http"
	"strings"
	"time"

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

func (hdlr *handler) CreateGame(c *gin.Context) {
	var req createGameRequest

	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c.Writer, false, http.StatusBadRequest, "Choose a quiz to host.")
		return
	}

	game, err := hdlr.srv.CreateGame(c.Request.Context(), req.QuizID, userID(c))
	reply(c, http.StatusCreated, game, "Game created", err)
}

func (hdlr *handler) ListGames(c *gin.Context) {
	games, err := hdlr.srv.ListGames(c.Request.Context(), userID(c))
	reply(c, http.StatusOK, games, "Games loaded", err)
}

func (hdlr *handler) JoinGame(c *gin.Context) {
	var req joinGameRequest

	if err := c.ShouldBindJSON(&req); err != nil || strings.TrimSpace(req.Nickname) == "" {
		response.Error(c.Writer, false, http.StatusBadRequest,
			"Enter the 6-digit game code and a nickname of up to 30 characters.")
		return
	}

	game, err := hdlr.srv.JoinGame(c.Request.Context(), userID(c), req.JoinCode, strings.TrimSpace(req.Nickname))
	reply(c, http.StatusOK, game, "Joined the game", err)
}

func (hdlr *handler) GetGame(c *gin.Context) {
	gameID, ok := pathID(c, "gameId")
	if !ok {
		writeError(c, ErrGameNotFound)
		return
	}

	game, err := hdlr.srv.GetGame(c.Request.Context(), gameID, userID(c))
	reply(c, http.StatusOK, game, "Game loaded", err)
}

func (hdlr *handler) SetStatus(c *gin.Context) {
	gameID, ok := pathID(c, "gameId")
	if !ok {
		writeError(c, ErrGameNotFound)
		return
	}

	var req statusRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c.Writer, false, http.StatusBadRequest,
			"Set status to question, reveal, leaderboard or finished.")
		return
	}

	game, err := hdlr.srv.SetStatus(c.Request.Context(), gameID, userID(c), req.Status)
	reply(c, http.StatusOK, game, "Game updated", err)
}

func (hdlr *handler) SetStartTime(c *gin.Context) {
	gameID, ok := pathID(c, "gameId")
	if !ok {
		writeError(c, ErrGameNotFound)
		return
	}

	var req startTimeRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c.Writer, false, http.StatusBadRequest, "Enter a valid start time.")
		return
	}
	if req.StartsAt != nil && !req.StartsAt.After(time.Now()) {
		response.Error(c.Writer, false, http.StatusBadRequest, "Choose a start time in the future.")
		return
	}

	game, err := hdlr.srv.SetStartTime(c.Request.Context(), gameID, userID(c), req.StartsAt)
	reply(c, http.StatusOK, game, "Start time saved", err)
}

func (hdlr *handler) Answer(c *gin.Context) {
	gameID, ok := pathID(c, "gameId")
	if !ok {
		writeError(c, ErrGameNotFound)
		return
	}

	optionID, ok := bindAnswer(c)
	if !ok {
		return
	}

	err := hdlr.srv.Answer(c.Request.Context(), gameID, userID(c), optionID)
	reply(c, http.StatusCreated, nil, "Answer saved", err)
}

func (hdlr *handler) Leaderboard(c *gin.Context) {
	gameID, ok := pathID(c, "gameId")
	if !ok {
		writeError(c, ErrGameNotFound)
		return
	}

	entries, err := hdlr.srv.Leaderboard(c.Request.Context(), gameID, userID(c))
	reply(c, http.StatusOK, entries, "Leaderboard loaded", err)
}

func (hdlr *handler) StartPractice(c *gin.Context) {
	gameID, ok := pathID(c, "gameId")
	if !ok {
		writeError(c, ErrGameNotFound)
		return
	}

	attempt, err := hdlr.srv.StartPractice(c.Request.Context(), gameID, userID(c))
	reply(c, http.StatusCreated, attempt, "Practice started", err)
}

func (hdlr *handler) ListPractice(c *gin.Context) {
	gameID, ok := pathID(c, "gameId")
	if !ok {
		writeError(c, ErrGameNotFound)
		return
	}

	attempts, err := hdlr.srv.ListPractice(c.Request.Context(), gameID, userID(c))
	reply(c, http.StatusOK, attempts, "Practice attempts loaded", err)
}

func (hdlr *handler) AnswerPractice(c *gin.Context) {
	gameID, ok := pathID(c, "gameId")
	if !ok {
		writeError(c, ErrGameNotFound)
		return
	}
	attemptID, ok := pathID(c, "attemptId")
	if !ok {
		writeError(c, ErrAttemptNotFound)
		return
	}

	optionID, ok := bindAnswer(c)
	if !ok {
		return
	}

	answer, err := hdlr.srv.AnswerPractice(c.Request.Context(), gameID, userID(c), attemptID, optionID)
	reply(c, http.StatusCreated, answer, "Answer checked", err)
}

func userID(c *gin.Context) int64 {
	return auth.CurrentSession(c).User.ID
}

func bindAnswer(c *gin.Context) (int64, bool) {
	var req answerRequest

	if err := c.ShouldBindJSON(&req); err != nil {
		response.Error(c.Writer, false, http.StatusBadRequest, "Choose an option.")
		return 0, false
	}
	return req.OptionID, true
}

func reply(c *gin.Context, status int, data any, message string, err error) {
	if err != nil {
		writeError(c, err)
		return
	}
	response.Success(c.Writer, true, status, data, message)
}

func writeError(c *gin.Context, err error) {
	status, message := http.StatusInternalServerError, ErrInternal.Error()

	switch {
	case errors.Is(err, ErrGameNotFound), errors.Is(err, ErrWrongJoinCode),
		errors.Is(err, ErrOptionNotFound), errors.Is(err, ErrAttemptNotFound):
		status, message = http.StatusNotFound, err.Error()
	case errors.Is(err, ErrQuizNotReady), errors.Is(err, ErrInvalidMove), errors.Is(err, ErrCannotSchedule),
		errors.Is(err, ErrNoMoreQuestions), errors.Is(err, ErrAnswersClosed),
		errors.Is(err, ErrAlreadyAnswered), errors.Is(err, ErrLeaderboardHidden),
		errors.Is(err, ErrGameNotFinished):
		status, message = http.StatusConflict, err.Error()
	}

	response.Error(c.Writer, false, status, message)
}
