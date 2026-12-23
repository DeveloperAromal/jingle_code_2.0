package quiz

import (
	"context"
	"database/sql"
	"errors"
)

type Repository interface {
	CreateQuiz(ctx context.Context, quiz QuizModel) (QuizModel, error)
	ListQuizzes(ctx context.Context, userID int64) ([]QuizModel, error)
	GetQuiz(ctx context.Context, quizID, userID int64) (QuizModel, error)
	UpdateQuiz(ctx context.Context, quiz QuizModel) (QuizModel, error)
	DeleteQuiz(ctx context.Context, quizID, userID int64) error

	ListQuestions(ctx context.Context, quizID int64) ([]QuestionModel, error)
	CreateQuestion(ctx context.Context, userID int64, question QuestionModel) (QuestionModel, error)
	UpdateQuestion(ctx context.Context, userID int64, question QuestionModel) (QuestionModel, error)
	DeleteQuestion(ctx context.Context, userID, quizID, questionID int64) error
}

type repository struct {
	db *sql.DB
}

func NewRepository(db *sql.DB) Repository {
	return &repository{db: db}
}

func (repo *repository) CreateQuiz(ctx context.Context, quiz QuizModel) (QuizModel, error) {
	err := repo.db.QueryRowContext(
		ctx,
		CreateQuizQuery,
		quiz.CreatedBy,
		quiz.Title,
		quiz.Description,
	).Scan(&quiz.ID, &quiz.IsPublished, &quiz.CreatedAt)

	return quiz, err
}

