package game

import (
	"context"
	"time"

	"github.com/DeveloperAromal/jingle_code_2.0/internal/features/quiz"
)

const (
	joinCodeAttempts = 5

	foreignKeyViolation = "23503"
	uniqueViolation     = "23505"
	raisedByTrigger     = "P0001"
)

type Service interface {
	CreateGame(ctx context.Context, quizID, userID int64) (GameResponse, error)
	ListGames(ctx context.Context, userID int64) ([]GameModel, error)
	GetGame(ctx context.Context, gameID, userID int64) (GameResponse, error)
	JoinGame(ctx context.Context, userID int64, joinCode, nickname string) (GameResponse, error)
	SetStatus(ctx context.Context, gameID, userID int64, status string) (GameResponse, error)
	SetStartTime(ctx context.Context, gameID, userID int64, startsAt *time.Time) (GameResponse, error)

	Answer(ctx context.Context, gameID, userID, optionID int64) error
	Leaderboard(ctx context.Context, gameID, userID int64) ([]LeaderboardEntry, error)

	StartPractice(ctx context.Context, gameID, userID int64) (PracticeStartResponse, error)
	ListPractice(ctx context.Context, gameID, userID int64) ([]PracticeAttemptModel, error)
	AnswerPractice(ctx context.Context, gameID, userID, attemptID, optionID int64) (PracticeAnswerResponse, error)
}

// QuestionRepository is the part of the quiz repository that games need.
type QuestionRepository interface {
	ListQuestions(ctx context.Context, quizID int64) ([]quiz.QuestionModel, error)
}

type service struct {
	repo      Repository
	questions QuestionRepository
}

func NewService(repo Repository, questions QuestionRepository) Service {
	return &service{repo: repo, questions: questions}
}

func (srv *service) CreateGame(ctx context.Context, quizID, userID int64) (GameResponse, error) {
	var gameID int64
	var err error

	// The database picks a random join code, so try again if it's taken.
	for range joinCodeAttempts {
		gameID, err = srv.repo.CreateGame(ctx, quizID, userID)
		if pgCode(err) != uniqueViolation {
			break
		}
	}
	if err != nil {
		return GameResponse{}, publicError(err, nil)
	}

	return srv.GetGame(ctx, gameID, userID)
}

func (srv *service) ListGames(ctx context.Context, userID int64) ([]GameModel, error) {
	games, err := srv.repo.ListGames(ctx, userID)
	return games, publicError(err, nil)
}

func (srv *service) GetGame(ctx context.Context, gameID, userID int64) (GameResponse, error) {
	game, err := srv.repo.GetGame(ctx, gameID, userID)
	if err != nil {
		return GameResponse{}, publicError(err, nil)
	}

	// Nothing runs in the background, so the first request after the start time
	// opens the first question, and the first one after a question's time is up
	// shows its answer.
	starting, closing := startIsDue(game), timeIsUp(game)
	if starting || closing {
		if starting {
			err = srv.repo.StartScheduledGame(ctx, gameID)
		} else {
			err = srv.repo.CloseQuestion(ctx, gameID)
		}
		if err != nil {
			return GameResponse{}, ErrInternal
		}
		game, err = srv.repo.GetGame(ctx, gameID, userID)
		if err != nil {
			return GameResponse{}, publicError(err, nil)
		}
	}

	result := GameResponse{GameModel: game}
	if game.CurrentQuestionID == nil {
		return result, nil
	}

	questions, err := srv.questions.ListQuestions(ctx, game.QuizID)
	if err != nil {
		return GameResponse{}, ErrInternal
	}

	revealed := game.Status != StatusQuestion
	for i, question := range questions {
		if question.ID == *game.CurrentQuestionID {
			shown := toQuestion(question, i+1, revealed)
			result.Question = &shown
		}
	}

	result.MyAnswer, err = srv.repo.MyAnswer(ctx, gameID, userID, *game.CurrentQuestionID)
	if err != nil {
		return GameResponse{}, ErrInternal
	}
	if result.MyAnswer != nil && !revealed {
		result.MyAnswer.IsCorrect = nil
		result.MyAnswer.Score = nil
	}

	return result, nil
}

