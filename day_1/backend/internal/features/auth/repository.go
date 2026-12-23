package auth

import (
	"context"
	"database/sql"
)

type Repository interface {
	Signup(ctx context.Context, user UserModel) (UserModel, error)
	Login(ctx context.Context, email string) (UserModel, error)
	CreateSession(ctx context.Context, session SessionModel) (SessionModel, error)
	ME(ctx context.Context, tokenHash string) (SessionResponse, error)
	Logout(ctx context.Context, tokenHash string) error
}

type repository struct {
	db *sql.DB
}

func NewRepository(db *sql.DB) Repository {
	return &repository{db: db}
}

func (repo *repository) Signup(ctx context.Context, user UserModel) (UserModel, error) {
	err := repo.db.QueryRowContext(
		ctx,
		SignupQuery,
		user.Name,
		user.Email,
		user.Password,
	).Scan(&user.ID, &user.CreatedAt)

	return user, err
}

func (repo *repository) Login(ctx context.Context, email string) (UserModel, error) {
	user := UserModel{Email: email}

	err := repo.db.QueryRowContext(ctx, LoginQuery, email).
		Scan(&user.ID, &user.Password, &user.Role)

	return user, err
}

func (repo *repository) CreateSession(ctx context.Context, session SessionModel) (SessionModel, error) {
	err := repo.db.QueryRowContext(
		ctx,
		SessionCreationQuery,
		session.UserID,
		session.TokenHash,
		session.ExpiresAt,
	).Scan(&session.ID)

	return session, err
}

func (repo *repository) ME(ctx context.Context, tokenHash string) (SessionResponse, error) {
	var me SessionResponse

	err := repo.db.QueryRowContext(ctx, MeQuery, tokenHash).Scan(
		&me.User.ID,
		&me.User.Name,
		&me.User.Email,
		&me.User.Role,
		&me.Session.ExpiresAt,
	)

	return me, err
}

func (repo *repository) Logout(ctx context.Context, tokenHash string) error {
	_, err := repo.db.ExecContext(ctx, LogoutQuery, tokenHash)
	return err
}
