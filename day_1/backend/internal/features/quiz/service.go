package quiz

import (
	"context"
	"errors"

	"github.com/jackc/pgx/v5/pgconn"
)

const (
	defaultPoints       = 1
	defaultTimeLimitSec = 30

	foreignKeyViolation = "23503"
)

type Service interface {
	CreateQuiz(ctx context.Context, quiz QuizModel) (QuizModel, error)
	ListQuizzes(ctx context.Context, userID int64) ([]QuizModel, error)
	GetQuiz(ctx context.Context, quizID, userID int64) (QuizResponse, error)
	UpdateQuiz(ctx context.Context, quiz QuizModel) (QuizModel, error)
	DeleteQuiz(ctx context.Context, quizID, userID int64) error

	CreateQuestion(ctx context.Context, userID int64, question QuestionModel) (QuestionModel, error)
	UpdateQuestion(ctx context.Context, userID int64, question QuestionModel) (QuestionModel, error)
	DeleteQuestion(ctx context.Context, userID, quizID, questionID int64) error
}

type service struct {
	repo Repository
}

func NewService(repo Repository) Service {
	return &service{repo: repo}
}

func (srv *service) CreateQuiz(ctx context.Context, quiz QuizModel) (QuizModel, error) {
	created, err := srv.repo.CreateQuiz(ctx, quiz)
	return created, publicError(err)
}

func (srv *service) ListQuizzes(ctx context.Context, userID int64) ([]QuizModel, error) {
	quizzes, err := srv.repo.ListQuizzes(ctx, userID)
	return quizzes, publicError(err)
}

func (srv *service) GetQuiz(ctx context.Context, quizID, userID int64) (QuizResponse, error) {
	quiz, err := srv.repo.GetQuiz(ctx, quizID, userID)
	if err != nil {
		return QuizResponse{}, publicError(err)
	}

	result := QuizResponse{QuizModel: quiz}
	if quiz.CreatedBy != userID {
		return result, nil
	}

	result.Questions, err = srv.repo.ListQuestions(ctx, quizID)
	return result, publicError(err)
}

func (srv *service) UpdateQuiz(ctx context.Context, quiz QuizModel) (QuizModel, error) {
	updated, err := srv.repo.UpdateQuiz(ctx, quiz)
	return updated, publicError(err)
}

func (srv *service) DeleteQuiz(ctx context.Context, quizID, userID int64) error {
	return publicError(srv.repo.DeleteQuiz(ctx, quizID, userID))
}

func (srv *service) CreateQuestion(ctx context.Context, userID int64, question QuestionModel) (QuestionModel, error) {
	if err := prepareQuestion(&question); err != nil {
		return QuestionModel{}, err
	}

	created, err := srv.repo.CreateQuestion(ctx, userID, question)
	return created, publicError(err)
}

func (srv *service) UpdateQuestion(ctx context.Context, userID int64, question QuestionModel) (QuestionModel, error) {
	if err := prepareQuestion(&question); err != nil {
		return QuestionModel{}, err
	}

	updated, err := srv.repo.UpdateQuestion(ctx, userID, question)
	return updated, publicError(err)
}

func (srv *service) DeleteQuestion(ctx context.Context, userID, quizID, questionID int64) error {
	return publicError(srv.repo.DeleteQuestion(ctx, userID, quizID, questionID))
}

// prepareQuestion fills in defaults, numbers the options and checks that
// exactly one of them is correct.
func prepareQuestion(question *QuestionModel) error {
	if question.Points == 0 {
		question.Points = defaultPoints
	}
	if question.TimeLimitSec == 0 {
		question.TimeLimitSec = defaultTimeLimitSec
	}

	correct := 0
	for i := range question.Options {
		question.Options[i].Position = i + 1
		if question.Options[i].IsCorrect {
			correct++
		}
	}
	if correct != 1 {
		return ErrCorrectOption
	}

	return nil
}

// publicError keeps errors that are safe to show and hides everything else.
func publicError(err error) error {
	if err == nil || errors.Is(err, ErrQuizNotFound) || errors.Is(err, ErrQuestionNotFound) {
		return err
	}

	// Recorded answers and running games still point at the question.
	var pgErr *pgconn.PgError
	if errors.As(err, &pgErr) && pgErr.Code == foreignKeyViolation {
		return ErrQuestionInUse
	}

	return ErrInternal
}