func (srv *service) JoinGame(ctx context.Context, userID int64, joinCode, nickname string) (GameResponse, error) {
	gameID, err := srv.repo.JoinGame(ctx, userID, joinCode, nickname)
	if err != nil {
		return GameResponse{}, publicError(err, nil)
	}

	return srv.GetGame(ctx, gameID, userID)
}

func (srv *service) SetStatus(ctx context.Context, gameID, userID int64, status string) (GameResponse, error) {
	if err := srv.repo.SetStatus(ctx, gameID, userID, status); err != nil {
		return GameResponse{}, publicError(err, nil)
	}

	return srv.GetGame(ctx, gameID, userID)
}

func (srv *service) SetStartTime(ctx context.Context, gameID, userID int64, startsAt *time.Time) (GameResponse, error) {
	if err := srv.repo.SetStartTime(ctx, gameID, userID, startsAt); err != nil {
		return GameResponse{}, publicError(err, nil)
	}

	return srv.GetGame(ctx, gameID, userID)
}

func (srv *service) Answer(ctx context.Context, gameID, userID, optionID int64) error {
	return publicError(srv.repo.Answer(ctx, gameID, userID, optionID), map[string]error{
		raisedByTrigger:     ErrAnswersClosed,
		uniqueViolation:     ErrAlreadyAnswered,
		foreignKeyViolation: ErrGameNotFound,
	})
}

func (srv *service) Leaderboard(ctx context.Context, gameID, userID int64) ([]LeaderboardEntry, error) {
	game, err := srv.repo.GetGame(ctx, gameID, userID)
	if err != nil {
		return nil, publicError(err, nil)
	}

	// Scores change with every answer, so they'd give away the correct option.
	if game.Status == StatusQuestion {
		return nil, ErrLeaderboardHidden
	}

	entries, err := srv.repo.Leaderboard(ctx, gameID)
	return entries, publicError(err, nil)
}

func (srv *service) StartPractice(ctx context.Context, gameID, userID int64) (PracticeStartResponse, error) {
	game, err := srv.repo.GetGame(ctx, gameID, userID)
	if err != nil {
		return PracticeStartResponse{}, publicError(err, nil)
	}

	questions, err := srv.questions.ListQuestions(ctx, game.QuizID)
	if err != nil {
		return PracticeStartResponse{}, ErrInternal
	}

	attempt, err := srv.repo.StartPractice(ctx, gameID, userID)
	if err != nil {
		return PracticeStartResponse{}, publicError(err, map[string]error{
			raisedByTrigger:     ErrGameNotFinished,
			foreignKeyViolation: ErrGameNotFound,
		})
	}

	result := PracticeStartResponse{
		PracticeAttemptModel: attempt,
		Questions:            make([]QuestionModel, len(questions)),
	}
	for i, question := range questions {
		result.Questions[i] = toQuestion(question, i+1, false)
	}

	return result, nil
}

func (srv *service) ListPractice(ctx context.Context, gameID, userID int64) ([]PracticeAttemptModel, error) {
	if _, err := srv.repo.GetGame(ctx, gameID, userID); err != nil {
		return nil, publicError(err, nil)
	}

	attempts, err := srv.repo.ListPractice(ctx, gameID, userID)
	return attempts, publicError(err, nil)
}

func (srv *service) AnswerPractice(ctx context.Context, gameID, userID, attemptID, optionID int64) (PracticeAnswerResponse, error) {
	answer, err := srv.repo.AnswerPractice(ctx, gameID, userID, attemptID, optionID)
	return answer, publicError(err, map[string]error{
		raisedByTrigger: ErrOptionNotFound,
		uniqueViolation: ErrAlreadyAnswered,
	})
}
