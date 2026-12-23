package quiz

import (
	"strconv"
	"strings"

	"github.com/gin-gonic/gin"
)

func pathID(c *gin.Context, name string) (int64, bool) {
	id, err := strconv.ParseInt(c.Param(name), 10, 64)
	return id, err == nil && id > 0
}

// toQuestion trims the request and reports whether every text is filled in.
func (req questionRequest) toQuestion(quizID int64) (QuestionModel, bool) {
	question := QuestionModel{
		QuizID:       quizID,
		QuestionText: strings.TrimSpace(req.QuestionText),
		Points:       req.Points,
		TimeLimitSec: req.TimeLimitSec,
		Options:      make([]OptionModel, len(req.Options)),
	}
	valid := question.QuestionText != ""

	for i, option := range req.Options {
		text := strings.TrimSpace(option.OptionText)
		valid = valid && text != ""
		question.Options[i] = OptionModel{OptionText: text, IsCorrect: option.IsCorrect}
	}

	return question, valid
}
