package game

import (
	"context"
	"database/sql"
	"errors"
	"time"
)

type Repository interface {
	CreateGame(ctx context.Context, quizID, userID int64) (int64, error)
	ListGames(ctx context.Context, userID int64) ([]GameModel, error)
	GetGame(ctx context.Context, gameID, userID int64) (GameModel, error)
	JoinGame(ctx context.Context, userID int64, joinCode, nickname string) (int64, error)
	SetStatus(ctx context.Context, gameID, userID int64, status string) error
	SetStartTime(ctx context.Context, gameID, userID int64, startsAt *time.Time) error
	StartScheduledGame(ctx context.Context, gameID int64) error
	CloseQuestion(ctx context.Context, gameID int64) error

	Answer(ctx context.Context, gameID, userID, optionID int64) error
	MyAnswer(ctx context.Context, gameID, userID, questionID int64) (*AnswerModel, error)
	Leaderboard(ctx context.Context, gameID int64) ([]LeaderboardEntry, error)

	StartPractice(ctx context.Context, gameID, userID int64) (PracticeAttemptModel, error)
	ListPractice(ctx context.Context, gameID, userID int64) ([]PracticeAttemptModel, error)
	AnswerPractice(ctx context.Context, gameID, userID, attemptID, optionID int64) (PracticeAnswerResponse, error)
}

type repository struct {
	db *sql.DB
}

func NewRepository(db *sql.DB) Repository {
	return &repository{db: db}
}

func (repo *repository) CreateGame(ctx context.Context, quizID, userID int64) (int64, error) {
	var id int64
	err := repo.db.QueryRowContext(ctx, CreateGameQuery, quizID, userID).Scan(&id)
	return id, notFound(err, ErrQuizNotReady)
}

func (repo *repository) ListGames(ctx context.Context, userID int64) ([]GameModel, error) {
	return collect(ctx, repo.db, scanGame, ListGamesQuery, userID)
}

func (repo *repository) GetGame(ctx context.Context, gameID, userID int64) (GameModel, error) {
	game, err := scanGame(repo.db.QueryRowContext(ctx, GetGameQuery, userID, gameID))
	return game, notFound(err, ErrGameNotFound)
}

func (repo *repository) JoinGame(ctx context.Context, userID int64, joinCode, nickname string) (int64, error) {
	var id int64
	err := repo.db.QueryRowContext(ctx, JoinGameQuery, joinCode, userID, nickname).Scan(&id)
	return id, notFound(err, ErrWrongJoinCode)
}

func (repo *repository) SetStatus(ctx context.Context, gameID, userID int64, status string) error {
	tx, err := repo.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()

	var current string
	if err := tx.QueryRowContext(ctx, LockHostedGameQuery, gameID, userID).Scan(&current); err != nil {
		return notFound(err, ErrGameNotFound)
	}
	if !canMove(current, status) {
		return ErrInvalidMove
	}

	switch status {
	case StatusQuestion:
		err = execOne(ctx, tx, ErrNoMoreQuestions, OpenNextQuestionQuery, gameID)
	case StatusFinished:
		err = execOne(ctx, tx, ErrGameNotFound, FinishGameQuery, gameID)
	default:
		err = execOne(ctx, tx, ErrGameNotFound, SetStatusQuery, gameID, status)
	}
	if err != nil {
		return err
	}

	return tx.Commit()
}

func (repo *repository) SetStartTime(ctx context.Context, gameID, userID int64, startsAt *time.Time) error {
	return execOne(ctx, repo.db, ErrCannotSchedule, SetStartTimeQuery, gameID, userID, startsAt)
}

// StartScheduledGame changes nothing if another request has already started
// the game.
func (repo *repository) StartScheduledGame(ctx context.Context, gameID int64) error {
	_, err := repo.db.ExecContext(ctx, StartScheduledGameQuery, gameID)
	return err
}

// CloseQuestion changes nothing if the question is still open or the host has
// already moved on.
func (repo *repository) CloseQuestion(ctx context.Context, gameID int64) error {
	_, err := repo.db.ExecContext(ctx, CloseQuestionQuery, gameID)
	return err
}