func (repo *repository) ListQuizzes(ctx context.Context, userID int64) ([]QuizModel, error) {
	rows, err := repo.db.QueryContext(ctx, ListQuizzesQuery, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	quizzes := []QuizModel{}
	for rows.Next() {
		quiz, err := scanQuiz(rows)
		if err != nil {
			return nil, err
		}
		quizzes = append(quizzes, quiz)
	}

	return quizzes, rows.Err()
}

func (repo *repository) GetQuiz(ctx context.Context, quizID, userID int64) (QuizModel, error) {
	quiz, err := scanQuiz(repo.db.QueryRowContext(ctx, GetQuizQuery, quizID, userID))
	return quiz, notFound(err, ErrQuizNotFound)
}

func (repo *repository) UpdateQuiz(ctx context.Context, quiz QuizModel) (QuizModel, error) {
	err := repo.db.QueryRowContext(
		ctx,
		UpdateQuizQuery,
		quiz.ID,
		quiz.CreatedBy,
		quiz.Title,
		quiz.Description,
		quiz.IsPublished,
	).Scan(&quiz.CreatedAt)

	return quiz, notFound(err, ErrQuizNotFound)
}

func (repo *repository) DeleteQuiz(ctx context.Context, quizID, userID int64) error {
	result, err := repo.db.ExecContext(ctx, DeleteQuizQuery, quizID, userID)
	if err != nil {
		return err
	}
	return requireRow(result, ErrQuizNotFound)
}

func (repo *repository) ListQuestions(ctx context.Context, quizID int64) ([]QuestionModel, error) {
	questions, err := repo.questions(ctx, quizID)
	if err != nil {
		return nil, err
	}

	index := make(map[int64]int, len(questions))
	for i, question := range questions {
		index[question.ID] = i
	}

	rows, err := repo.db.QueryContext(ctx, ListOptionsQuery, quizID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	for rows.Next() {
		var questionID int64
		var option OptionModel

		if err := rows.Scan(
			&questionID,
			&option.ID,
			&option.OptionText,
			&option.IsCorrect,
			&option.Position,
		); err != nil {
			return nil, err
		}

		if i, ok := index[questionID]; ok {
			questions[i].Options = append(questions[i].Options, option)
		}
	}

	return questions, rows.Err()
}

func (repo *repository) questions(ctx context.Context, quizID int64) ([]QuestionModel, error) {
	rows, err := repo.db.QueryContext(ctx, ListQuestionsQuery, quizID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	questions := []QuestionModel{}
	for rows.Next() {
		question := QuestionModel{Options: []OptionModel{}}

		if err := rows.Scan(
			&question.ID,
			&question.QuizID,
			&question.QuestionText,
			&question.Position,
			&question.Points,
			&question.TimeLimitSec,
		); err != nil {
			return nil, err
		}
		questions = append(questions, question)
	}

	return questions, rows.Err()
}

func (repo *repository) CreateQuestion(ctx context.Context, userID int64, question QuestionModel) (QuestionModel, error) {
	err := repo.withOwnedQuiz(ctx, question.QuizID, userID, func(tx *sql.Tx) error {
		err := tx.QueryRowContext(
			ctx,
			CreateQuestionQuery,
			question.QuizID,
			question.QuestionText,
			question.Points,
			question.TimeLimitSec,
		).Scan(&question.ID, &question.Position)
		if err != nil {
			return err
		}

		return insertOptions(ctx, tx, question)
	})

	return question, err
}

func (repo *repository) UpdateQuestion(ctx context.Context, userID int64, question QuestionModel) (QuestionModel, error) {
	err := repo.withOwnedQuiz(ctx, question.QuizID, userID, func(tx *sql.Tx) error {
		err := tx.QueryRowContext(
			ctx,
			UpdateQuestionQuery,
			question.ID,
			question.QuizID,
			question.QuestionText,
			question.Points,
			question.TimeLimitSec,
		).Scan(&question.Position)
		if err != nil {
			return notFound(err, ErrQuestionNotFound)
		}

		if _, err := tx.ExecContext(ctx, DeleteOptionsQuery, question.ID); err != nil {
			return err
		}

		return insertOptions(ctx, tx, question)
	})

	return question, err
}

func (repo *repository) DeleteQuestion(ctx context.Context, userID, quizID, questionID int64) error {
	return repo.withOwnedQuiz(ctx, quizID, userID, func(tx *sql.Tx) error {
		result, err := tx.ExecContext(ctx, DeleteQuestionQuery, questionID, quizID)
		if err != nil {
			return err
		}
		return requireRow(result, ErrQuestionNotFound)
	})
}

// withOwnedQuiz runs fn in a transaction, after checking that the quiz belongs
// to the user.
func (repo *repository) withOwnedQuiz(ctx context.Context, quizID, userID int64, fn func(tx *sql.Tx) error) error {
	tx, err := repo.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()

	var id int64
	if err := tx.QueryRowContext(ctx, LockOwnedQuizQuery, quizID, userID).Scan(&id); err != nil {
		return notFound(err, ErrQuizNotFound)
	}

	if err := fn(tx); err != nil {
		return err
	}

	return tx.Commit()
}

func insertOptions(ctx context.Context, tx *sql.Tx, question QuestionModel) error {
	for i := range question.Options {
		option := &question.Options[i]

		err := tx.QueryRowContext(
			ctx,
			CreateOptionQuery,
			question.ID,
			option.OptionText,
			option.IsCorrect,
			option.Position,
		).Scan(&option.ID)
		if err != nil {
			return err
		}
	}
	return nil
}

func scanQuiz(row interface{ Scan(dest ...any) error }) (QuizModel, error) {
	var quiz QuizModel

	err := row.Scan(
		&quiz.ID,
		&quiz.CreatedBy,
		&quiz.Title,
		&quiz.Description,
		&quiz.IsPublished,
		&quiz.CreatedAt,
	)

	return quiz, err
}

func notFound(err, replacement error) error {
	if errors.Is(err, sql.ErrNoRows) {
		return replacement
	}
	return err
}

func requireRow(result sql.Result, missing error) error {
	count, err := result.RowsAffected()
	if err != nil {
		return err
	}
	if count == 0 {
		return missing
	}
	return nil
}
