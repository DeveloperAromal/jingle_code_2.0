package game

import "time"

const (
	StatusLobby       = "lobby"
	StatusQuestion    = "question"
	StatusReveal      = "reveal"
	StatusLeaderboard = "leaderboard"
	StatusFinished    = "finished"
)

type GameModel struct {
	ID                int64      `json:"id"`
	QuizID            int64      `json:"quiz_id"`
	QuizTitle         string     `json:"quiz_title"`
	JoinCode          string     `json:"join_code"`
	Status            string     `json:"status"`
	IsHost            bool       `json:"is_host"`
	PlayerCount       int        `json:"player_count"`
	QuestionCount     int        `json:"question_count"`
	AnswerCount       int        `json:"answer_count"`
	CurrentQuestionID *int64     `json:"current_question_id"`
	QuestionOpenedAt  *time.Time `json:"question_opened_at"`
	QuestionClosesAt  *time.Time `json:"question_closes_at"`
	StartsAt          *time.Time `json:"starts_at"`
	EndedAt           *time.Time `json:"ended_at"`
	CreatedAt         time.Time  `json:"created_at"`
	ServerTime        time.Time  `json:"server_time"`
}

// GameResponse is what the host and the players poll during a game.
type GameResponse struct {
	GameModel
	Question *QuestionModel `json:"question,omitempty"`
	MyAnswer *AnswerModel   `json:"my_answer,omitempty"`
}

type QuestionModel struct {
	ID           int64         `json:"id"`
	Number       int           `json:"number"`
	QuestionText string        `json:"question_text"`
	Points       int           `json:"points"`
	TimeLimitSec int           `json:"time_limit_sec"`
	Options      []OptionModel `json:"options"`
}

// OptionModel leaves IsCorrect out until the answer may be shown.
type OptionModel struct {
	ID         int64  `json:"id"`
	OptionText string `json:"option_text"`
	IsCorrect  *bool  `json:"is_correct,omitempty"`
}

// AnswerModel leaves IsCorrect and Score out until the answer may be shown.
type AnswerModel struct {
	OptionID  int64 `json:"option_id"`
	IsCorrect *bool `json:"is_correct,omitempty"`
	Score     *int  `json:"score,omitempty"`
}

type LeaderboardEntry struct {
	UserID     int64  `json:"user_id"`
	Nickname   string `json:"nickname"`
	TotalScore int64  `json:"total_score"`
	Rank       int64  `json:"rank"`
}

type PracticeAttemptModel struct {
	ID        int64     `json:"id"`
	StartedAt time.Time `json:"started_at"`
	Answered  int       `json:"answered"`
	Correct   int       `json:"correct"`
}

type PracticeStartResponse struct {
	PracticeAttemptModel
	Questions []QuestionModel `json:"questions"`
}

type PracticeAnswerResponse struct {
	QuestionID      int64 `json:"question_id"`
	IsCorrect       bool  `json:"is_correct"`
	CorrectOptionID int64 `json:"correct_option_id"`
}

type createGameRequest struct {
	QuizID int64 `json:"quiz_id" binding:"required,min=1"`
}

type joinGameRequest struct {
	JoinCode string `json:"join_code" binding:"required,len=6,numeric"`
	Nickname string `json:"nickname" binding:"required,max=30"`
}

type statusRequest struct {
	Status string `json:"status" binding:"required,oneof=question reveal leaderboard finished"`
}

// startTimeRequest clears the start time when starts_at is null.
type startTimeRequest struct {
	StartsAt *time.Time `json:"starts_at"`
}

type answerRequest struct {
	OptionID int64 `json:"option_id" binding:"required,min=1"`
}
