package quiz

import "time"

type QuizModel struct {
	ID          int64     `json:"id"`
	CreatedBy   int64     `json:"created_by"`
	Title       string    `json:"title"`
	Description *string   `json:"description"`
	IsPublished bool      `json:"is_published"`
	CreatedAt   time.Time `json:"created_at"`
}

type QuestionModel struct {
	ID           int64         `json:"id"`
	QuizID       int64         `json:"quiz_id"`
	QuestionText string        `json:"question_text"`
	Position     int           `json:"position"`
	Points       int           `json:"points"`
	TimeLimitSec int           `json:"time_limit_sec"`
	Options      []OptionModel `json:"options"`
}

type OptionModel struct {
	ID         int64  `json:"id"`
	OptionText string `json:"option_text"`
	IsCorrect  bool   `json:"is_correct"`
	Position   int    `json:"position"`
}

// QuizResponse only carries Questions for the quiz owner, because they
// include the correct answers.
type QuizResponse struct {
	QuizModel
	Questions []QuestionModel `json:"questions,omitempty"`
}

type createQuizRequest struct {
	Title       string  `json:"title" binding:"required,max=200"`
	Description *string `json:"description" binding:"omitempty,max=2000"`
}

type updateQuizRequest struct {
	Title       string  `json:"title" binding:"required,max=200"`
	Description *string `json:"description" binding:"omitempty,max=2000"`
	IsPublished *bool   `json:"is_published" binding:"required"`
}

type questionRequest struct {
	QuestionText string          `json:"question_text" binding:"required,max=1000"`
	Points       int             `json:"points" binding:"omitempty,min=1,max=100"`
	TimeLimitSec int             `json:"time_limit_sec" binding:"omitempty,min=1,max=3600"`
	Options      []optionRequest `json:"options" binding:"required,min=2,dive"`
}

type optionRequest struct {
	OptionText string `json:"option_text" binding:"required,max=500"`
	IsCorrect  bool   `json:"is_correct"`
}
