package game

import (
	"errors"
	"slices"
	"strconv"

	"github.com/DeveloperAromal/jingle_code_2.0/internal/features/quiz"
	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5/pgconn"
)

// nextStatuses lists where the host can move the game from each status.
var nextStatuses = map[string][]string{
	StatusLobby:       {StatusQuestion, StatusFinished},
	StatusQuestion:    {StatusReveal, StatusFinished},
	StatusReveal:      {StatusLeaderboard, StatusQuestion, StatusFinished},
	StatusLeaderboard: {StatusQuestion, StatusFinished},
}

// safeErrors are the errors that repositories return on purpose.
var safeErrors = []error{
	ErrGameNotFound,
	ErrWrongJoinCode,
	ErrQuizNotReady,
	ErrInvalidMove,
	ErrCannotSchedule,
	ErrNoMoreQuestions,
	ErrOptionNotFound,
	ErrAttemptNotFound,
}

func canMove(from, to string) bool {
	return slices.Contains(nextStatuses[from], to)
}

func startIsDue(game GameModel) bool {
	return game.Status == StatusLobby && game.StartsAt != nil && !game.StartsAt.After(game.ServerTime)
}

func timeIsUp(game GameModel) bool {
	return game.Status == StatusQuestion && game.QuestionClosesAt != nil && !game.QuestionClosesAt.After(game.ServerTime)
}

func pathID(c *gin.Context, name string) (int64, bool) {
	id, err := strconv.ParseInt(c.Param(name), 10, 64)
	return id, err == nil && id > 0
}

// toQuestion copies a quiz question and only includes the answer if revealed.
func toQuestion(question quiz.QuestionModel, number int, revealed bool) QuestionModel {
	result := QuestionModel{
		ID:           question.ID,
		Number:       number,
		QuestionText: question.QuestionText,
		Points:       question.Points,
		TimeLimitSec: question.TimeLimitSec,
		Options:      make([]OptionModel, len(question.Options)),
	}

	for i, option := range question.Options {
		result.Options[i] = OptionModel{ID: option.ID, OptionText: option.OptionText}
		if revealed {
			result.Options[i].IsCorrect = &option.IsCorrect
		}
	}

	return result
}

func pgCode(err error) string {
	var pgErr *pgconn.PgError
	if errors.As(err, &pgErr) {
		return pgErr.Code
	}
	return ""
}

// publicError keeps errors that are safe to show, translates the given
// Postgres error codes and hides everything else.
func publicError(err error, codes map[string]error) error {
	if err == nil {
		return nil
	}
	for _, safe := range safeErrors {
		if errors.Is(err, safe) {
			return safe
		}
	}
	if known, ok := codes[pgCode(err)]; ok {
		return known
	}
	return ErrInternal
}