func (repo *repository) Answer(ctx context.Context, gameID, userID, optionID int64) error {
	return execOne(ctx, repo.db, ErrOptionNotFound, AnswerQuery, gameID, userID, optionID)
}

// MyAnswer returns nil when the user hasn't answered the question.
func (repo *repository) MyAnswer(ctx context.Context, gameID, userID, questionID int64) (*AnswerModel, error) {
	var answer AnswerModel

	err := repo.db.QueryRowContext(ctx, MyAnswerQuery, gameID, userID, questionID).
		Scan(&answer.OptionID, &answer.IsCorrect, &answer.Score)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}

	return &answer, nil
}

func (repo *repository) Leaderboard(ctx context.Context, gameID int64) ([]LeaderboardEntry, error) {
	return collect(ctx, repo.db, func(row scanner) (LeaderboardEntry, error) {
		var entry LeaderboardEntry
		err := row.Scan(&entry.UserID, &entry.Nickname, &entry.TotalScore, &entry.Rank)
		return entry, err
	}, LeaderboardQuery, gameID)
}

func (repo *repository) StartPractice(ctx context.Context, gameID, userID int64) (PracticeAttemptModel, error) {
	var attempt PracticeAttemptModel
	err := repo.db.QueryRowContext(ctx, StartPracticeQuery, gameID, userID).
		Scan(&attempt.ID, &attempt.StartedAt)
	return attempt, err
}

func (repo *repository) ListPractice(ctx context.Context, gameID, userID int64) ([]PracticeAttemptModel, error) {
	return collect(ctx, repo.db, func(row scanner) (PracticeAttemptModel, error) {
		var attempt PracticeAttemptModel
		err := row.Scan(&attempt.ID, &attempt.StartedAt, &attempt.Answered, &attempt.Correct)
		return attempt, err
	}, ListPracticeQuery, gameID, userID)
}

func (repo *repository) AnswerPractice(ctx context.Context, gameID, userID, attemptID, optionID int64) (PracticeAnswerResponse, error) {
	var answer PracticeAnswerResponse

	err := repo.db.QueryRowContext(ctx, PracticeAnswerQuery, attemptID, gameID, userID, optionID).
		Scan(&answer.QuestionID, &answer.IsCorrect)
	if err != nil {
		return answer, notFound(err, ErrAttemptNotFound)
	}

	err = repo.db.QueryRowContext(ctx, CorrectOptionQuery, answer.QuestionID).Scan(&answer.CorrectOptionID)
	return answer, err
}

type scanner interface {
	Scan(dest ...any) error
}

type execer interface {
	ExecContext(ctx context.Context, query string, args ...any) (sql.Result, error)
}

func scanGame(row scanner) (GameModel, error) {
	var game GameModel

	err := row.Scan(
		&game.ID,
		&game.QuizID,
		&game.QuizTitle,
		&game.JoinCode,
		&game.Status,
		&game.IsHost,
		&game.PlayerCount,
		&game.QuestionCount,
		&game.AnswerCount,
		&game.CurrentQuestionID,
		&game.QuestionOpenedAt,
		&game.QuestionClosesAt,
		&game.StartsAt,
		&game.EndedAt,
		&game.CreatedAt,
		&game.ServerTime,
	)

	return game, err
}

// collect reads every row and returns an empty list, not nil, for no rows.
func collect[T any](ctx context.Context, db *sql.DB, scan func(scanner) (T, error), query string, args ...any) ([]T, error) {
	rows, err := db.QueryContext(ctx, query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	items := []T{}
	for rows.Next() {
		item, err := scan(rows)
		if err != nil {
			return nil, err
		}
		items = append(items, item)
	}

	return items, rows.Err()
}

// execOne returns missing when the query changes no rows.
func execOne(ctx context.Context, db execer, missing error, query string, args ...any) error {
	result, err := db.ExecContext(ctx, query, args...)
	if err != nil {
		return err
	}

	count, err := result.RowsAffected()
	if err != nil {
		return err
	}
	if count == 0 {
		return missing
	}
	return nil
}

func notFound(err, replacement error) error {
	if errors.Is(err, sql.ErrNoRows) {
		return replacement
	}
	return err
}
